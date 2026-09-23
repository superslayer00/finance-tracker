/**
 * Icônes de catégories : un jeu minimal dessiné à la main plutôt qu'une
 * bibliothèque d'icônes de plus. Chaque catégorie référence un nom d'icône
 * par son id interne.
 */

const icons: Record<string, string> = {
  wallet: 'M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9Zm13 4.5h2',
  briefcase: 'M4 8h16v10H4V8Zm5 0V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 12h16',
  home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z',
  cart: 'M3 4h2l2.4 10.2A1.5 1.5 0 0 0 8.9 15h8.6a1.5 1.5 0 0 0 1.4-1.1L21 7H6M10 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm7 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  utensils: 'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M15 3c2 1 3 3 3 6v12M18 3v6',
  bus: 'M5 5h14v10H5V5Zm0 5h14M8 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm8 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM6 15v2m12-2v2',
  repeat: 'M4 9V7a2 2 0 0 1 2-2h12l-3-3m3 13v2a2 2 0 0 1-2 2H4l3 3',
  gamepad: 'M7 10h2m-1-1v2m6-1h.01M17 9h.01M7.5 6h9A4.5 4.5 0 0 1 21 10.5v3A4.5 4.5 0 0 1 16.5 18c-1.5 0-2.5-1-4.5-1s-3 1-4.5 1A4.5 4.5 0 0 1 3 13.5v-3A4.5 4.5 0 0 1 7.5 6Z',
  heart: 'M12 20s-7-4.3-7-9.5C5 7.5 7 6 9 6c1.5 0 2.5 1 3 2 .5-1 1.5-2 3-2 2 0 4 1.5 4 4.5C19 15.7 12 20 12 20Z',
  laptop: 'M5 6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v9H5V6ZM3 17h18l-1 2H4l-1-2Z',
  tag: 'M4 4h7l9 9-7 7-9-9V4Zm3.5 3.5h.01',
  coffee: 'M4 8h13v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Zm13 1h2a2 2 0 0 1 0 4h-2M6 3v2m4-2v2m4-2v2',
  gift: 'M4 9h16v3H4V9Zm1 3h14v7H5v-7Zm7-3v10m0-10S9 9 7.5 7.5A2 2 0 0 1 12 6a2 2 0 0 1 4.5 1.5C15 9 12 9 12 9Z',
  car: 'M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13m-14 0h14v4H5v-4Zm2 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  plane: 'M10.5 13.5 3 11l18-7-7 18-2.5-7.5L10.5 13.5Z',
  piggy: 'M4 12a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v4h-2l-1 2h-2v-2h-6v2H7l-1-2H4v-4Zm11-3h.01',
  other: 'M12 5v14m-7-7h14',
}

interface CategoryIconProps {
  icon: string
  color?: string
  size?: number
}

export function CategoryIcon({ icon, color = 'currentColor', size = 16 }: CategoryIconProps) {
  const path = icons[icon] ?? icons.other
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  )
}

export const availableIcons = Object.keys(icons)
