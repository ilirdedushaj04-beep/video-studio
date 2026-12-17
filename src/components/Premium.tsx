// Premium / testimonial style overlays: gold accents, serif-italic quotes, framed client cards.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {Overlay} from '../types';
import {C, sans, serif, softGlow, plate} from '../theme';
import {pop, fadeOut} from './anim';

const src = (s: string) => (s.startsWith('http') ? s : staticFile(s));
const isVideo = (s: string) => /\.(mp4|mov|webm|m4v)$/i.test(s);

// "*word*" -> gold. Returns spans; `goldStyle` lets quotes and headlines style the accent differently.
export const rich = (text: string, goldStyle: React.CSSProperties) =>
  text.split('\n').map((line, li) => (
    <div key={li}>{line.split(/(\*[^*]+\*)/).filter(Boolean).map((part, i) =>
      part.startsWith('*') ? <span key={i} style={goldStyle}>{part.slice(1, -1)}</span> : <span key={i}>{part}</span>)}</div>
  ));

type P<K extends Overlay['type']> = {o: Extract<Overlay, {type: K}>; dur: number};

// Big two-line hook at the top: "DAS WIRD DICH\nJETZT *TRIGGERN.*"
export const Headline: React.FC<P<'headline'>> = ({o, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = pop(f, fps);
  return <AbsoluteFill style={{top: o.y ?? 120, height: 'auto', alignItems: 'center', opacity: fadeOut(f, dur)}}>
    <div style={{fontFamily: sans, fontWeight: 900, fontSize: o.size ?? 92, lineHeight: 0.98, letterSpacing: -3, color: C.white,
      textAlign: 'center', textTransform: 'uppercase', textShadow: '0 4px 24px rgba(0,0,0,.55)', transform: `scale(${0.85 + 0.15 * s})`, opacity: s}}>
      {rich(o.text, {color: C.gold})}
    </div>
  </AbsoluteFill>;
};

// Serif italic quote „…" with gold key words, centred under a card.
export const Quote: React.FC<P<'quote'>> = ({o, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 20, stiffness: 120}});
  const text = o.noMarks || /^[„"]/.test(o.text) ? o.text : `„${o.text}“`;
  return <AbsoluteFill style={{top: o.y ?? 1290, height: 'auto', alignItems: 'center', padding: '0 110px', opacity: fadeOut(f, dur) * s}}>
    <div style={{background: plate, padding: '40px 70px', fontFamily: serif, fontStyle: 'italic', fontWeight: 400, fontSize: o.size ?? 74, lineHeight: 1.05, color: C.white,
      textAlign: 'center', textShadow: '0 2px 14px rgba(0,0,0,.8)', transform: `translateY(${(1 - s) * 24}px)`}}>
      {rich(text, {color: C.gold, textShadow: softGlow(C.gold)})}
    </div>
  </AbsoluteFill>;
};

// Framed client clip / photo with gold border. Dims the speaker behind it, slides in from the right.
export const Card: React.FC<P<'card'>> = ({o, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const w = o.w ?? 620, h = o.h ?? Math.round(w * 1.72);
  const x = o.x ?? (1080 - w) / 2, y = o.y ?? 230;
  const s = spring({frame: f, fps, config: {damping: 16, stiffness: 140, mass: 0.7}});
  const out = interpolate(f, [dur - 6, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tx = (1 - s) * 520 + out * 520, rot = (1 - s) * 6 + out * 6, op = Math.min(1, s * 1.4) * (1 - out);
  const dimOp = interpolate(f, [0, 6, dur - 6, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (o.dim ?? 0.55);
  return <>
    <AbsoluteFill style={{background: `rgba(0,0,0,${dimOp})`}} />
    {o.header && <div style={{position: 'absolute', top: y - 52, left: 0, width: 1080, textAlign: 'center', fontFamily: sans, fontWeight: 800,
      fontSize: 20, letterSpacing: 4, color: C.gold, opacity: op}}>{o.header.toUpperCase()}</div>}
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, overflow: 'hidden', opacity: op,
      transform: `translateX(${tx}px) rotate(${rot}deg)`, border: `3px solid ${C.gold}`,
      boxShadow: `0 0 0 1px ${C.goldDark}, 0 24px 60px rgba(0,0,0,.6), 0 0 30px ${C.gold}33`}}>
      {isVideo(o.src)
        ? <OffthreadVideo src={src(o.src)} muted={!o.audio} trimBefore={Math.round((o.trimBefore ?? 0) * fps)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        : <Img src={src(o.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
      {o.tag && <div style={{position: 'absolute', bottom: 22, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: C.white, background: 'rgba(0,0,0,.55)',
          border: '1.5px solid rgba(255,255,255,.35)', borderRadius: 30, padding: '8px 22px'}}>{o.tag.toUpperCase()}</div></div>}
    </div>
  </>;
};

// Round avatar with gold ring + "ANDRE 48" + small spaced subtitle.
export const Person: React.FC<P<'person'>> = ({o, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = pop(f, fps); const d = o.size ?? 190;
  return <div style={{position: 'absolute', left: o.x, top: o.y, width: d + 80, marginLeft: -40, display: 'flex', flexDirection: 'column',
    alignItems: 'center', opacity: fadeOut(f, dur), transform: `scale(${s})`}}>
    <div style={{width: d, height: d, borderRadius: '50%', padding: 6, background: `linear-gradient(145deg, ${C.goldLight}, ${C.goldDark})`,
      boxShadow: '0 8px 24px rgba(0,0,0,.5)'}}>
      {isVideo(o.src)
        ? <OffthreadVideo src={src(o.src)} muted style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} />
        : <Img src={src(o.src)} style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} />}
    </div>
    <div style={{marginTop: 10, fontFamily: sans, fontWeight: 900, fontSize: d * 0.2, color: C.white, textShadow: C.shadow, whiteSpace: 'nowrap'}}>
      {o.name.toUpperCase()}{o.info && <span style={{color: C.gold}}> {o.info}</span>}</div>
    {o.sub && <div style={{fontFamily: sans, fontWeight: 800, fontSize: d * 0.08, letterSpacing: 3, color: C.gold, textShadow: C.shadow}}>{o.sub.toUpperCase()}</div>}
  </div>;
};

// Profile pill with "Folgen" button that a cursor clicks -> "Gefolgt ✓".
export const Follow: React.FC<P<'follow'>> = ({o, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 14, stiffness: 160}});
  const click = Math.round((o.clickAt ?? 0.9) * fps);
  const cur = interpolate(f, [click - 14, click - 2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const press = f >= click && f < click + 4 ? 0.9 : 1; const done = f >= click;
  return <div style={{position: 'absolute', left: 40, top: o.y ?? 1440, width: 900, height: o.avatarFull ? 186 : 140, borderRadius: 26, background: 'rgba(18,18,20,.92)',
    border: '1px solid rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 22, fontFamily: sans,
    opacity: fadeOut(f, dur) * s, transform: `translateY(${(1 - s) * 60}px)`, boxShadow: '0 20px 50px rgba(0,0,0,.5)'}}>
    {o.avatar && o.avatarFull ? <Img src={src(o.avatar)} style={{height: 156, width: 94, borderRadius: 12, objectFit: 'cover', border: `2px solid ${C.gold}`, flexShrink: 0}} />
      : o.avatar ? <Img src={src(o.avatar)} style={{width: 84, height: 84, borderRadius: '50%', objectFit: 'cover'}} />
      : <div style={{width: 84, height: 84, borderRadius: '50%', background: C.gold}} />}
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{color: C.white, fontWeight: 800, fontSize: 36}}>{o.handle} <span style={{display: 'inline-grid', placeItems: 'center', width: 30, height: 30,
        borderRadius: '50%', background: '#3797F0', fontSize: 20, verticalAlign: 'middle'}}>✓</span></div>
      {o.sub && <div style={{color: '#A8A8A8', fontWeight: 800, fontSize: 22, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{o.sub}</div>}
    </div>
    <div style={{position: 'relative', transform: `scale(${press})`, background: done ? '#363636' : '#0095F6', color: C.white, fontWeight: 800,
      fontSize: 28, borderRadius: 14, padding: '16px 30px', whiteSpace: 'nowrap'}}>{done ? 'Gefolgt ✓' : 'Folgen'}
      <svg width={54} height={66} viewBox="0 0 18 22" style={{position: 'absolute', left: 70 + cur * 160, top: 34 + cur * 120}}>
        <path d="M1 1 L1 17 L5 13 L8 20 L11 19 L8 12 L14 12 Z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" /></svg>
    </div>
  </div>;
};

// Result list: gold check circles, each line pops in at its own time (seconds from the overlay start, absolute "at" in project time).
export const Points: React.FC<P<'points'>> = ({o, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const size = o.size ?? 54; const h = fadeOut(f, dur);
  const hs = spring({frame: f, fps, config: {damping: 18}});
  return <div style={{position: 'absolute', left: o.x ?? 90, top: o.y ?? 260, opacity: h, fontFamily: sans}}>
    <div style={{position: 'absolute', inset: '-60px -80px', background: plate, zIndex: -1}} />
    {o.header && <div style={{fontWeight: 800, fontSize: 24, letterSpacing: 5, color: C.gold, marginBottom: 22, opacity: hs}}>{o.header.toUpperCase()}</div>}
    {o.items.map((it, i) => {
      const s = spring({frame: f - Math.round((it.at - o.start) * fps), fps, config: {damping: 14, stiffness: 160, mass: 0.6}});
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 26, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * -60}px)`}}>
        <svg width={size} height={size} viewBox="0 0 40 40" style={{flexShrink: 0, transform: `scale(${s})`, filter: `drop-shadow(0 0 10px ${C.gold}88)`}}>
          <circle cx={20} cy={20} r={19} fill={C.gold} />
          <polyline points="11,21 17.5,27.5 29,14" fill="none" stroke="#1a1408" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={{fontWeight: 800, fontSize: size, color: C.white, letterSpacing: -1, textShadow: '0 3px 14px rgba(0,0,0,.75)'}}>{it.text}</span>
      </div>;
    })}
  </div>;
};
