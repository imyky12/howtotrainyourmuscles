import {Composition} from 'remotion';
import {Promo} from './Promo';
import {beat, TOTAL_BEATS} from './theme';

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
    </>
  );
};
