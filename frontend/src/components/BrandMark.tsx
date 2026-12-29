interface BrandMarkProps {
  className?: string
}

/**
 * Sceau Presdemoi : carré encre forêt, épingle de carte ivoire et point terre cuite.
 * Aucun dégradé, uniquement des aplats et des filets.
 */
export function BrandMark({ className = 'h-10 w-10' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="10" fill="#18206f" />
      <rect
        x="4.25"
        y="4.25"
        width="39.5"
        height="39.5"
        rx="7"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="0.9"
      />
      <path
        d="M24 10.5c-6.35 0-11.5 5-11.5 11.25C12.5 30 24 38 24 38s11.5-8 11.5-16.25C35.5 15.5 30.35 10.5 24 10.5Z"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="21.75" r="3.6" fill="#ffc21a" />
    </svg>
  )
}
