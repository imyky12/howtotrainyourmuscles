import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEAT_SEC, BODY, C, DISPLAY} from './theme';

/** frames per beat at the current fps */
export const useBeat = () => {
  const {fps} = useVideoConfig();
  return BEAT_SEC * fps;
};

/** the night-gym backdrop: near-black with a slow red glow that breathes on the beat */
export const Backdrop: React.FC<{glow?: string}> = ({glow = C.red}) => {
  const frame = useCurrentFrame();
  const b = useBeat();
  const pulse = Math.exp(-((frame % b) / b) * 4); // 1 on each beat, decaying
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1200px 700px at 50% 60%, ${glow}33, transparent 70%)`,
          opacity: 0.55 + 0.35 * pulse,
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,.7) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

type Word = {text: string; at: number; color?: string};

/** Parse "YOU TRAIN *HARD.*" into words; *word* is red, _word_ is green. `at` = beat each word lands on. */
export const words = (line: string, at: number[]): Word[] =>
  line.split(' ').map((w, i) => {
    const red = /^\*.*\*$/.test(w), green = /^_.*_$/.test(w);
    return {text: red || green ? w.slice(1, -1) : w, at: at[i] ?? at[at.length - 1], color: red ? C.red : green ? C.green : undefined};
  });

/** One word that punches in on its beat: rises, scales down from big, settles. */
const PopWord: React.FC<{w: Word; size: number}> = ({w, size}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBeat();
  const start = Math.round(w.at * b);
  const s = spring({frame: frame - start, fps, config: {damping: 14, stiffness: 220, mass: 0.6}});
  return (
    <span
      style={{
        display: 'inline-block',
        marginRight: size * 0.22,
        color: w.color ?? C.ink,
        opacity: frame < start ? 0 : interpolate(s, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
        translate: `0 ${interpolate(s, [0, 1], [size * 0.45, 0])}px`,
        scale: interpolate(s, [0, 1], [1.35, 1]),
        textShadow: w.color ? `0 0 ${size * 0.45}px ${w.color}66` : '0 6px 30px rgba(0,0,0,.6)',
      }}
    >
      {w.text}
    </span>
  );
};

/** Kinetic headline: lines of words popping in on beats, centred. */
export const Kinetic: React.FC<{lines: Word[][]; size?: number; align?: 'center' | 'left'}> = ({lines, size = 170, align = 'center'}) => {
  const frame = useCurrentFrame();
  const b = useBeat();
  const punch = Math.exp(-((frame % b) / b) * 5); // a small zoom kick on every beat
  return (
  <AbsoluteFill style={{justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start', padding: '0 140px', scale: 1 + 0.018 * punch}}>
    <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 0.92, textTransform: 'uppercase', textAlign: align, letterSpacing: '-0.005em'}}>
      {lines.map((l, i) => (
        <div key={i}>
          {l.map((w, j) => (
            <PopWord key={j} w={w} size={size} />
          ))}
        </div>
      ))}
    </div>
  </AbsoluteFill>
  );
};

/** A rounded pill label that pops in (e.g. "✓ Right vs. wrong") */
export const Pill: React.FC<{text: string; color?: string; dark?: boolean; at?: number; size?: number}> = ({text, color = C.green, dark = true, at = 0, size = 34}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBeat();
  const s = spring({frame: frame - Math.round(at * b), fps, config: {damping: 12, stiffness: 260, mass: 0.5}});
  return (
    <div
      style={{
        display: 'inline-block',
        fontFamily: BODY,
        fontWeight: 800,
        fontSize: size,
        padding: `${size * 0.32}px ${size * 0.62}px`,
        borderRadius: 999,
        background: color,
        color: dark ? C.bg : '#fff',
        scale: interpolate(s, [0, 1], [0.4, 1]),
        opacity: interpolate(s, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
        boxShadow: `0 10px 40px ${color}55`,
      }}
    >
      {text}
    </div>
  );
};

/** fade the whole scene in/out over a few frames (hard cuts feel cheap without it, long fades feel slow) */
export const SceneFade: React.FC<{children: React.ReactNode; dur: number; inF?: number; outF?: number}> = ({children, dur, inF = 3, outF = 3}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, Math.max(1, inF), dur - Math.max(1, outF), dur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
