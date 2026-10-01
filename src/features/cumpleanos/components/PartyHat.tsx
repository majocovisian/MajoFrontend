interface PartyHatProps {
  className?: string;
}

export function PartyHat({ className }: PartyHatProps) {
  return (
    <svg
      viewBox="0 0 100 120"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="party-hat-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
        <clipPath id="party-hat-clip">
          <path d="M50 14 L90 108 L10 108 Z" />
        </clipPath>
      </defs>
      <path d="M50 14 L90 108 L10 108 Z" fill="url(#party-hat-body)" />
      <g clipPath="url(#party-hat-clip)">
        <path d="M0 40 L100 78" stroke="#fde047" strokeWidth="9" />
        <path d="M0 62 L100 100" stroke="#fde047" strokeWidth="9" />
        <path d="M0 84 L100 122" stroke="#fde047" strokeWidth="9" />
        <circle cx="42" cy="58" r="3.5" fill="#fff" />
        <circle cx="60" cy="74" r="3.5" fill="#fff" />
        <circle cx="34" cy="90" r="3.5" fill="#fff" />
        <circle cx="66" cy="96" r="3.5" fill="#fff" />
      </g>
      <rect x="6" y="104" width="88" height="10" rx="5" fill="#fde047" />
      <g fill="#fbbf24">
        <circle cx="50" cy="12" r="9" />
        <circle cx="42" cy="8" r="5" />
        <circle cx="58" cy="8" r="5" />
        <circle cx="50" cy="3" r="5" />
      </g>
    </svg>
  );
}
