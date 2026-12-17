import { type JSX, useId } from 'react';

/**
 * The brand mark: the og.png illustration — a cutting-chai glass on a warm disc,
 * steam curling into a heart — drawn in scripts/og-card.html's own coordinates, the
 * same drawing as public/favicon.svg, tuned for icon size the same way (see the
 * notes there): heavier strokes, one continuous side-and-base stroke, a pale band
 * of thick glass under the tea, facets that start on the band (and no outermost
 * pair), a shine that stops above it, and the steam's full curl.
 *
 * Theme-aware where the card is not: the disc is `--chai-mark-disc` (the card's
 * #f3ede2 in light, a lifted brew in dark), the glass outline is `currentColor` (the
 * masthead sets ink), and the glass's empty band is the surface colour. The tea, its
 * meniscus and the steam stay the card's fixed colours — chai is brown whatever the
 * accent.
 *
 * Decorative: the wordmark beside it carries the name, so it is `aria-hidden`.
 */
export function ChaiMark({ className }: { readonly className?: string }): JSX.Element {
  // Gradient/clip ids must be unique per document, and React 18's ids contain
  // colons, which can break a `url(#…)` reference — so strip them.
  const id = `chai-mark${useId().replace(/:/g, '')}`;
  const brew = `${id}-brew`;
  const shine = `${id}-shine`;
  const tea = `${id}-tea`;
  const glass = `${id}-glass`;

  return (
    <svg viewBox="675 40 550 550" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={brew} x1="0" y1="248" x2="0" y2="515" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#A9612F" />
          <stop offset="1" stopColor="#7A3A12" />
        </linearGradient>
        <linearGradient
          id={shine}
          x1="868"
          y1="228"
          x2="880"
          y2="378"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="0.75" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={tea}>
          <path d="M850,248 L872.3,515 L1027.7,515 L1050,248 Z" />
          <ellipse cx="950" cy="515" rx="77.7" ry="12" />
        </clipPath>
        <clipPath id={glass}>
          <path d="M846,200 L874,535 L1026,535 L1054,200 Z" />
          <ellipse cx="950" cy="535" rx="76" ry="12" />
        </clipPath>
      </defs>

      <circle cx="950" cy="355" r="235" fill="var(--chai-mark-disc)" />
      <ellipse cx="952" cy="551" rx="112" ry="13" fill="#1a130e" opacity="0.14" />

      {/* Glass interior: air above the tea, thick glass below it. */}
      <path d="M846,200 L874,535 L1026,535 L1054,200 Z" fill="var(--chai-surface)" opacity="0.7" />
      <ellipse cx="950" cy="535" rx="76" ry="12" fill="var(--chai-surface)" opacity="0.7" />

      <path d="M850,248 L872.3,515 L1027.7,515 L1050,248 Z" fill={`url(#${brew})`} />
      <ellipse cx="950" cy="515" rx="77.7" ry="12" fill="#7A3A12" />

      <g clipPath={`url(#${tea})`} stroke="#faf8f4" strokeWidth="6" opacity="0.32" fill="none">
        <path d="M863,390 Q950,399 1037,390" />
        <path d="M905.95,393.4 L910.8,508" />
        <path d="M950,394.5 L950,508" />
        <path d="M994.05,393.4 L989.2,508" />
      </g>

      <g clipPath={`url(#${glass})`}>
        <path d="M868,228 L880,378" stroke={`url(#${shine})`} strokeWidth="18" />
      </g>

      <ellipse cx="950" cy="248" rx="100" ry="16" fill="#BE7B45" stroke="#C4622D" strokeWidth="6" />

      {/* Outline: rim, then sides + base as one continuous stroke so the corners
          join cleanly at icon weights. */}
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M846,200 L874,535 A76,12 0 0 0 1026,535 L1054,200" strokeWidth="10" />
        <ellipse cx="950" cy="200" rx="104" ry="17" strokeWidth="8" />
      </g>

      <path
        d="M932.8,167 C932.8,148.9 980.4,141.4 962,112 C924,90 926,52 962,68 C998,52 1000,90 962,112"
        fill="none"
        stroke="#C4622D"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
