import { useEffect, useRef, useState } from 'react';
import { Film, Play } from 'lucide-react';
import { VIDEO_SOURCES, VIDEO_POSTERS, type VideoPosterKey } from '../config/videos';
import { useSiteSettings } from '../lib/siteStore';

interface VideoSlotProps {
  /** Key in src/config/videos.ts or direct .mp4 / CDN URL */
  slotKey?: keyof typeof VIDEO_SOURCES;
  src?: string;
  label: string;
  dark?: boolean;
  className?: string;
}

const MOBILE_BREAKPOINT = 768;

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

export function VideoSlot({ slotKey, src, label, dark = false, className = '' }: VideoSlotProps) {
  const { settings } = useSiteSettings();
  const videoRef = useRef<HTMLVideoElement>(null);
  const overrideSrc = slotKey ? settings.videos[slotKey] : '';
  const resolvedSrc = src || overrideSrc || (slotKey ? VIDEO_SOURCES[slotKey] : '');
  const posterSrc = slotKey ? VIDEO_POSTERS[slotKey as VideoPosterKey] : '/posters/placeholder.svg';
  const isMobile = useIsMobile();
  const [showVideo, setShowVideo] = useState(!isMobile);
  const [isPlaying, setIsPlaying] = useState(false);

  // Desktop: IntersectionObserver for auto-play
  useEffect(() => {
    if (isMobile || !resolvedSrc) return;
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void el.play().catch(() => {});
          setIsPlaying(true);
        } else {
          el.pause();
          setIsPlaying(false);
        }
      },
      { rootMargin: '240px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [resolvedSrc, isMobile]);

  // Mobile: Handle click to load video
  const handleMobileClick = () => {
    if (isMobile && !showVideo) {
      setShowVideo(true);
    }
  };

  // Mobile: Video event handlers
  const handleVideoLoad = () => {
    const el = videoRef.current;
    if (el) {
      void el.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
  };

  // If no video source, show placeholder badge
  if (!resolvedSrc) {
    return (
      <div className={`video-slot ${dark ? 'is-dark' : ''} ${className}`.trim()}>
        <span className="video-slot-badge">
          <Film size={13} />
          <span>Video Space — {label}</span>
        </span>
      </div>
    );
  }

  // Mobile: Show poster with play button, load video on click
  if (isMobile && !showVideo) {
    return (
      <div
        className={`video-slot ${dark ? 'is-dark' : ''} ${className}`.trim()}
        onClick={handleMobileClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleMobileClick()}
        aria-label={`Play video: ${label}`}
        style={{ cursor: 'pointer' }}
      >
        <img
          src={posterSrc}
          alt={`${label} preview`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          loading="lazy"
        />
        <div
          className="video-slot-badge"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'rgba(10, 26, 61, 0.3)',
            color: '#fff',
            pointerEvents: 'none',
          }}
        >
          <Play size={48} strokeWidth={2} />
          <span style={{ fontWeight: 500, fontSize: '14px' }}>Tap to play</span>
        </div>
      </div>
    );
  }

  // Desktop or Mobile after click: Show video
  return (
    <video
      ref={videoRef}
      src={resolvedSrc}
      muted
      loop
      playsInline
      preload={isMobile ? 'none' : 'metadata'}
      className={className}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      onLoadedData={isMobile ? handleVideoLoad : undefined}
      onEnded={isMobile ? handleVideoEnd : undefined}
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
    />
  );
}