import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill} from 'remotion';
import {Overlay} from '../types';
import {C, fontFamily, glow} from '../theme';
import {pop, fadeOut} from './anim';
import {Card, Follow, Headline, Person, Points, Quote} from './Premium';

const src = (s: string) => (s.startsWith('http') ? s : staticFile(s));
const colorOf = (c?: string) => (c === 'gold' ? C.gold : c === 'red' ? C.red : c === 'yellow' ? C.yellow : c === 'white' ? C.white : C.green);

const Inner: React.FC<{o: Overlay; dur: number}> = ({o, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop(f, fps);
  const op = fadeOut(f, dur);
  const base: React.CSSProperties = {position: 'absolute', fontFamily, opacity: op};
  if (o.type === 'broll') return null;
  if (o.type === 'headline') return <Headline o={o} dur={dur} />;
  if (o.type === 'quote') return <Quote o={o} dur={dur} />;
  if (o.type === 'card') return <Card o={o} dur={dur} />;
  if (o.type === 'person') return <Person o={o} dur={dur} />;
  if (o.type === 'follow') return <Follow o={o} dur={dur} />;
  if (o.type === 'points') return <Points o={o} dur={dur} />;
  if (o.type === 'badge') {
    const bg = o.color === 'red' ? C.badgeRed : o.color === 'green' ? C.badgeGreen : C.badgeYellow;
    return <div style={{...base, left: o.x, top: o.y, transform: `scale(${s})`, transformOrigin: 'left center', background: bg,
      color: o.color === 'yellow' || !o.color ? '#000' : '#fff', fontWeight: 900, fontSize: 36, padding: '6px 14px', borderRadius: 8}}>{o.text}</div>;
  }
  if (o.type === 'title')
    return <div style={{...base, left: o.x, top: o.y, transform: `translateX(${(1 - s) * -40}px)`, opacity: op * s, color: '#fff',
      fontWeight: 800, fontSize: o.size ?? 48, textShadow: C.shadow}}>{o.text}</div>;
  if (o.type === 'number') {
    const p = interpolate(f, [0, 18], [0, 1], {extrapolateRight: 'clamp'});
    const dec = o.decimals ?? 0; const v = +((o.from ?? o.to) + (o.to - (o.from ?? o.to)) * p).toFixed(dec);
    const col = colorOf(o.color);
    const pos: React.CSSProperties = o.center ? {left: 0, width: 1080, textAlign: 'center', transformOrigin: 'center'} : {left: o.x, transformOrigin: 'left center'};
    return <div style={{...base, ...pos, top: o.y, transform: `scale(${s})`, color: col,
      fontWeight: 900, fontSize: o.size ?? 72, textShadow: o.noGlow ? '0 6px 24px rgba(0,0,0,.6)' : glow(col), textDecoration: o.strike ? `line-through ${C.red} 8px` : undefined, letterSpacing: -2}}>
      {v.toLocaleString('de-DE', {minimumFractionDigits: dec, maximumFractionDigits: dec})}<span style={{fontSize: (o.size ?? 72) * 0.4, color: o.suffixColor ? colorOf(o.suffixColor) : undefined, letterSpacing: 0}}>{o.suffix ? ' ' + o.suffix : ''}</span></div>;
  }
  if (o.type === 'image')
    return <Img src={src(o.src)} style={{...base, left: o.x, top: o.y, width: o.w, transform: `scale(${s})`,
      filter: `${o.glow ? `drop-shadow(0 0 22px ${o.glow})` : 'drop-shadow(0 8px 14px rgba(0,0,0,.6))'}${o.dim ? ' grayscale(1) brightness(.6)' : ''}`}} />;
  if (o.type === 'label')
    return <div style={{...base, left: o.x, top: o.y, transform: `scale(${s})`, transformOrigin: 'left center', color: o.color ?? '#fff',
      fontWeight: o.serif ? 400 : 800, fontStyle: o.serif ? 'italic' : undefined, fontFamily: o.serif ? 'Georgia, serif' : fontFamily,
      fontSize: o.size ?? 28, background: o.pill, padding: o.pill ? '3px 10px' : 0, borderRadius: 6, textShadow: o.pill ? undefined : C.shadow, textDecoration: o.strike ? `line-through ${C.red} 5px` : undefined}}>{o.text}</div>;
  if (o.type === 'arrow') {
    const p = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
    const col = o.color ?? C.yellow;
    return <svg style={{...base, left: o.x - 20, top: o.y}} width={40} height={o.length + 20}>
      <line x1={20} y1={0} x2={20} y2={o.length * p} stroke={col} strokeWidth={6} strokeLinecap="round" />
      {p > 0.9 && <polyline points={`6,${o.length - 14} 20,${o.length} 34,${o.length - 14}`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" />}
    </svg>;
  }
  if (o.type === 'cross')
    return <svg style={{...base, left: o.x, top: o.y, transform: `scale(${s})`}} width={o.size} height={o.size} viewBox="0 0 100 100">
      <g stroke={C.red} strokeWidth={16} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${C.red})`}}>
        <line x1={12} y1={12} x2={88} y2={88} /><line x1={88} y1={12} x2={12} y2={88} /></g></svg>;
  if (o.type === 'checklist')
    return <div style={{...base, left: o.x, top: o.y}}>
      <div style={{position: 'absolute', left: -14, top: 0, width: 4, height: o.items.length * 64, background: C.yellow}} />
      {o.items.map((it, i) => { const si = pop(f, fps, i * 4); return (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, height: 64, transform: `scale(${si})`, transformOrigin: 'left center'}}>
          <div style={{width: 44, height: 44, border: `4px solid ${C.yellow}`, borderRadius: 8, color: C.yellow, fontWeight: 900, fontSize: 30, display: 'grid', placeItems: 'center'}}>?</div>
          <span style={{color: '#fff', fontWeight: 800, fontSize: 40, textShadow: C.shadow}}>{it}</span></div>); })}
    </div>;
  return null;
};

export const Overlays: React.FC<{overlays: Overlay[]}> = ({overlays}) => {
  const {fps} = useVideoConfig();
  return <>{overlays.map((o, i) => {
    const from = Math.round(o.start * fps); const dur = Math.max(1, Math.round((o.end - o.start) * fps));
    if (o.type === 'broll')
      return <Sequence key={i} from={from} durationInFrames={dur}><AbsoluteFill>
        <OffthreadVideo src={src(o.src)} muted={!o.audio} trimBefore={Math.round((o.trimBefore ?? 0) * fps)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill></Sequence>;
    return <Sequence key={i} from={from} durationInFrames={dur} layout="none"><Inner o={o} dur={dur} /></Sequence>;
  })}</>;
};
