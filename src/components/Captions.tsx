import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Word} from '../types';
import {C, fontFamily} from '../theme';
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

export const Captions: React.FC<{words: Word[]; y?: number; center?: boolean}> = ({words, y = 0.47, center}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const t = frame / fps;
  const groups = chunk(words);
  const g = groups.find((gr, i) => t >= gr[0].start && t < (groups[i + 1]?.[0].start ?? gr[gr.length - 1].end + 0.4));
  if (!g) return null;
  const s = pop(frame, fps, Math.round(g[0].start * fps));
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
