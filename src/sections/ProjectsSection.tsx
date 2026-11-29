import { useEffect, useState } from 'react';
import { ArrowUpRight, Briefcase, Sparkles } from 'lucide-react';
import { CtaButton } from '../components/Buttons';
import { BrandMark, VerifiedBadge } from '../components/Icons';
import { VideoSlot } from '../components/VideoSlot';
import { getMediaBlobUrl } from '../lib/mediaDb';
import { useSiteSettings, type ExtraWorkItem } from '../lib/siteStore';

function ExtraWorkCard({ item }: { item: ExtraWorkItem }) {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    item.src.startsWith('idb://') ? '' : item.src
  );

  useEffect(() => {
    if (!item.src.startsWith('idb://')) {
      setResolvedUrl(item.src);
      return;
    }
    let active = true;
    let objUrl = '';
    const id = item.src.replace('idb://', '');
    void getMediaBlobUrl(id).then((url) => {
      if (!active || !url) return;
      objUrl = url;
      setResolvedUrl(url);
    });
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [item.src]);

  return (
    <article
      className="works-bento-card reveal-card"
      style={{ aspectRatio: item.aspectRatio || '16 / 9' }}
    >
      <span className="works-bento-card-service">{item.service}</span>
      <div className="works-bento-media">
        {resolvedUrl &&
          (item.mediaType === 'video' ? (
            <video
              src={resolvedUrl}
              autoPlay
              muted
              loop
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <img
              src={resolvedUrl}
              alt={item.title}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ))}
      </div>
      <div className="bento-client-bar">
        <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 600 }}>
          {item.title}
        </span>
        <VerifiedBadge className="bento-verified" />
      </div>
    </article>
  );
}

const WEBSITE_WORKS = [
  {
    name: 'Magnavox — Game & VPS Hosting',
    service: 'Web Dev',
    url: 'https://magnavox.vercel.app/',
    preview: '/previews/magnavox.png',
  },
  {
    name: 'Cloudo Creative — Social Agency',
    service: 'Web Dev',
    url: 'https://cloudocreative.vercel.app/',
    preview: '/previews/cloudocreative.png',
  },
  {
    name: 'Safvan Saleem — Visual Storyteller',
    service: 'Web Dev',
    url: 'https://safvan-portfolio-phi.vercel.app/',
    preview: '/previews/safvan.png',
  },
] as const;

const PORTRAIT_VIDEOS = [
  {
    slotKey: 'project02' as const,
    name: 'Ultimate Editors 2.0 — SaaS Motion',
    service: 'Motion & AE',
  },
  {
    slotKey: 'project03' as const,
    name: 'West Brook — Luxury Real Estate',
    service: 'Video Editing',
  },
  {
    slotKey: 'project04' as const,
    name: 'Hopewell — Community & Property',
    service: 'Video Editing',
  },
];

export function ProjectsSection() {
  const { settings } = useSiteSettings();
  return (
    <section id="work" className="fs-section fs-section-full home-works">
      <div className="fs-section">
        <div className="section-textbox">
          <div className="subheadline-box reveal-text">
            <Briefcase />
            <span className="tiny-description">Portfolio</span>
          </div>
          <h2 className="subheadline reveal-text">
            Selected <span className="title-fade">Projects</span>
          </h2>
          <p className="description services-desc reveal-text">
            A curated showcase of web builds, video edits, lab experiments, and graphic design
            crafted under VEXERFX.
          </p>
          <div className="reveal-text">
            <CtaButton label="Explore Capabilities" href="#stories" />
          </div>
        </div>
      </div>

      <div className="works-bento-grid">
        {/* Row 1: Live Websites (16:10 homepage screenshots, click to open) */}
        <div className="works-bento-row-three">
          {WEBSITE_WORKS.map((site) => (
            <a
              key={site.url}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="works-bento-card works-website-card is-screen reveal-card"
              aria-label={`Open ${site.name}`}
            >
              <span
                className="works-bento-card-service"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3vw' }}
              >
                {site.service} <ArrowUpRight size={12} />
              </span>
              <div className="works-bento-media">
                <img
                  src={site.preview}
                  alt={`${site.name} homepage preview`}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    display: 'block',
                  }}
                />
              </div>
              <div className="bento-client-bar">
                <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 600 }}>
                  {site.name}
                </span>
                <VerifiedBadge className="bento-verified" />
              </div>
            </a>
          ))}
        </div>

        {/* Row 2: Featured Horizontal Video (16:9) */}
        <div className="works-bento-row-single">
          <article className="works-bento-card is-wide reveal-card">
            <span className="works-bento-card-service">Motion &amp; VFX</span>
            <div className="works-bento-media">
              <VideoSlot slotKey="project01" label="ChatGPT — Creative Prompt Reel" dark />
            </div>
            <div className="bento-client-bar">
              <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 600 }}>
                ChatGPT — Creative Prompt Reel
              </span>
              <VerifiedBadge className="bento-verified" />
            </div>
          </article>
        </div>

        {/* Row 3: Vertical Video Edits (9:16 exact video aspect ratio) */}
        <div className="works-bento-row-three">
          {PORTRAIT_VIDEOS.map((video) => (
            <article key={video.slotKey} className="works-bento-card is-portrait reveal-card">
              <span className="works-bento-card-service">{video.service}</span>
              <div className="works-bento-media">
                <VideoSlot slotKey={video.slotKey} label={video.name} />
              </div>
              <div className="bento-client-bar">
                <span className="tiny-description" style={{ color: 'var(--fs-ink)', fontWeight: 600 }}>
                  {video.name}
                </span>
                <VerifiedBadge className="bento-verified" />
              </div>
            </article>
          ))}
        </div>

        {/* Uploaded Extra Works (Works Only, Exact Uploaded Aspect Ratio) */}
        {settings.extraWorks.length > 0 && (
          <div className="works-extra-grid">
            {settings.extraWorks.map((item) => (
              <ExtraWorkCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Row 4: Styled Vector/Gradient Tiles */}
        <div className="works-bento-row-third">
          <article className="work-tile tone-light reveal-card">
            <div className="light-grid" style={{ ['--grid-size' as string]: '4vw' }} aria-hidden="true" />
            <svg
              viewBox="0 0 460 180"
              style={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                width: '100%',
                height: '75%',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="dv-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(var(--fs-blue-rgb), 0.22)" />
                  <stop offset="100%" stopColor="rgba(var(--fs-blue-rgb), 0)" />
                </linearGradient>
              </defs>
              <path
                d="M 0 165 Q 110 155, 190 135 T 340 80 T 460 20 L 460 180 L 0 180 Z"
                fill="url(#dv-area)"
              />
              <path
                d="M 0 165 Q 110 155, 190 135 T 340 80 T 460 20"
                fill="none"
                stroke="var(--fs-blue)"
                strokeWidth="2.5"
              />
            </svg>
            <div className="work-tile-top">
              <span className="work-tile-loc">
                <Sparkles size={12} /> Web &amp; Performance
              </span>
              <BrandMark />
            </div>
            <div style={{ position: 'relative', zIndex: 2, marginTop: 'auto' }}>
              <div className="small-description" style={{ color: 'var(--fs-ink)', fontWeight: 500 }}>
                Frontend Architecture
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5vw', marginTop: '0.2vw' }}>
                <span
                  className="subheadline"
                  style={{
                    background: 'linear-gradient(180deg, var(--fs-ink) 28%, rgba(10, 26, 61, 0.32) 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  60fps
                </span>
                <span className="tiny-description">motion &amp; speed</span>
              </div>
              <div className="work-tile-chips">
                <span className="work-tile-chip">React &amp; TypeScript</span>
                <span className="work-tile-chip">GSAP ScrollTrigger</span>
                <span className="work-tile-chip">UI Systems</span>
              </div>
            </div>
          </article>

          <article className="work-tile tone-sky reveal-card">
            <div className="work-tile-top">
              <span className="work-tile-loc">
                <Sparkles size={12} /> Post-Production
              </span>
              <BrandMark />
            </div>
            <div style={{ position: 'relative', zIndex: 2, marginTop: 'auto' }}>
              <div className="small-subheadline" style={{ color: 'var(--fs-ink)' }}>
                Video &amp; VFX
              </div>
              <div className="work-tile-chips">
                <span className="work-tile-chip">Color Grading</span>
                <span className="work-tile-chip">Sound Design</span>
                <span className="work-tile-chip">Reels &amp; Cuts</span>
              </div>
            </div>
          </article>

          <article className="work-tile tone-deep reveal-card">
            <div
              className="light-grid"
              style={{
                ['--grid-size' as string]: '4vw',
                opacity: 0.25,
                filter: 'invert(1)',
              }}
              aria-hidden="true"
            />
            <div className="work-tile-top">
              <span className="work-tile-loc">
                <Sparkles size={12} /> Visual Identity
              </span>
              <BrandMark style={{ color: '#ffffff' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 2, marginTop: 'auto' }}>
              <div className="small-subheadline" style={{ color: '#fff' }}>
                Graphic Design
              </div>
              <div className="work-tile-chips">
                <span className="work-tile-chip">Brand Systems</span>
                <span className="work-tile-chip">Thumbnails &amp; Key Art</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
