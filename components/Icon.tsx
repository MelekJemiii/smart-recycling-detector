const PATHS = {
  cam: 'M3 7h4.500l2-3h5l2 3H21v13H3zM12 17a4 4 0 100-8 4 4 0 000 8z',
  code: 'M3 5v14M7 5v14M10 5v14M14 5v14M16.500 5v14M21 5v14',
  pin: 'M12 21c5-6 7-8.500 7-12a7 7 0 10-14 0c0 3.500 2 6 7 12zM12 11.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  bell: 'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4',
  play: 'M7 4l13 8-13 8z',
  wifi: 'M3 3l18 18M8.500 15.500a5 5 0 016-.8M5 12a10 10 0 014.500-2.600M2 8.500A15 15 0 018 5M12 5a15 15 0 0110 3.500M12 19h.01',
  x: 'M5 5l14 14M19 5L5 19',
  link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
  check: 'M4 12.5l5 5L20 6.500',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  plus: 'M12 5v14M5 12h14',
  save: 'M12 4v12M7 11l5 5 5-5M4 20h16',
} as const
export type IconName = keyof typeof PATHS

export default function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
