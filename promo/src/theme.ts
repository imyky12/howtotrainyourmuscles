import {loadFont as loadDisplay} from '@remotion/google-fonts/BigShoulders';
import {loadFont as loadBody} from '@remotion/google-fonts/Figtree';

// the site's own look: a gym at night, chalk-white type, red for the main muscle and for mistakes, green for right form
export const C = {
  bg: '#07090b',
  ink: '#f3f1ea',
  muted: '#a7adb3',
  red: '#ff3b2a',
  amber: '#ffb21f',
  green: '#2fd18a',
  line: 'rgba(243,241,234,.16)',
};

export const DISPLAY = loadDisplay('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;
export const BODY = loadBody('normal', {weights: ['500', '700', '800'], subsets: ['latin']}).fontFamily;

// The music ("Energetic Sport" by MondaMusic, Pixabay) runs at 152 BPM. Every cut sits on its beat grid:
// the track starts on its beat 67 (26.535 s) so its drop (beat 100, 39.56 s) lands on video beat 33 (13.0 s).
export const BPM = 152;
export const BEAT_SEC = 60 / BPM;
export const MUSIC_START_SEC = 0.09 + 67 * BEAT_SEC;
/** frame of beat k (30 fps unless given) */
export const beat = (k: number, fps = 30) => Math.round(k * BEAT_SEC * fps);
export const TOTAL_BEATS = 143;
