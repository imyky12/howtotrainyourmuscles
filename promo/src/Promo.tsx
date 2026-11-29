import React from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {beat, C, MUSIC_START_SEC, TOTAL_BEATS} from './theme';
import {DropScene, FootageScene, MeetScene, OutroScene, ProblemScene, WrongRepScene} from './scenes';

// Problem → solution, four times, on the beat of the music. Times are in beats (152 BPM, 1 beat ≈ 0.395 s).
// [start beat, end beat]
const T = {
  hook: [0, 6], p1: [6, 14], wrong: [14, 23], built: [23, 28], meet: [28, 33],
  drop: [33, 45],
  s1: [45, 61], p2: [61, 67], s2: [67, 83], p3: [83, 89], s3: [89, 107], p4: [107, 113], s4: [113, 127],
  outro: [127, TOTAL_BEATS],
} as const;

const At: React.FC<{k: readonly [number, number]; name: string; children: (dur: number) => React.ReactNode}> = ({k, name, children}) => {
  const {fps} = useVideoConfig();
  const from = beat(k[0], fps), dur = beat(k[1], fps) - from;
  return <Sequence name={name} from={from} durationInFrames={dur}>{children(dur)}</Sequence>;
};

const Sfx: React.FC<{k: number; src: string; volume?: number}> = ({k, src, volume = 0.45}) => {
  const {fps} = useVideoConfig();
  return <Audio from={Math.max(0, beat(k, fps) - 4)} src={staticFile(`sfx/${src}.wav`)} volume={volume} />;
};

export const Promo: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <At name="Hook" k={T.hook}>{d => <ProblemScene dur={d} lines={[['You train *hard.*', [0, 1.5, 3]]]} size={230} />}</At>
      <At name="Problem: nobody shows you" k={T.p1}>{d => <ProblemScene dur={d} size={150} lines={[['But nobody shows you', [0, 0.5, 1, 1.5]], ["what you're doing *wrong.*", [3, 3.5, 4, 5]]]} />}</At>
      <At name="The wrong rep" k={T.wrong}>{d => <WrongRepScene dur={d} />}</At>
      <At name="So we built" k={T.built}>{d => <ProblemScene dur={d} lines={[['So we built a gym', [0, 0.5, 1, 1.5, 2]], ['that *does.*', [3, 3.5]]]} />}</At>
      <At name="Meet" k={T.meet}>{d => <MeetScene dur={d} />}</At>
      <At name="Drop: Train Your Muscles" k={T.drop}>{d => <DropScene dur={d} />}</At>

      <At name="Solution 1: right vs wrong" k={T.s1}>{d => (
        <FootageScene dur={d} src="footage/split.mp4" trimSec={0.3} pill="✓ Right vs. wrong" side="right"
          title={[['See the', [1, 1.5]], ['*wrong* way', [2.5, 3]], ['next to the', [4, 4.5, 5]], ['_right_ one.', [6, 6.5]]]}
          sub="Every common mistake, side by side with good form, on the same rep." />
      )}</At>
      <At name="Problem 2: which muscle" k={T.p2}>{d => <ProblemScene dur={d} tag="PROBLEM" lines={[['Which muscle is', [0, 0.5, 1]], ['even *working?*', [2, 3]]]} />}</At>
      <At name="Solution 2: muscles light up" k={T.s2}>{d => (
        <FootageScene dur={d} src="footage/muscles.mp4" trimSec={0.2} pill="● Muscle map" pillColor={C.red} side="left" zoom={1.35} origin="40% 55%"
          title={[['Watch the', [1, 1.5]], ['*right* muscles', [2.5, 3]], ['light up.', [4.5, 5]]]}
          sub="Main muscles glow red, helpers amber, rep by rep." />
      )}</At>
      <At name="Problem 3: no coach" k={T.p3}>{d => <ProblemScene dur={d} tag="PROBLEM" lines={[['No coach. No plan.', [0, 0.5, 1.5, 2]], ['*Sore* *knee?*', [3, 3.5]]]} />}</At>
      <At name="Solution 3: AI coach" k={T.s3}>{d => (
        <FootageScene dur={d} src="footage/coach.mp4" trimSec={0.4} pill="✦ Free AI coach" pillColor={C.amber} side="right" zoom={1.45} origin="0% 30%"
          title={[['Just tell', [1, 1.5]], ['the coach.', [2, 2.5]], ['Get a *plan*', [4, 4.5, 5]], ['built for you.', [6, 6.5, 7]]]}
          sub="“Legs, sore knee, 30 minutes” → a knee-friendly workout." />
      )}</At>
      <At name="Problem 4: forget the steps" k={T.p4}>{d => <ProblemScene dur={d} tag="PROBLEM" lines={[['Forget the steps', [0, 0.5, 1]], ['*mid-set?*', [3]]]} />}</At>
      <At name="Solution 4: step by step" k={T.s4}>{d => (
        <FootageScene dur={d} src="footage/learn.mp4" trimSec={0.3} pill="1 · 2 · 3 Step by step" side="left" zoom={1.25} origin="55% 45%"
          title={[['Learn it', [1, 1.5]], ['*step* by step.', [2.5, 3, 3.5]]]}
          sub="Slow it down, follow each cue, then quiz yourself." />
      )}</At>
      <At name="Outro" k={T.outro}>{d => <OutroScene dur={d} />}</At>

      {/* music: from its beat 67, fading out over the last 1.5 s */}
      <Audio src={staticFile('music.mp3')} trimBefore={Math.round(MUSIC_START_SEC * fps)}
        volume={f => interpolate(f, [0, 6, durationInFrames - 45, durationInFrames], [0, 0.9, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {/* whooshes into each problem card and each piece of footage */}
      {[T.p1[0], T.wrong[0], T.built[0], T.s1[0], T.p2[0], T.s2[0], T.p3[0], T.s3[0], T.p4[0], T.s4[0], T.outro[0]].map((k, i) => (
        <Sfx key={i} k={k} src={i % 2 ? 'whip' : 'whoosh'} volume={0.35} />
      ))}
    </AbsoluteFill>
  );
};
