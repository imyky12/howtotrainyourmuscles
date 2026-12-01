import {Composition, Folder} from 'remotion';
import {Promo} from './Promo';
import {GalleryCard, Thumbnail} from './Gallery';
import {beat, C, TOTAL_BEATS} from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Promo"
        component={Promo}
        durationInFrames={beat(TOTAL_BEATS, 30)}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* Product Hunt: one-frame compositions (so footage frames resolve at 30 fps). Render with `npx remotion still <id>`. */}
      <Folder name="ProductHunt">
        <Composition id="PH-thumbnail" component={Thumbnail} durationInFrames={1} fps={30} width={240} height={240} />
        <Composition
          id="PH-1-right-vs-wrong"
          component={GalleryCard}
          durationInFrames={1}
          fps={30}
          width={1270}
          height={760}
          defaultProps={{
            src: 'footage/split.mp4', atSec: 3.2, pill: '✓ Right vs. wrong', pillColor: C.green,
            lines: [[{text: 'See the'}], [{text: 'wrong', color: C.red}, {text: 'way'}], [{text: 'next to the'}], [{text: 'right', color: C.green}, {text: 'one.'}]],
            sub: 'Every common mistake, side by side with good form, on the same rep.',
          }}
        />
        <Composition
          id="PH-2-muscles"
          component={GalleryCard}
          durationInFrames={1}
          fps={30}
          width={1270}
          height={760}
          defaultProps={{
            src: 'footage/muscles.mp4', atSec: 3.0, pill: '● Muscle map', pillColor: C.red, zoom: 1.35, origin: '40% 55%',
            lines: [[{text: 'Watch the'}], [{text: 'right', color: C.red}, {text: 'muscles'}], [{text: 'light up.'}]],
            sub: 'Main muscles glow red, helpers amber, rep by rep.',
          }}
        />
        <Composition
          id="PH-3-coach"
          component={GalleryCard}
          durationInFrames={1}
          fps={30}
          width={1270}
          height={760}
          defaultProps={{
            src: 'footage/coach.mp4', atSec: 6.6, pill: '✦ Free AI coach', pillColor: C.amber, zoom: 1.5, origin: '0% 25%',
            lines: [[{text: 'Tell the coach.'}], [{text: 'Get a'}, {text: 'plan', color: C.red}], [{text: 'built for you.'}]],
            sub: '“Legs, sore knee, 30 minutes” becomes a knee-friendly workout.',
          }}
        />
        <Composition
          id="PH-4-step-by-step"
          component={GalleryCard}
          durationInFrames={1}
          fps={30}
          width={1270}
          height={760}
          defaultProps={{
            src: 'footage/learn.mp4', atSec: 2.0, pill: '1 · 2 · 3 Step by step', pillColor: C.green, zoom: 1.25, origin: '92% 40%',
            lines: [[{text: 'Learn it'}], [{text: 'step', color: C.red}, {text: 'by step.'}]],
            sub: 'Slow it down, follow each cue, then quiz yourself.',
          }}
        />
        <Composition
          id="PH-5-gym"
          component={GalleryCard}
          durationInFrames={1}
          fps={30}
          width={1270}
          height={760}
          defaultProps={{
            src: 'footage/walkin-go.mp4', atSec: 8.6, pill: '▶ Walk right in', pillColor: C.green,
            lines: [[{text: 'A whole'}], [{text: '3D gym,', color: C.red}], [{text: 'free.'}]],
            sub: 'Pick a muscle and the coach builds today’s plan. Works on your phone.',
          }}
        />
      </Folder>
    </>
  );
};
