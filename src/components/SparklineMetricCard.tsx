import { useId, useMemo, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export type TimeRange = 'Weekly' | 'Monthly' | 'Yearly';

export interface SparkPoint {
  label: string;
  value: number;
  displayValue: string;
}

interface SparklineMetricCardProps {
  title: string;
  statusLabel: string;
  live?: boolean;
  accent?: 'blue' | 'teal';
  datasets: Record<
    TimeRange,
    {
      headline: string;
      caption: string;
      points: SparkPoint[];
    }
  >;
}

const RANGES: TimeRange[] = ['Weekly', 'Monthly', 'Yearly'];

function buildSmoothPath(coords: { x: number; y: number }[]) {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function SparklineMetricCard({
  title,
  statusLabel,
  live = false,
  accent = 'blue',
  datasets,
}: SparklineMetricCardProps) {
  const gradId = useId();
  const [range, setRange] = useState<TimeRange>('Monthly');
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const current = datasets[range];

  const coords = useMemo(() => {
    const pts = current.points;
    const min = Math.min(...pts.map((p) => p.value));
    const max = Math.max(...pts.map((p) => p.value));
    const span = Math.max(1, max - min);
    return pts.map((p, idx) => ({
      x: 16 + (idx / Math.max(1, pts.length - 1)) * 288,
      y: 112 - ((p.value - min) / span) * 82,
      ...p,
    }));
  }, [current.points]);

  const linePath = useMemo(() => buildSmoothPath(coords), [coords]);
  const areaPath = useMemo(() => {
    if (!linePath || coords.length === 0) return '';
    return `${linePath} L ${coords[coords.length - 1].x} 135 L ${coords[0].x} 135 Z`;
  }, [linePath, coords]);

  const activePoint = coords[hoverIdx ?? coords.length - 1];

  return (
    <div className={`spark-card ${accent === 'teal' ? 'is-teal' : 'is-blue'}`}>
      <div className="spark-card-top">
        <span className="spark-status">
          {live && <span className="spark-live-dot" aria-hidden="true" />}
          {statusLabel}
        </span>

        <div className="spark-dropdown-wrap">
          <button
            type="button"
            className="spark-dropdown-btn"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span>{range}</span>
            <ChevronDown size={13} />
          </button>

          {menuOpen && (
            <div className="spark-dropdown-menu" role="menu">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  role="menuitem"
                  className={`spark-dropdown-item ${r === range ? 'is-selected' : ''}`}
                  onClick={() => {
                    setRange(r);
                    setHoverIdx(null);
                    setMenuOpen(false);
                  }}
                >
                  <span>{r}</span>
                  {r === range && <Check size={13} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        className="spark-chart-wrap"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * 320;
          let nearest = 0;
          let bestDist = Infinity;
          coords.forEach((pt, idx) => {
            const d = Math.abs(pt.x - relX);
            if (d < bestDist) {
              bestDist = d;
              nearest = idx;
            }
          });
          setHoverIdx(nearest);
        }}
      >
        <svg viewBox="0 0 320 135" className="spark-svg" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path d={areaPath} fill={`url(#${gradId})`} />
          <path
            d={linePath}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {activePoint && (
            <g>
              <line
                x1={activePoint.x}
                y1={12}
                x2={activePoint.x}
                y2={128}
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeDasharray="3 3"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="9"
                fill="currentColor"
                fillOpacity="0.2"
              />
              <circle cx={activePoint.x} cy={activePoint.y} r="4.5" fill="currentColor" />
            </g>
          )}
        </svg>

        {activePoint && hoverIdx !== null && (
          <div
            className="spark-tooltip"
            style={{
              left: `${(activePoint.x / 320) * 100}%`,
              top: `${Math.max(12, (activePoint.y / 135) * 100 - 16)}%`,
            }}
          >
            <strong>{activePoint.displayValue}</strong> · {activePoint.label}
          </div>
        )}
      </div>

      <div className="spark-footer">
        <span className="spark-label">{title}</span>
        <div className="spark-headline">{current.headline}</div>
        <span className="spark-caption">{current.caption}</span>
      </div>
    </div>
  );
}
