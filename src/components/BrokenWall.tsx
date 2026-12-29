export default function BrokenWall({ className }: { className?: string }) {
  const hole =
    "M 505 92 L 566 138 L 621 88 L 669 148 L 735 118 L 752 208 L 821 245 L 792 318 L 858 371 L 812 428 L 850 506 L 772 527 L 749 621 L 682 592 L 639 712 L 576 648 L 508 706 L 478 610 L 402 586 L 436 503 L 366 446 L 424 384 L 389 296 L 468 277 L 448 186 L 500 188 Z";

  return (
    <svg
      className={className}
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="wall-surface" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#32174F" />
          <stop offset="0.48" stopColor="#271243" />
          <stop offset="1" stopColor="#150A2A" />
        </linearGradient>
        <pattern id="wall-bricks" width="132" height="68" patternUnits="userSpaceOnUse">
          <path
            d="M0 0H132M0 34H132M66 0V34M0 34V68M132 34V68"
            fill="none"
            stroke="#F4EAFF"
            strokeOpacity="0.055"
            strokeWidth="2"
          />
        </pattern>
        <radialGradient
          id="wall-vignette"
          gradientUnits="userSpaceOnUse"
          cx="580"
          cy="370"
          r="780"
        >
          <stop offset="0.32" stopColor="#0B0417" stopOpacity="0.08" />
          <stop offset="0.72" stopColor="#0B0417" stopOpacity="0.42" />
          <stop offset="1" stopColor="#080211" stopOpacity="0.86" />
        </radialGradient>
        <linearGradient id="edge-neon" x1="300" y1="120" x2="880" y2="690" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF4FA3" />
          <stop offset="0.42" stopColor="#FF9E5E" />
          <stop offset="0.72" stopColor="#3EE6E0" />
          <stop offset="1" stopColor="#FF4FA3" />
        </linearGradient>
        <filter id="soft-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="edge-blur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <clipPath id="wall-hole-clip">
          <path d={hole} />
        </clipPath>
        <mask id="wall-hole-mask" maskUnits="userSpaceOnUse" x="-360" y="0" width="1900" height="800">
          <rect x="-360" y="0" width="1900" height="800" fill="#FFFFFF" />
          <path d={hole} fill="#000000" />
        </mask>
      </defs>

      <g mask="url(#wall-hole-mask)">
        <rect x="-360" y="0" width="1900" height="800" fill="url(#wall-surface)" />
        <rect x="-360" y="0" width="1900" height="800" fill="url(#wall-bricks)" />
        <rect x="-360" y="0" width="1900" height="800" fill="url(#wall-vignette)" />

        <g fill="none" stroke="#0A0414" strokeLinecap="round" strokeLinejoin="round">
          <path d="M366 446 L300 436 L255 462 L205 452 L160 468 L112 455" strokeWidth="4.5" />
          <path d="M300 436 L286 392 L250 372" strokeWidth="3" />
          <path d="M821 245 L884 222 L924 238 L980 212 L1030 224" strokeWidth="4.5" />
          <path d="M884 222 L906 180" strokeWidth="3" />
          <path d="M850 506 L902 548 L946 552 L992 594" strokeWidth="4.5" />
          <path d="M902 548 L944 520" strokeWidth="3" />
          <path d="M669 148 L684 100 L668 62 L684 20" strokeWidth="4.5" />
          <path d="M639 712 L658 752 L646 790" strokeWidth="4.5" />
          <path d="M210 120 L255 138 L275 112 L320 126 L350 100" strokeWidth="3.5" />
          <path d="M389 296 L332 276 L312 232" strokeWidth="3.5" />
          <path d="M749 621 L790 664 L834 668" strokeWidth="3.5" />
        </g>

        <g fill="none" stroke="#FF4FA3" strokeLinecap="round" strokeLinejoin="round" opacity="0.3">
          <path d="M366 446 L300 436 L255 462" strokeWidth="1.5" />
          <path d="M821 245 L884 222 L924 238" strokeWidth="1.5" />
          <path d="M850 506 L902 548 L946 552" strokeWidth="1.5" />
          <path d="M669 148 L684 100 L668 62" strokeWidth="1.5" />
        </g>

        <g fill="#F4EAFF">
          <circle cx="186" cy="218" r="2" opacity="0.5" />
          <circle cx="268" cy="86" r="1.4" opacity="0.35" />
          <circle cx="1044" cy="126" r="2.2" opacity="0.55" />
          <circle cx="1110" cy="332" r="1.5" opacity="0.4" />
          <circle cx="1032" cy="438" r="2" opacity="0.45" />
          <circle cx="1088" cy="706" r="1.6" opacity="0.35" />
          <circle cx="142" cy="618" r="1.8" opacity="0.4" />
          <circle cx="312" cy="716" r="1.4" opacity="0.3" />
          <circle cx="926" cy="94" r="1.3" opacity="0.4" />
          <circle cx="82" cy="334" r="1.4" opacity="0.3" />
        </g>
      </g>

      <g clipPath="url(#wall-hole-clip)">
        <path
          d={hole}
          fill="none"
          stroke="#070210"
          strokeWidth="58"
          strokeLinejoin="round"
          opacity="0.72"
          filter="url(#soft-blur)"
        />
      </g>

      <g fill="#2A1247" stroke="url(#edge-neon)" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M366 446 L312 430 L338 478 L390 486 Z" />
        <path d="M858 371 L902 332 L894 396 L846 410 Z" fill="#23103E" />
        <path d="M669 148 L700 94 L731 126 L712 176 Z" />
        <path d="M576 648 L554 712 L590 724 L610 676 Z" fill="#23103E" />
        <path d="M389 296 L336 268 L324 314 L372 330 Z" />
        <path d="M850 506 L908 518 L874 566 L824 552 Z" fill="#23103E" />
        <path d="M478 610 L426 650 L462 680 L492 640 Z" />
        <path d="M752 208 L792 178 L810 216 L782 238 Z" fill="#23103E" />
      </g>

      <path
        d={hole}
        fill="none"
        stroke="url(#edge-neon)"
        strokeWidth="20"
        strokeLinejoin="round"
        opacity="0.55"
        filter="url(#edge-blur)"
      />
      <path
        d={hole}
        fill="none"
        stroke="url(#edge-neon)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
