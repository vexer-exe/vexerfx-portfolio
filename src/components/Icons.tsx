import type { CSSProperties, SVGProps } from 'react';

interface BrandMarkProps {
  /** Upload your logo to `public/logo.svg` or `public/logo.png` and pass `/logo.svg` here */
  logoSrc?: string;
  className?: string;
  style?: CSSProperties;
}

export function BrandMark({ logoSrc, className = '', style }: BrandMarkProps) {
  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="VEXERFX Logo"
        className={className}
        style={{ objectFit: 'contain', ...style }}
      />
    );
  }

  return (
    <span className={`brand-mark-slot ${className}`.trim()} style={style} aria-hidden="true">
      <svg viewBox="0 0 100 100" fill="currentColor" style={{ width: '100%', height: '100%', display: 'block' }}>
        <path d="M12 24H35L50 52H57L47 74H37L12 24ZM66 36H88L79 52H57L66 36Z" />
      </svg>
    </span>
  );
}

export function VerifiedBadge(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 1.5L12.3 3.2L15.1 2.9L16 5.6L18.5 7L17.9 9.8L19.1 12.4L17.1 14.4L16.9 17.2L14.1 17.6L12.3 19.7L9.7 18.6L7.1 19.7L5.3 17.6L2.5 17.2L2.3 14.4L0.3 12.4L1.5 9.8L0.9 7L3.4 5.6L4.3 2.9L7.1 3.2L10 1.5ZM8.9 13.2L14.2 7.9L13 6.7L8.9 10.8L6.8 8.7L5.6 9.9L8.9 13.2Z"
      />
    </svg>
  );
}
