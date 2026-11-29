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
