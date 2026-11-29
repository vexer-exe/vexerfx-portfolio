import { Film } from 'lucide-react';
import { VIDEO_SOURCES } from '../config/videos';
import { useSiteSettings } from '../lib/siteStore';

interface VideoSlotProps {
  /** Key in src/config/videos.ts or direct .mp4 / CDN URL */
  slotKey?: keyof typeof VIDEO_SOURCES;
  src?: string;
  label: string;
  dark?: boolean;
  className?: string;
}

export function VideoSlot({ slotKey, src, label, dark = false, className = '' }: VideoSlotProps) {
  const { settings } = useSiteSettings();
  const overrideSrc = slotKey ? settings.videos[slotKey] : '';
  const resolvedSrc = src || overrideSrc || (slotKey ? VIDEO_SOURCES[slotKey] : '');

  if (resolvedSrc) {
    return (
      <video
        src={resolvedSrc}
        autoPlay
        muted
        loop
        playsInline
        className={className}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    );
  }

  return (
    <div className={`video-slot ${dark ? 'is-dark' : ''} ${className}`.trim()}>
      <span className="video-slot-badge">
        <Film size={13} />
        <span>Video Space — {label}</span>
      </span>
    </div>
  );
}
