import { useEffect, useState } from 'react';
import { CtaButton, PillButton } from '../components/Buttons';
import { BrandMark, VerifiedBadge } from '../components/Icons';
import { VideoSlot } from '../components/VideoSlot';

const SHOWCASE_SLIDES = [
  {
    name: 'Web Development',
    initial: 'W',
    tag: 'Interactive Builds',
    gradient: 'linear-gradient(145deg, #f3f7fe 0%, rgba(var(--fs-sky-rgb), 0.35) 100%)',
  },
  {
    name: 'Video Editing',
    initial: 'V',
    tag: 'Post-Production & Cuts',
    gradient: 'linear-gradient(145deg, #eef3fb 0%, rgba(var(--fs-sky-rgb), 0.45) 100%)',
  },
  {
    name: 'Lab Development',
    initial: 'L',
    tag: 'Tools & Experiments',
    gradient: 'linear-gradient(145deg, #f6f9ff 0%, rgba(var(--fs-sky-rgb), 0.32) 100%)',
  },
  {
    name: 'Graphic Design',
    initial: 'G',
    tag: 'Visual Systems',
    gradient: 'linear-gradient(145deg, #f1f5fc 0%, rgba(var(--fs-sky-rgb), 0.4) 100%)',
  },
];

export function HeroBentoSection({ onOpenModal }: { onOpenModal: () => void }) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const currentSlide = SHOWCASE_SLIDES[slideIdx];

  return (
    <section id="top" className="fs-section bento">
      <div className="bento-header">
        <h1 className="subheadline bento-headline reveal-hero">
          Digital Ideas.
          <br />
          Built to <span className="title-fade">Succeed.</span>
        </h1>
        <div className="reveal-hero">
          <PillButton label="Start a Project" onClick={onOpenModal} />
        </div>
      </div>

      <div className="bento-grid">
        {/* Left Column */}
        <div className="bento-col">
          <div className="bento-card bento-card-showcase reveal-card">
            {SHOWCASE_SLIDES.map((slide, idx) => (
              <div
                key={slide.name}
                className={`bento-slide ${idx === slideIdx ? 'is-active' : ''}`}
                aria-hidden={idx !== slideIdx}
              >
                <div className="bento-slide-visual" style={{ background: slide.gradient }}>
                  <span
                    className="tiny-description"
                    style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}
                  >
                    {slide.tag}
                  </span>
                  <span
                    className="small-subheadline"
                    style={{ marginTop: '0.5vw', color: 'var(--fs-ink)' }}
                  >
                    {slide.name}
                  </span>
                </div>
              </div>
            ))}
            <div className="bento-client-bar">
              <span className="bento-client-initial">{currentSlide.initial}</span>
              <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 500 }}>
                {currentSlide.name}
              </span>
              <VerifiedBadge className="bento-verified" />
            </div>
          </div>

          <div className="bento-card bento-card-cta reveal-card">
            <div className="bento-video-fill">
              <VideoSlot slotKey="heroLeftReel" label="Edit Reel" />
            </div>
            <div className="bento-client-bar">
              <span className="bento-client-initial">U</span>
              <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 500 }}>
                Ultimate Editors 2.0
              </span>
              <VerifiedBadge className="bento-verified" />
            </div>
          </div>
        </div>

        {/* Center Column: Showreel */}
        <div className="bento-card bento-card-main reveal-card">
          <div className="showreel">
            <div className="showreel-drift" aria-hidden="true" />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '0.85vw',
                padding: '1.75vw',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65vw', color: '#fff' }}>
                <BrandMark
                  style={{
                    width: '2.2vw',
                    height: '2.2vw',
                    minWidth: 26,
                    minHeight: 26,
                    color: '#ffffff',
                  }}
                />
                <span
                  style={{
                    fontFamily: 'var(--fs-display)',
                    fontSize: '2vw',
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                  }}
                >
                  VEXERFX
                </span>
              </div>
              <p className="big-description" style={{ color: 'rgba(255,255,255,0.92)' }}>
                Success, digitally delivered.
              </p>
              <p className="tiny-description" style={{ color: 'rgba(255,255,255,0.68)' }}>
                Web Development · Video Editing · Lab Dev · Graphic Design
              </p>
              <div
                style={{
                  marginTop: '0.35vw',
                  width: '100%',
                  aspectRatio: '16 / 9',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.16)',
                  boxShadow: '0 18px 40px -16px rgba(0,0,0,0.5)',
                }}
              >
                <VideoSlot slotKey="heroShowreel" label="Showreel Video" dark />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="bento-col">
          <div className="bento-card bento-card-thumb reveal-card">
            <div className="light-grid" style={{ ['--grid-size' as string]: '2.5vw' }} aria-hidden="true" />
            <div style={{ position: 'relative', zIndex: 2 }}>
              <CtaButton label="Explore My Work" href="#work" />
            </div>
          </div>

          <div className="bento-card bento-card-client reveal-card">
            <div className="bento-video-fill">
              <VideoSlot slotKey="heroRightShowcase" label="Featured Cut" />
            </div>
            <div className="bento-client-bar">
              <span className="bento-client-initial">W</span>
              <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 500 }}>
                West Brook — Featured Cut
              </span>
              <VerifiedBadge className="bento-verified" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
