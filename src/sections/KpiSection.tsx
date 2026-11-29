import { BarChart2, Code2, Film, Layers } from 'lucide-react';

const KPIS = [
  {
    value: '4',
    label: 'core disciplines',
    desc: 'web development, video editing, lab development, and graphic design.',
    Icon: Layers,
  },
  {
    value: '60fps',
    label: 'fluid motion',
    desc: 'every interface and edit crafted for smooth, responsive pacing.',
    Icon: Film,
  },
  {
    value: '100%',
    label: 'custom built',
    desc: 'bespoke code, visuals, and cuts tailored directly to your project.',
    Icon: Code2,
  },
];

export function KpiSection() {
  return (
    <section className="fs-section kpi">
      <div className="section-textbox">
        <div className="subheadline-box reveal-text">
          <BarChart2 />
          <span className="tiny-description">By the Numbers</span>
        </div>
        <h2 className="subheadline reveal-text">
          Craft You Can <span className="title-fade">Measure</span>
        </h2>
        <p className="description reveal-text">
          Solo Focus, Direct Communication, and End-to-End Execution.
        </p>
      </div>

      <div className="kpi-content-row">
        {KPIS.map(({ value, label, desc, Icon }) => (
          <article key={label} className="kpi-content-item reveal-card">
            <div className="light-grid" aria-hidden="true" />
            <div className="kpi-number-wrap" style={{ position: 'relative', zIndex: 2 }}>
              <div className="kpi-number">{value}</div>
              <div className="kpi-label-pill">{label}</div>
            </div>
            <p
              className="tiny-description"
              style={{ position: 'relative', zIndex: 2, marginTop: '0.9vw', maxWidth: '18vw' }}
            >
              {desc}
            </p>
            <div className="kpi-icon-circle" aria-hidden="true">
              <Icon size={16} strokeWidth={1.8} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
