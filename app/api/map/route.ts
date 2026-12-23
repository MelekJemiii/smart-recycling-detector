import { NextResponse } from "next/server";

interface Place {
  name: string;
  formatted_address?: string;
  vicinity?: string;
  geometry?: { location?: { lat: number; lng: number } };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, place } = body;

    if (!text || !place) {
      return NextResponse.json(
        { success: false, message: "Missing text or place" },
        { status: 422 }
      );
    }

    if (!process.env.RAPIDAPI_KEY) return NextResponse.json({ success: false, message: "Map search is not set up" }, { status: 503 });

    // Call RapidAPI (Google Places / Map API)
    const response = await fetch("https://google-api31.p.rapidapi.com/map", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-host": "google-api31.p.rapidapi.com",
        "x-rapidapi-key": process.env.RAPIDAPI_KEY as string,
      },
      body: JSON.stringify({
        text,
        place,
        street: "",
        city: place,
        country: "",
        state: "",
        postalcode: "",
        latitude: "",
        longitude: "",
        radius: "",
      }),
    });

    const data = await response.json();

    // Normalize API response → frontend format
    const places =
      data?.results?.map((p: Place) => ({
        name: p.name,
        address: p.formatted_address || p.vicinity || "",
        latitude: p.geometry?.location?.lat,
        longitude: p.geometry?.location?.lng,
      })) || [];

    return NextResponse.json({
      success: true,
      places,
    });
  } catch (error) {
    console.error("MAP API ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
