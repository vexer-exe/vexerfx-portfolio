import { useEffect, useRef } from 'react';
import createGlobe from 'cobe';
import { Globe } from 'lucide-react';
import { BrandMark } from '../components/Icons';
import ShapeBlur from '../components/ShapeBlur';

const GLOBE_TAGS = [
  { label: 'WEB DEVELOPMENT', top: '38%', left: '6%' },
  { label: 'VIDEO EDITING', top: '28%', left: '34%' },
  { label: 'LAB DEVELOPMENT', top: '22%', left: '56%' },
  { label: 'GRAPHIC DESIGN', top: '48%', left: '54%' },
];

export function GlobeSection({ onOpenModal }: { onOpenModal: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let phi = 0;
    const size = Math.min(canvas.parentElement?.clientWidth || 520, 560);

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: size * 2,
      height: size * 2,
      phi: 0.4,
      theta: 0.25,
      dark: 0,
      diffuse: 1.2,
      mapSamples: 14000,
      mapBrightness: 5,
      baseColor: [0.92, 0.95, 1],
      markerColor: [0.04, 0.1, 0.24],
      glowColor: [0.72, 0.82, 0.98],
      markers: [
        { location: [51.5074, -0.1278], size: 0.05 },
        { location: [25.2048, 55.2708], size: 0.05 },
        { location: [34.0522, -118.2437], size: 0.05 },
        { location: [10.0, 76.3], size: 0.05 },
      ],
    });

    let rafId = 0;
    const tick = () => {
      phi += 0.003;
      globe.update({ phi });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      globe.destroy();
    };
  }, []);

  return (
    <section id="contact" className="fs-section globe">
      <div className="globe-container reveal-card">
        <div className="globe-left">
          <div className="subheadline-box">
            <Globe />
            <span className="tiny-description">Let&apos;s Work Together</span>
          </div>
          <h2 className="subheadline">
            Let&apos;s Build Your
            <br />
            <span className="title-fade">Next Big Thing.</span>
          </h2>
          <p className="small-description">
            Tell me what you&apos;re building, editing, or launching. Available worldwide for
            remote web development, video editing, lab builds, and graphic design.
          </p>

          <button type="button" className="globe-button" onClick={onOpenModal}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6vw' }}>
              <span className="globe-dot" aria-hidden="true" />
              <span className="small-description" style={{ color: 'var(--fs-ink)', fontWeight: 500 }}>
                Start a Conversation
              </span>
            </span>

            <span className="globe-badges" aria-hidden="true">
              <span className="globe-badge">WEB</span>
              <span className="globe-badge is-in">VFX</span>
              <span className="globe-badge is-us">LAB</span>
            </span>
          </button>
        </div>

        <div className="globe-right">
          <div style={{ position: 'relative', width: '100%', maxWidth: 520, aspectRatio: '1 / 1' }}>
            <canvas
              ref={canvasRef}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
            {GLOBE_TAGS.map((pin) => (
              <span
                key={pin.label}
                className="globe-pin-tag"
                style={{ top: pin.top, left: pin.left }}
              >
                {pin.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterSection() {
  return (
    <footer className="fs-section footer">
      <div className="footer-content">
        <div className="footer-left">
          <BrandMark style={{ width: '2.8vw', height: '2.8vw', minWidth: 32, minHeight: 32 }} />
          <h2 className="small-subheadline" style={{ letterSpacing: '0.02em' }}>
            VEXERFX
          </h2>
          <p className="tiny-description" style={{ lineHeight: 1.5 }}>
            Independent creative &amp; technical portfolio. Web development, video editing, lab
            development, and graphic design crafted by one dedicated creator.
          </p>
          <div className="tiny-description" style={{ display: 'flex', flexDirection: 'column', gap: '0.35vw', marginTop: '0.5vw' }}>
            <span>Available Worldwide · Remote</span>
            <a href="mailto:vexerfxwork@gmail.com" className="hover-line">
              vexerfxwork@gmail.com
            </a>
          </div>
        </div>

        <div className="footer-right">
          <div className="footer-col">
            <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 600 }}>
              Navigation
            </span>
            <a href="#top" className="tiny-description hover-line">
              Home
            </a>
            <a href="#services" className="tiny-description hover-line">
              Services
            </a>
            <a href="#work" className="tiny-description hover-line">
              Work
            </a>
            <a href="#contact" className="tiny-description hover-line">
              Get In Touch
            </a>
            <a
              href="https://github.com/vexer-exe"
              target="_blank"
              rel="noopener noreferrer"
              className="tiny-description hover-line"
            >
              GitHub
            </a>
            <a
              href="https://www.instagram.com/vexerfx/"
              target="_blank"
              rel="noopener noreferrer"
              className="tiny-description hover-line"
            >
              Instagram
            </a>
          </div>

          <div className="footer-col">
            <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 600 }}>
              Disciplines
            </span>
            <a href="#services" className="tiny-description hover-line">
              Web Development
            </a>
            <a href="#services" className="tiny-description hover-line">
              Video Editing
            </a>
            <a href="#services" className="tiny-description hover-line">
              Lab Development
            </a>
            <a href="#services" className="tiny-description hover-line">
              Graphic Design
            </a>
          </div>
        </div>
      </div>

      <div className="footer-divider" />

      <div className="footer-bottom">
        <span className="tiny-description">© 2026 VEXERFX. All rights reserved.</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span className="tiny-description">
            Web Development · Video Editing · Lab Development · Graphic Design
          </span>
          <a
            href="#admin"
            className="tiny-description hover-line"
            title="Shortcut: Cmd/Ctrl + Shift + A"
          >
            Admin Console
          </a>
        </div>
      </div>

      <div className="footer-watermark" aria-hidden="true">
        <ShapeBlur
          src="/logo.svg"
          size={0.88}
          fill={true}
          color="#3664ae"
          blur={16}
          lensSize={0.32}
          lensSoftness={0.7}
          chroma={0.25}
          idle={true}
        />
      </div>
    </footer>
  );
}
