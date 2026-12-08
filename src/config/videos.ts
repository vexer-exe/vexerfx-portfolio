import ultimateEditorsVideo from '../assets/Sequence 01 (1).mp4';
import chatgptReelVideo from '../assets/Sequence 01_1.mp4';
import westBrookVideo from '../assets/rz1.mp4';
import hopewellVideo from '../assets/rz2.mp4';

/**
 * Video Hosting Configuration for VEXERFX
 */
export const VIDEO_SOURCES = {
  heroShowreel: chatgptReelVideo,
  heroLeftReel: ultimateEditorsVideo,
  heroRightShowcase: westBrookVideo,
  project01: chatgptReelVideo,
  project02: ultimateEditorsVideo,
  project03: westBrookVideo,
  project04: hopewellVideo,
  project05: '',
} as const;

/**
 * Poster images for video placeholders (mobile fallback)
 * Generate with: ffmpeg -i input.mp4 -ss 00:00:01 -vframes 1 -vf "scale=640:-1" poster.jpg
 */
export const VIDEO_POSTERS = {
  heroShowreel: '/posters/chatgpt-reel.svg',
  heroLeftReel: '/posters/ultimate-editors.svg',
  heroRightShowcase: '/posters/west-brook.svg',
  project01: '/posters/chatgpt-reel.svg',
  project02: '/posters/ultimate-editors.svg',
  project03: '/posters/west-brook.svg',
  project04: '/posters/hopewell.svg',
  project05: '/posters/placeholder.svg',
} as const;

export type VideoSlotKey = keyof typeof VIDEO_SOURCES;
export type VideoPosterKey = keyof typeof VIDEO_POSTERS;