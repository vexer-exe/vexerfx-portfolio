import { ArrowUpRight, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface PillButtonProps {
  label: string;
  onClick?: () => void;
  href?: string;
  variant?: 'dark' | 'glass';
  className?: string;
}

const STREAM_CHEVRONS = Array.from({ length: 12 });

export function PillButton({
  label,
  onClick,
  href,
  variant = 'dark',
  className = '',
}: PillButtonProps) {
  const content: ReactNode = (
    <>
      <span className="button-fill" aria-hidden="true">
        <span className="button-chevron-track">
          <ChevronRight className="button-chevron-first" size={14} strokeWidth={2.4} />
          <span className="button-chevron-stream">
            {STREAM_CHEVRONS.map((_, idx) => (
              <ChevronRight key={idx} size={13} strokeWidth={2.2} />
            ))}
          </span>
        </span>
      </span>
      <span className="button-spacer" aria-hidden="true" />
      <span className="button-text-wrap small-description">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
    </>
  );

  const classes = `button ${variant === 'glass' ? 'is-glass' : ''} ${className}`.trim();

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={classes} onClick={onClick}>
      {content}
    </button>
  );
}

interface CtaButtonProps {
  label: string;
  onClick?: () => void;
  href?: string;
  className?: string;
}

export function CtaButton({ label, onClick, href, className = '' }: CtaButtonProps) {
  const inner = (
    <>
      <span className="cta-label">{label}</span>
      <span className="cta-fill" aria-hidden="true">
        <ArrowUpRight className="cta-arrow" strokeWidth={2.2} />
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={`cta ${className}`.trim()}>
        {inner}
      </a>
    );
  }

  return (
    <button type="button" className={`cta ${className}`.trim()} onClick={onClick}>
      {inner}
    </button>
  );
}
