import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import {Backdrop, Kinetic, Pill, SceneFade, useBeat, words} from './parts';
import {BODY, C, DISPLAY} from './theme';

/** A problem card: kinetic headline on the dark backdrop. */
export const ProblemScene: React.FC<{dur: number; lines: [string, number[]][]; size?: number; tag?: string}> = ({dur, lines, size, tag}) => (
  <SceneFade dur={dur}>
    <Backdrop />
    {tag ? (
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
        <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: '0.3em', color: C.red}}>{tag}</div>
      </AbsoluteFill>
    ) : null}
    <Kinetic size={size} lines={lines.map(([l, at]) => words(l, at))} />
  </SceneFade>
);

/** Real footage of the app on a tilted screen, with a blurred copy behind it and a caption beside it. */
export const FootageScene: React.FC<{
  dur: number;
  src: string;
  trimSec?: number;
  pill: string;
  pillColor?: string;
  title: [string, number[]][];
  sub?: string;
  side?: 'left' | 'right'; // where the screen sits
  zoom?: number; // crop into the footage
  origin?: string; // transform-origin of that crop, e.g. "20% 40%"
}> = ({dur, src, trimSec = 0, pill, pillColor = C.green, title, sub, side = 'right', zoom = 1, origin = '50% 50%'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBeat();
  const enter = spring({frame, fps, config: {damping: 16, stiffness: 120, mass: 0.8}});
  const drift = interpolate(frame, [0, dur], [0, 1]);
  const sx = side === 'right' ? 1 : -1;
  const subS = spring({frame: frame - Math.round(3 * b), fps, config: {damping: 20}});
  const W = 1240, H = Math.round((W * 9) / 16);
  return (
    <SceneFade dur={dur}>
      <AbsoluteFill style={{backgroundColor: C.bg}}>
        <Video src={staticFile(src)} trimBefore={Math.round(trimSec * fps)} muted objectFit="cover"
          style={{filter: 'blur(48px) brightness(.32) saturate(1.3)', scale: 1.25}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(${side === 'right' ? 90 : 270}deg, rgba(7,9,11,.92) 0%, rgba(7,9,11,.55) 42%, rgba(7,9,11,0) 70%)`}} />
      {/* the screen */}
      <AbsoluteFill style={{perspective: 2200, justifyContent: 'center', alignItems: side === 'right' ? 'flex-end' : 'flex-start', padding: '0 90px'}}>
        <div
          style={{
            width: W,
            height: H,
            borderRadius: 28,
            overflow: 'hidden',
            border: `2px solid ${C.line}`,
            boxShadow: `0 60px 120px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.04), 0 0 80px ${pillColor}22`,
            rotate: `0 1 0 ${sx * -interpolate(enter, [0, 1], [26, 13])}deg`,
            translate: `${sx * interpolate(enter, [0, 1], [260, 0])}px ${interpolate(drift, [0, 1], [10, -10])}px`,
            scale: interpolate(enter, [0, 1], [0.86, 1]) * interpolate(drift, [0, 1], [1, 1.04]),
            opacity: interpolate(enter, [0, 0.25], [0, 1], {extrapolateRight: 'clamp'}),
          }}
        >
          <div style={{width: '100%', height: '100%', scale: zoom, transformOrigin: origin}}>
            <Video src={staticFile(src)} trimBefore={Math.round(trimSec * fps)} muted objectFit="cover" style={{width: '100%', height: '100%'}} />
          </div>
        </div>
      </AbsoluteFill>
      {/* the caption */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: side === 'right' ? 'flex-start' : 'flex-end', padding: '0 110px'}}>
        <div style={{width: 520, display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start'}}>
          <Pill text={pill} color={pillColor} at={0.5} />
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, lineHeight: 0.9, textTransform: 'uppercase', color: C.ink}}>
            {title.map(([l, at], i) => (
              <div key={i}>
                {words(l, at).map((w, j) => {
                  const s = spring({frame: frame - Math.round(w.at * b), fps, config: {damping: 14, stiffness: 220, mass: 0.6}});
                  return (
                    <span key={j} style={{display: 'inline-block', marginRight: 22, color: w.color ?? C.ink, opacity: frame < Math.round(w.at * b) ? 0 : 1,
                      translate: `0 ${interpolate(s, [0, 1], [50, 0])}px`, scale: interpolate(s, [0, 1], [1.3, 1])}}>{w.text}</span>
                  );
                })}
              </div>
            ))}
          </div>
          {sub ? (
            <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 38, lineHeight: 1.3, color: '#d9dad6', opacity: subS, translate: `0 ${interpolate(subS, [0, 1], [20, 0])}px`}}>{sub}</div>
          ) : null}
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

/** The problem, shown: only the wrong half of the squat split, with what it costs you. */
export const WrongRepScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBeat();
  const zoom = interpolate(frame, [0, dur], [1.06, 1.16], {easing: Easing.out(Easing.quad)});
  const flash = Math.exp(-((frame % (2 * b)) / b) * 3);
  const l1 = spring({frame: frame - Math.round(1 * b), fps, config: {damping: 14}});
  const l2 = spring({frame: frame - Math.round(4 * b), fps, config: {damping: 14}});
  return (
    <SceneFade dur={dur}>
      <AbsoluteFill style={{backgroundColor: C.bg}}>
        {/* footage/wrong.mp4 (1920×1080, no app UI) is the app's split view: right rep on the left half, wrong rep on the right.
            Put the wrong lifter (source ≈ x 1440, y 515) at screen (1350, 540), head to toe in frame, and clip away the left half. */}
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -90, top: 25, width: 1920, height: 1080, scale: zoom, transformOrigin: '1440px 515px', clipPath: 'inset(0 0 0 960px)'}}>
            <Video src={staticFile('footage/wrong.mp4')} muted objectFit="fill" style={{width: 1920, height: 1080}} />
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 50%, transparent 35%, rgba(120,0,0,${0.35 + 0.25 * flash}) 100%)`}} />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,9,11,.92) 0%, rgba(7,9,11,.6) 38%, transparent 62%)'}} />
        <AbsoluteFill style={{justifyContent: 'center', padding: '0 120px'}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 760}}>
            <div style={{opacity: l1, translate: `${interpolate(l1, [0, 1], [-60, 0])}px 0`}}>
              <Pill text="✗ Knees cave in" color={C.red} dark={false} size={40} />
            </div>
            <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 120, lineHeight: 0.9, textTransform: 'uppercase', color: C.ink, opacity: l2, translate: `0 ${interpolate(l2, [0, 1], [40, 0])}px`}}>
              Feels fine today.<br /><span style={{color: C.red}}>Sore knees</span> later.
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </SceneFade>
  );
};

/** "MEET" over the quiet breakdown, growing toward the drop */
export const MeetScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const grow = interpolate(frame, [0, dur], [1, 1.25], {easing: Easing.in(Easing.cubic)});
  const spacing = interpolate(frame, [0, dur], [0.02, 0.18]);
  return (
    <SceneFade dur={dur} outF={1}>
      <Backdrop />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 300, color: C.ink, letterSpacing: `${spacing}em`, scale: grow, opacity: interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'})}}>
          MEET
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

/** The drop: the walk into the gym, a white flash, the name slams in with a shake */
export const DropScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBeat();
  const slam = spring({frame, fps, config: {damping: 11, stiffness: 300, mass: 0.7}});
  const shake = frame < 10 ? Math.sin(frame * 2.7) * (10 - frame) * 1.6 : 0;
  const tag = spring({frame: frame - Math.round(4 * b), fps, config: {damping: 18}});
  return (
    <SceneFade dur={dur} inF={1}>
      <AbsoluteFill style={{translate: `${shake}px ${-shake * 0.6}px`}}>
        <Video src={staticFile('footage/walkin-go.mp4')} trimBefore={Math.round(4.1 * fps)} muted objectFit="cover"
          style={{scale: interpolate(frame, [0, dur], [1.12, 1.0]), filter: 'brightness(.62) saturate(1.15)'}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(7,9,11,.15) 20%, rgba(7,9,11,.8) 100%)'}} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 36}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 210, lineHeight: 0.86, textAlign: 'center', textTransform: 'uppercase', color: C.ink,
            scale: interpolate(slam, [0, 1], [2.4, 1]), opacity: interpolate(slam, [0, 0.2], [0, 1], {extrapolateRight: 'clamp'}), textShadow: '0 20px 80px rgba(0,0,0,.7)'}}>
            Train Your <span style={{color: C.red}}>Muscles</span>
          </div>
          <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 46, color: '#e9e7e0', opacity: tag, translate: `0 ${interpolate(tag, [0, 1], [24, 0])}px`}}>
            A free 3D gym that teaches you every exercise.
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundColor: '#fff', opacity: interpolate(frame, [0, 7], [0.95, 0], {extrapolateRight: 'clamp'})}} />
    </SceneFade>
  );
};

/** The end card */
export const OutroScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBeat();
  const logo = spring({frame, fps, config: {damping: 14, stiffness: 200}});
  const url = spring({frame: frame - Math.round(5 * b), fps, config: {damping: 12, stiffness: 220}});
  const chips = ['Free', 'No sign-up', 'Works on your phone'];
  return (
    <SceneFade dur={dur} outF={12}>
      <AbsoluteFill style={{backgroundColor: C.bg}}>
        <Video src={staticFile('footage/muscles.mp4')} muted objectFit="cover" style={{filter: 'blur(36px) brightness(.28)', scale: 1.2}} />
      </AbsoluteFill>
      <Backdrop glow={C.red} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 48}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 190, lineHeight: 0.86, textAlign: 'center', textTransform: 'uppercase', color: C.ink,
          scale: interpolate(logo, [0, 1], [0.7, 1]), opacity: logo}}>
          Train Your <span style={{color: C.red}}>Muscles</span>
        </div>
        <div style={{display: 'flex', gap: 18}}>
          {chips.map((c, i) => (
            <div key={c} style={{opacity: spring({frame: frame - Math.round((2 + i) * b), fps, config: {damping: 14}})}}>
              <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 36, color: C.ink, border: `2px solid ${C.line}`, borderRadius: 999, padding: '12px 30px'}}>{c}</div>
            </div>
          ))}
        </div>
        <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 58, background: C.ink, color: '#121417', borderRadius: 999, padding: '22px 52px',
          scale: interpolate(url, [0, 1], [0.6, 1]), opacity: url, boxShadow: `0 20px 70px ${C.red}44`}}>
          trainyourmuscles.site <span style={{color: C.red}}>→</span>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};
