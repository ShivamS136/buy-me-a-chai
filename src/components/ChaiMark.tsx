import { type JSX, useId } from 'react';

/**
 * The brand mark: the og.png illustration (a cutting-chai glass on a warm disc, steam
 * curling into a heart), drawn in scripts/og-card.html's own coordinates but tuned
 * as an icon, from the same geometry as public/favicon.svg (see the notes there):
 * a shorter glass, heavier strokes, and the disc centred on the glass and steam so
 * the heart sits inside it.
 *
 * Theme-aware where the card is not: the disc is `--chai-mark-disc` (the card's
 * #f3ede2 in light, a lifted brew in dark), the glass outline is `currentColor` (the
 * masthead sets ink), and the glass's empty band is the surface colour. The tea, its
 * meniscus and the steam stay the card's fixed colours: chai is brown whatever the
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
    <svg viewBox="695 25 510 510" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={brew} x1="0" y1="248" x2="0" y2="462" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#A9612F" />
          <stop offset="1" stopColor="#7A3A12" />
        </linearGradient>
        <linearGradient
          id={shine}
          x1="868"
          y1="228"
          x2="877"
          y2="339.9"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="0.75" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={tea}>
          <path d="M850,248 L867.9,462 L1032.1,462 L1050,248 Z" />
          <ellipse cx="950" cy="462" rx="82.1" ry="12" />
        </clipPath>
        <clipPath id={glass}>
          <path d="M846,200 L869.4,480 L1030.6,480 L1054,200 Z" />
          <ellipse cx="950" cy="480" rx="80.6" ry="12" />
        </clipPath>
      </defs>

      <circle cx="950" cy="280" r="255" fill="var(--chai-mark-disc)" />
      <ellipse cx="952" cy="496" rx="106.6" ry="12" fill="#1a130e" opacity="0.14" />

      <path
        d="M846,200 L869.4,480 L1030.6,480 L1054,200 Z"
        fill="var(--chai-surface)"
        opacity="0.7"
      />
      <ellipse cx="950" cy="480" rx="80.6" ry="12" fill="var(--chai-surface)" opacity="0.7" />
      <path d="M850,248 L867.9,462 L1032.1,462 L1050,248 Z" fill={`url(#${brew})`} />
      <ellipse cx="950" cy="462" rx="82.1" ry="12" fill="#7A3A12" />

      <g clipPath={`url(#${tea})`} stroke="#faf8f4" strokeWidth="6" opacity="0.32" fill="none">
        <path d="M859.9,353.9 Q950,362.9 1040.1,353.9" />
        <path d="M906,357.4 L910,455" />
        <path d="M950,358.4 L950,455" />
        <path d="M994,357.4 L990,455" />
      </g>
      <g clipPath={`url(#${glass})`}>
        <path d="M868,228 L877,339.9" stroke={`url(#${shine})`} strokeWidth="18" />
      </g>

      <ellipse cx="950" cy="248" rx="100" ry="16" fill="#BE7B45" stroke="#C4622D" strokeWidth="6" />

      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M846,200 L869.4,480 A80.6,12 0 0 0 1030.6,480 L1054,200" strokeWidth="11" />
        <ellipse cx="950" cy="200" rx="104" ry="17" strokeWidth="9" />
      </g>

      <path
        d="M932.8,167 C932.8,148.9 980.4,141.4 962,112 C924,90 926,52 962,68 C998,52 1000,90 962,112"
        fill="none"
        stroke="#C4622D"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
