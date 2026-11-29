import { MonitorSmartphone, Sparkles } from 'lucide-react';

export function StarburstSection() {
  return (
    <section
      className="fs-section fs-section-full flower"
      style={{
        height: '62vh',
        background: 'transparent',
      }}
    >
      <div className="light-grid" style={{ ['--grid-size' as string]: '6vw' }} aria-hidden="true" />

      <div className="flower-textbox" style={{ bottom: '10vh' }}>
        <h2 className="subheadline reveal-text">
          Success, <span className="title-fade">Digitally</span>{' '}
          <span className="flower-icon" aria-hidden="true">
            <MonitorSmartphone size={20} strokeWidth={1.7} />
          </span>
          <br />
          Delivered. <span className="title-fade">Watch Your</span>
          <br />
          Brand{' '}
          <span className="flower-icon" aria-hidden="true">
            <Sparkles size={20} strokeWidth={1.7} />
          </span>{' '}
          <span className="title-fade">Grow</span>
        </h2>
      </div>
    </section>
  );
}
