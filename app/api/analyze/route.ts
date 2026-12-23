import { NextRequest, NextResponse } from "next/server";
import connectDB, { hasDatabase } from "@/lib/mongodb";
import Scan from "@/models/Scan";
import { analyzeImageWithVision, type VisionLabel } from "@/lib/vision";
import { classifyText, detectRecyclingCategory, getRecyclingInfo } from "@/lib/recycling-data";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BASE64_LENGTH = 14 * 1024 * 1024; // a 10 MB image
const DATA_URL = /^data:image\/(?:jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+=*)$/;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/**
 * The vision API only accepts a public URL, so the photo goes to imgbb first.
 * It is deleted there after 10 minutes, and its address is never stored.
 */
async function uploadTemporarily(imageData: string, apiKey: string): Promise<string> {
  const form = new FormData();
  form.append("key", apiKey);
  form.append("image", imageData);
  form.append("expiration", "600");
  const res = await fetch("https://api.imgbb.com/1/upload", { method: "POST", body: form, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`Image upload failed (${res.status})`);
  return (await res.json()).data.url;
}

async function labelsFromPhoto(image: unknown): Promise<VisionLabel[] | NextResponse> {
  const { IMGBB_API_KEY, RAPIDAPI_KEY } = process.env;
  if (!IMGBB_API_KEY || !RAPIDAPI_KEY) return fail("Photo recognition is not set up on this server. Type the item's name instead.", 503);
  if (typeof image !== "string" || image.length > MAX_BASE64_LENGTH) return fail("Please send an image of 10 MB or less.", 413);
  const data = DATA_URL.exec(image)?.[1];
  if (!data) return fail("Please upload a JPEG, PNG, WebP or GIF image.", 415);
  return (await analyzeImageWithVision(await uploadTemporarily(data, IMGBB_API_KEY))).labels;
}

/** Body: `{ image }` with a base64 data URL, or `{ text }` with the name of an item. */
export async function POST(request: NextRequest) {
  try {
    const { image, text } = await request.json();

    let labels: VisionLabel[];
    if (typeof text === "string" && text.trim()) {
      const name = text.trim().slice(0, 80);
      if (classifyText(name) === "unknown") return fail(`"${name}" is not in our list yet. Try a simpler word, such as "bottle" or "phone".`, 422);
      labels = [{ description: name, score: 100, topicality: 100 }];
    } else {
      const result = await labelsFromPhoto(image);
      if (result instanceof NextResponse) return result;
      labels = result;
    }
    if (!labels.length) return fail("Could not detect any objects. Please try a clearer photo.", 422);

    const category = detectRecyclingCategory(labels);
    const recyclingInfo = getRecyclingInfo(category);
    const [topLabel] = labels;

    let scanId: string | null = null;
    if (hasDatabase()) {
      await connectDB();
      const impact = recyclingInfo.environmentalImpact;
      const scan = await Scan.create({
        labels: labels.slice(0, 10),
        detectedObject: topLabel.description,
        category,
        recyclable: recyclingInfo.recyclable,
        // Nothing is saved by an item that cannot be recycled.
        co2Saved: recyclingInfo.recyclable ? impact.co2SavedKg : 0,
        waterSaved: recyclingInfo.recyclable ? impact.waterSavedLiters : 0,
        energySaved: recyclingInfo.recyclable ? impact.energySavedKwh : 0,
      });
      scanId = scan.id;
    }

    return NextResponse.json({
      success: true,
      scanId,
      detectedObject: topLabel.description,
      confidence: text ? null : topLabel.score, // a typed name is not a detection
      allLabels: labels.slice(0, 8),
      category,
      recyclingInfo,
    });
  } catch (error) {
    console.error("Error in /api/analyze:", error);
    return fail("The analysis failed. Please try again.", 500);
  }
}
