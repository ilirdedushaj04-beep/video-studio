import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Word} from '../types';
import {C, fontFamily, sans, serif, softGlow, plate} from '../theme';
import {pop} from './anim';

// Groups words into short chunks (max 2 words / ~16 chars) shown centered, word-pop style.
const chunk = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = cur.map((x) => x.text).join(' ').length + w.text.length;
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (cur.length >= 2 || len > 16 || gap > 0.35)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.,!?]$/.test(w.text)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

type Props = {words: Word[]; y?: number; center?: boolean; variant?: 'classic' | 'premium'; hide?: [number, number][]};
export const Captions: React.FC<Props> = ({words, y = 0.47, center, variant = 'classic', hide = []}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const t = frame / fps;
  const groups = chunk(words);
  const g = groups.find((gr, i) => t >= gr[0].start && t < (groups[i + 1]?.[0].start ?? gr[gr.length - 1].end + 0.4));
  if (!g || hide.some(([a, b]) => t >= a && t < b)) return null;
  const s = pop(frame, fps, Math.round(g[0].start * fps));
  if (variant === 'premium') return <Premium g={g} s={s} top={height * y} />;
  return (
    <AbsoluteFill style={{alignItems: 'center', top: height * y, height: 'auto', paddingLeft: center ? 60 : 260, paddingRight: 60}}>
      <div style={{fontFamily, fontWeight: 800, fontSize: center ? 76 : 64, lineHeight: 1.0, textAlign: 'center', color: C.white,
        textShadow: '0 0 6px rgba(0,0,0,.9), 0 4px 16px rgba(0,0,0,.8)', transform: `scale(${0.7 + 0.3 * s})`, letterSpacing: -1}}>
        {g.map((w, i) => (
          <span key={i} style={{color: w.highlight || /\d/.test(w.text) ? C.yellow : C.white}}>{w.text}{i < g.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Premium: white Inter 800, small & calm; highlighted words switch to gold serif italic (bigger) with a soft glow.
const Premium: React.FC<{g: Word[]; s: number; top: number}> = ({g, s, top}) => (
  <AbsoluteFill style={{alignItems: 'center', top, height: 'auto', padding: '0 120px'}}>
    <div style={{background: plate, padding: '40px 90px', fontFamily: sans, fontWeight: 800, fontSize: 60, lineHeight: 1.05, textAlign: 'center', color: C.white, letterSpacing: -1.5,
      textShadow: '0 0 8px rgba(0,0,0,.55), 0 3px 14px rgba(0,0,0,.6)', opacity: Math.min(1, s * 1.5), transform: `scale(${0.9 + 0.1 * s})`}}>
      {g.map((w, i) => {
        const gold = w.serif || w.highlight;
        return <span key={i} style={gold ? {fontFamily: serif, fontStyle: 'italic', fontWeight: 400, fontSize: 84, letterSpacing: 0, color: C.gold,
          textShadow: softGlow(C.gold)} : undefined}>{w.text}{i < g.length - 1 ? ' ' : ''}</span>;
      })}
    </div>
  </AbsoluteFill>
);
