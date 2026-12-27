interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className = 'h-10 w-10' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="brand-mark-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#006a4e" />
          <stop offset="1" stopColor="#0d9468" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#brand-mark-gradient)" />
      <path
        d="M32 12c-8.8 0-16 7-16 15.7C16 39.5 32 52 32 52s16-12.5 16-24.3C48 19 40.8 12 32 12Z"
        fill="#ffffff"
      />
      <circle cx="32" cy="27.5" r="6.2" fill="#ffce00" />
    </svg>
  )
}
