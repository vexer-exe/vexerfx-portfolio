import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Layers, Loader2, Plus } from 'lucide-react';
import { PillButton } from '../components/Buttons';

const SERVICE_NODES = [
  { id: 'web', label: 'Web Dev', path: 'M 106 230 L 106 390 Q 106 425 141 425 L 500 425' },
  { id: 'video', label: 'Video Editing', path: 'M 303 230 L 303 390 Q 303 425 338 425 L 500 425' },
  { id: 'lab', label: 'Lab Dev', path: 'M 500 230 L 500 425' },
  { id: 'design', label: 'Graphic Design', path: 'M 697 230 L 697 390 Q 697 425 662 425 L 500 425' },
  { id: 'motion', label: 'Motion & VFX', path: 'M 894 230 L 894 390 Q 894 425 859 425 L 500 425' },
];

export function ServicesSection({ onOpenModal }: { onOpenModal: () => void }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [pulsing, setPulsing] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const pulseRef = useRef<number | undefined>(undefined);

  const triggerSmoothPulse = useCallback(() => {
    setPulsing(true);
    if (pulseRef.current) window.clearTimeout(pulseRef.current);
    pulseRef.current = window.setTimeout(() => setPulsing(false), 600);
  }, []);

  const startCycle = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SERVICE_NODES.length);
      triggerSmoothPulse();
    }, 2200);
  }, [triggerSmoothPulse]);

  useEffect(() => {
    startCycle();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (pulseRef.current) window.clearTimeout(pulseRef.current);
    };
  }, [startCycle]);

  const handleSelectNode = (idx: number) => {
    setActiveIdx(idx);
    triggerSmoothPulse();
    startCycle();
  };

  return (
    <section id="services" className="fs-section services">
      <div className="section-textbox">
        <div className="subheadline-box reveal-text">
          <Layers />
          <span className="tiny-description">Disciplines</span>
        </div>
        <h2 className="subheadline reveal-text">
          One Creator. Full <span className="title-fade">Execution.</span>
        </h2>
        <p className="description services-desc reveal-text">
          I combine web development, video editing, lab development, and graphic design into a
          single cohesive workflow—from first concept to final ship.
        </p>
        <div className="reveal-text">
          <PillButton label="Start a Project" onClick={onOpenModal} />
        </div>
      </div>

      <div className="services-container reveal-card">
        <div className="light-grid" style={{ ['--grid-size' as string]: '4vw' }} aria-hidden="true" />

        <div className="sd">
          <svg
            className="sd-svg"
            viewBox="0 0 1000 480"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="sd-beam"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="230"
                x2="0"
                y2="425"
              >
                <stop offset="0%" stopColor="var(--fs-sky)" />
                <stop offset="100%" stopColor="var(--fs-blue)" />
              </linearGradient>
            </defs>
            {SERVICE_NODES.map((node, idx) => {
              const isActive = idx === activeIdx;
              return (
                <g key={node.id}>
                  <path
                    d={node.path}
                    fill="none"
                    stroke="rgba(10, 26, 61, 0.14)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {isActive && (
                    <path
                      key={`${node.id}-beam`}
                      d={node.path}
                      pathLength={100}
                      fill="none"
                      stroke="url(#sd-beam)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      className="sd-beam-flow is-active"
                    />
                  )}
                </g>
              );
            })}
            <line
              x1="500"
              y1="425"
              x2="500"
              y2="468"
              stroke="rgba(54, 100, 174, 0.28)"
              strokeWidth="2.5"
            />
          </svg>

          <div className="sd-nodes">
            {SERVICE_NODES.map((node, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div key={node.id} className="sd-node">
                  <button
                    type="button"
                    onClick={() => handleSelectNode(idx)}
                    className={`sd-doc ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                  >
                    <div className="sd-doc-fold" />
                    <div className={`sd-status ${isActive ? 'is-active' : ''}`} aria-hidden="true">
                      {isActive ? <Check size={12} strokeWidth={2.5} /> : <Loader2 size={12} />}
                    </div>
                    <div className="sd-doc-lines">
                      <div className="sd-doc-line" />
                      <div className="sd-doc-line short" />
                    </div>
                    <span className="sd-label">{node.label}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className={`sd-junction ${pulsing ? 'is-pulsing' : ''}`} aria-hidden="true" />

          <div className={`sd-hub ${pulsing ? 'is-pulsing' : ''}`}>
            <span className="sd-hub-plus" aria-hidden="true">
              <Plus size={14} strokeWidth={2.6} />
            </span>
            <span>Your Vision</span>
          </div>
        </div>
      </div>
    </section>
  );
}
