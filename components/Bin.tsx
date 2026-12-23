/** A wheeled bin seen from the front. `level` (0 to 1) fills it up. */
export default function Bin({ color, open = false, level = 0 }: { color: string; open?: boolean; level?: number }) {
  return (
    <svg className="bin" viewBox="0 0 120 150" data-open={open} aria-hidden>
      <circle cx="30" cy="140" r="9" fill="#101214" />
      <circle cx="90" cy="140" r="9" fill="#101214" />
      <path d="M14 38h92l-8 98a5 5 0 0 1-5 4H27a5 5 0 0 1-5-4z" fill={color} />
      {level > 0 && <path d={`M${22 - (84 * level) / 12} ${136 - 84 * level}H${98 + (84 * level) / 12}L98 136a5 5 0 0 1-5 4H27a5 5 0 0 1-5-4z`} fill="#101214" opacity="0.22" />}
      <rect className="lid" x="6" y="24" width="108" height="16" rx="6" fill="#101214" />
    </svg>
  )
}
