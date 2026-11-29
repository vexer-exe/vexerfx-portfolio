import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Sparkles, User } from 'lucide-react';
import { PillButton } from '../components/Buttons';

const CAPABILITY_CARDS = [
  {
    initials: 'WD',
    title: 'Web Development',
    tag: 'Frontend & Full-Stack',
    role: 'React · Next.js · TypeScript',
    summary:
      'Custom responsive websites and web applications engineered for speed, accessibility, and fluid motion.',
  },
  {
    initials: 'VE',
    title: 'Video Editing',
    tag: 'Post-Production',
    role: 'Narrative Cuts · Pacing · Color',
    summary:
      'High-retention edits, commercial reels, and long-form storytelling shaped with sharp rhythm and sound design.',
  },
  {
    initials: 'LD',
    title: 'Lab Development',
    tag: 'Interactive R&D',
    role: 'Creative Tools · Prototypes',
    summary:
      'Experimental interfaces, custom micro-tools, and interactive prototypes built to test bold digital concepts.',
  },
  {
    initials: 'GD',
    title: 'Graphic Design',
    tag: 'Visual Craft',
    role: 'Identity · Key Art · Layouts',
    summary:
      'Clean typographic systems, social graphics, posters, and brand visuals that stay consistent everywhere.',
  },
  {
    initials: 'FX',
    title: 'Motion & VFX',
    tag: 'Visual Effects',
    role: 'Compositing · Title Design',
    summary:
      'Dynamic title sequences, UI motion, and seamless visual effects that elevate every frame and interaction.',
  },
];

export function StoriesSection({ onOpenModal }: { onOpenModal: () => void }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', dragFree: true });
  const [progress, setProgress] = useState(0);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false });

  const onScroll = useCallback(() => {
    if (!emblaApi) return;
    const p = Math.max(0, Math.min(1, emblaApi.scrollProgress()));
    setProgress(p);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onScroll();
    emblaApi.on('scroll', onScroll);
    emblaApi.on('reInit', onScroll);
    return () => {
      emblaApi.off('scroll', onScroll);
      emblaApi.off('reInit', onScroll);
    };
  }, [emblaApi, onScroll]);

  return (
    <section id="stories" className="fs-section fs-section-full testimonials">
      <div className="fs-section">
        <div className="section-textbox">
          <div className="subheadline-box reveal-text">
            <User />
            <span className="tiny-description">Capabilities</span>
          </div>
          <h2 className="subheadline reveal-text">
            What I <span className="title-fade">Craft</span>
          </h2>
          <p className="description reveal-text">
            Web Development, Video Editing, Lab Development, and Graphic Design — built directly by
            VEXERFX.
          </p>
        </div>
      </div>

      <div
        className="testimonials-carousel-wrap"
        onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY, visible: true })}
        onMouseLeave={() => setCursor((c) => ({ ...c, visible: false }))}
      >
        <div
          className={`hover-cursor ${cursor.visible ? 'is-visible' : ''}`}
          style={{ left: cursor.x, top: cursor.y }}
          aria-hidden="true"
        >
          Drag
        </div>

        <div className="testimonials-viewport" ref={emblaRef}>
          <div className="testimonials-track">
            {CAPABILITY_CARDS.map((item) => (
              <article key={item.title} className="testimonials-item">
                <div className="light-grid" aria-hidden="true" />
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                  }}
                >
                  <div className="testimonials-avatar">{item.initials}</div>
                  <span className="work-tile-loc">
                    <Sparkles size={11} /> {item.tag}
                  </span>
                </div>

                <div style={{ position: 'relative', zIndex: 2 }}>
                  <div className="small-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
                    {item.title}
                  </div>
                  <div className="tiny-description" style={{ marginTop: '0.15vw' }}>
                    {item.role}
                  </div>
                  <p
                    className="small-description"
                    style={{ marginTop: '0.9vw', color: 'var(--fs-ink)', lineHeight: 1.35 }}
                  >
                    {item.summary}
                  </p>
                </div>
              </article>
            ))}

            <article className="testimonials-item testimonials-item-last">
              <div className="light-grid" aria-hidden="true" />
              <div style={{ position: 'relative', zIndex: 2 }}>
                <div className="small-subheadline">Have a project in mind?</div>
                <p className="small-description" style={{ marginTop: '0.8vw' }}>
                  Let&apos;s build or edit your next big thing together.
                </p>
              </div>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <PillButton label="Start a Conversation" onClick={onOpenModal} />
              </div>
            </article>
          </div>
        </div>

        <div className="testimonials-content-bottom">
          <div className="embla-progress" aria-hidden="true">
            <div
              className="embla-progress-bar"
              style={{ width: `${Math.max(18, progress * 100)}%` }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5vw' }}>
            <button
              type="button"
              className="embla-nav-btn"
              aria-label="Previous card"
              onClick={() => emblaApi?.scrollPrev()}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="embla-nav-btn"
              aria-label="Next card"
              onClick={() => emblaApi?.scrollNext()}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
