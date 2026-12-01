import React from 'react';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import {BODY, C, DISPLAY} from './theme';

// Product Hunt assets: a 240×240 thumbnail and 1270×760 gallery images, each a real frame of the app with a headline.

const Mark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <g fill={C.ink}>
      <rect x="8" y="22" width="8" height="20" rx="2" />
      <rect x="48" y="22" width="8" height="20" rx="2" />
      <rect x="3" y="26" width="5" height="12" rx="1.5" />
      <rect x="56" y="26" width="5" height="12" rx="1.5" />
    </g>
    <rect x="16" y="29" width="32" height="6" fill={C.red} />
  </svg>
);

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #2a0d0a, ${C.bg} 70%)`, justifyContent: 'center', alignItems: 'center'}}>
    <Mark size={190} />
  </AbsoluteFill>
);

type Hl = {text: string; color?: string};
export type GalleryProps = {
  src: string;
  atSec: number;
  pill: string;
  pillColor: string;
  lines: Hl[][];
  sub: string;
  zoom?: number;
  origin?: string;
};

const Brand = () => (
  <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: DISPLAY, fontWeight: 900, fontSize: 24, textTransform: 'uppercase', color: C.ink, letterSpacing: '0.02em'}}>
    <Mark size={30} /> Train Your <span style={{color: C.red}}>Muscles</span>
  </div>
);

export const GalleryCard: React.FC<GalleryProps> = ({src, atSec, pill, pillColor, lines, sub, zoom = 1, origin = '50% 50%'}) => {
  const {fps} = useVideoConfig();
  const t = Math.round(atSec * fps);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill>
        <Video src={staticFile(src)} trimBefore={t} muted objectFit="cover" style={{filter: 'blur(40px) brightness(.3) saturate(1.3)', scale: 1.25}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,9,11,.95) 0%, rgba(7,9,11,.7) 38%, rgba(7,9,11,0) 65%)'}} />
      <AbsoluteFill style={{perspective: 1600, justifyContent: 'center', alignItems: 'flex-end', padding: '0 46px'}}>
        <div style={{width: 740, height: 416, borderRadius: 20, overflow: 'hidden', border: `2px solid ${C.line}`, rotate: '0 1 0 -11deg',
          boxShadow: `0 40px 90px rgba(0,0,0,.65), 0 0 60px ${pillColor}22`}}>
          <div style={{width: '100%', height: '100%', scale: zoom, transformOrigin: origin}}>
            <Video src={staticFile(src)} trimBefore={t} muted objectFit="cover" style={{width: '100%', height: '100%'}} />
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{padding: '56px 60px', justifyContent: 'space-between'}}>
        <Brand />
        <div style={{width: 390, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start'}}>
          <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 24, padding: '8px 18px', borderRadius: 999, background: pillColor, color: pillColor === C.red ? '#fff' : C.bg}}>{pill}</div>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, lineHeight: 0.9, textTransform: 'uppercase', color: C.ink}}>
            {lines.map((l, i) => (
              <div key={i}>{l.map((w, j) => <span key={j} style={{color: w.color ?? C.ink}}>{w.text}{j < l.length - 1 ? ' ' : ''}</span>)}</div>
            ))}
          </div>
          <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 23, lineHeight: 1.35, color: '#d9dad6'}}>{sub}</div>
        </div>
        <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 22, color: C.muted}}>trainyourmuscles.site · free, no sign-up</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
