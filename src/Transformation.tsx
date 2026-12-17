// Client-transformation reel in the "story card" look: white background, red (before) / green (after) frames,
// headline with accent words, photo card with a pill tag, bullet list with ✕ / ✓ icons, handle at the bottom.
// No talking head needed - built from photos only. Props: projects/<name>.json, render with composition "Transformation".
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Audio} from 'remotion';
import {sans} from './theme';

export type Scene =
  | {kind: 'hook'; dur: number; kicker?: string; title: string; before: string; after: string}
  | {kind: 'card'; dur: number; tone: 'red' | 'green'; kicker?: string; title: string; photo: string; tag: string; points?: string[]; focus?: string}
  | {kind: 'compare'; dur: number; kicker?: string; title: string; before: string; after: string; beforeTag?: string; afterTag?: string}
  | {kind: 'cta'; dur: number; title: string; sub?: string; photo?: string};
export type TransformationProps = {scenes: Scene[]; handle: string; music?: string; musicVolume?: number};

const COL = {red: '#E5352B', green: '#4CAF3E', ink: '#111111', grey: '#9A9A9A'};
const src = (s: string) => (s.startsWith('http') ? s : staticFile(s));
const T = 9; // transition frames

// "*word*" = accent colour
const Rich: React.FC<{text: string; accent: string; f: number; fps: number}> = ({text, accent, f, fps}) => {
  let n = 0;
  return <>{text.split('\n').map((line, li) => <div key={li}>{line.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) => {
    const s = spring({frame: f - 3 - n++ * 4, fps, config: {damping: 13, stiffness: 170, mass: 0.6}});
    const acc = p.startsWith('*');
    return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', color: acc ? accent : COL.ink, opacity: Math.min(1, s * 1.3),
      transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + 0.2 * s})`}}>{acc ? p.slice(1, -1) : p}</span>;
  })}</div>)}</>;
};
// shrink long one-line titles so they never wrap into the photo
const fit = (title: string, size: number) => {
  const longest = Math.max(...title.replace(/\*/g, '').split('\n').map((l) => l.length));
  return Math.min(size, Math.floor(1000 / (longest * 0.66)));
};

const Header: React.FC<{kicker?: string; title: string; accent: string; size?: number}> = ({kicker, title, accent, size = 84}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const k = spring({frame: f, fps, config: {damping: 18}});
  return <div style={{position: 'absolute', top: 150, left: 0, width: 1080, textAlign: 'center', fontFamily: sans}}>
    {kicker && <div style={{fontWeight: 800, fontSize: 40, color: accent, letterSpacing: 0.5, opacity: k, transform: `translateY(${(1 - k) * -20}px)`}}>{kicker}</div>}
    <div style={{fontWeight: 900, fontSize: fit(title, size), letterSpacing: -2, lineHeight: 1.05, marginTop: 10, padding: '0 40px'}}><Rich text={title} accent={accent} f={f} fps={fps} /></div>
  </div>;
};

// Rounded photo frame with soft colour glow, slow zoom on the photo, pill tag at the bottom edge.
const PhotoCard: React.FC<{photo: string; tag?: string; tagSize?: number; color: string; x?: number; y?: number; w?: number; h?: number; delay?: number; focus?: string}> =
  ({photo, tag, tagSize = 74, color, x = 204, y = 350, w = 672, h = 900, delay = 4, focus = 'center'}) => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const s = spring({frame: f - delay, fps, config: {damping: 15, stiffness: 120, mass: 0.8}});
  const zoom = interpolate(f, [0, durationInFrames], [1.0, 1.08]);
  const t = spring({frame: f - delay - 10, fps, config: {damping: 10, stiffness: 200, mass: 0.6}});
  return <>
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 54, border: `13px solid ${color}`, overflow: 'hidden',
      boxShadow: `0 0 70px 24px ${color}33`, background: '#ddd', transform: `scale(${0.82 + 0.18 * s})`, opacity: Math.min(1, s * 1.5)}}>
      <Img src={src(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus, transform: `scale(${zoom})`}} />
    </div>
    {tag && <div style={{position: 'absolute', left: x - 100, width: w + 200, top: y + h - 58, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: '#fff', borderRadius: 30, padding: '10px 46px', fontFamily: sans, fontWeight: 900, fontSize: tagSize, letterSpacing: -1.5,
        color, transform: `scale(${t})`, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(0,0,0,.08)'}}>{tag}</div></div>}
  </>;
};

const Icon: React.FC<{tone: 'red' | 'green'}> = ({tone}) => <svg width={42} height={42} viewBox="0 0 42 42">
  <circle cx={21} cy={21} r={20} fill={COL[tone]} />
  {tone === 'red' ? <g stroke="#fff" strokeWidth={4.5} strokeLinecap="round"><line x1={14} y1={14} x2={28} y2={28} /><line x1={28} y1={14} x2={14} y2={28} /></g>
    : <polyline points="12,22 18.5,28.5 30,15" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />}
</svg>;

const Points: React.FC<{items: string[]; tone: 'red' | 'green'; start: number; every: number}> = ({items, tone, start, every}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return <div style={{position: 'absolute', left: 120, top: 1378, fontFamily: sans}}>
    {items.map((it, i) => {
      const s = spring({frame: f - start - i * every, fps, config: {damping: 14, stiffness: 160, mass: 0.6}});
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 62, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * -60}px)`}}>
        <div style={{transform: `scale(${s})`}}><Icon tone={tone} /></div>
        <span style={{fontWeight: 800, fontSize: 36, color: COL.ink, letterSpacing: -0.3}}>{it}</span></div>;
    })}
  </div>;
};

// Before/after slider in one frame: the divider sweeps from right to left, revealing "after".
const Compare: React.FC<{s: Extract<Scene, {kind: 'compare'}>}> = ({s}) => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const x = 204, y = 350, w = 672, h = 900;
  const p = interpolate(f, [12, 12 + fps * 1.4, durationInFrames - fps * 1.6, durationInFrames - fps * 0.6], [1, 0.5, 0.5, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cut = p * (w - 26);
  const app = spring({frame: f, fps, config: {damping: 15}});
  const pill = (txt: string, c: string, side: 'l' | 'r') => <div style={{position: 'absolute', bottom: 26, [side === 'l' ? 'left' : 'right']: 22, background: '#fff', color: c,
    fontFamily: sans, fontWeight: 900, fontSize: 34, borderRadius: 18, padding: '6px 18px'}}>{txt}</div>;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 54, overflow: 'hidden', border: '13px solid #111',
    boxShadow: '0 30px 70px rgba(0,0,0,.18)', transform: `scale(${0.85 + 0.15 * app})`, opacity: app}}>
    <Img src={src(s.after)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${w - cut}px 0 0)`}}>
      <Img src={src(s.before)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    {pill(s.beforeTag ?? 'VORHER', COL.red, 'l')}{pill(s.afterTag ?? 'JETZT', COL.green, 'r')}
    <div style={{position: 'absolute', top: 0, bottom: 0, left: cut - 5, width: 10, background: '#fff', boxShadow: '0 0 18px rgba(0,0,0,.45)'}}>
      <div style={{position: 'absolute', top: '45%', left: -27, width: 64, height: 64, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center',
        fontFamily: sans, fontWeight: 900, fontSize: 30, color: COL.ink, boxShadow: '0 4px 14px rgba(0,0,0,.3)'}}>
        <svg width={40} height={24} viewBox="0 0 40 24"><polyline points="11,4 3,12 11,20" fill="none" stroke="#111" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="29,4 37,12 29,20" fill="none" stroke="#111" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
    </div>
  </div>;
};

// Hook: before and after side by side, after card pops last.
const Hook: React.FC<{s: Extract<Scene, {kind: 'hook'}>}> = ({s}) => <>
  <Header kicker={s.kicker} title={s.title} accent={COL.green} size={92} />
  <PhotoCard photo={s.before} color={COL.red} tag="VORHER" tagSize={54} x={40} y={520} w={480} h={760} delay={6} />
  <PhotoCard photo={s.after} color={COL.green} tag="JETZT" tagSize={54} x={560} y={520} w={480} h={760} delay={16} />
</>;

const Cta: React.FC<{s: Extract<Scene, {kind: 'cta'}>; handle: string}> = ({s, handle}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const b = spring({frame: f - 20, fps, config: {damping: 10, stiffness: 160}});
  const pulse = 1 + 0.04 * Math.sin(f / 5);
  return <>
    <Header title={s.title} accent={COL.green} size={86} />
    {s.photo && <PhotoCard photo={s.photo} color={COL.green} x={254} y={470} w={572} h={760} focus="center 30%" />}
    <div style={{position: 'absolute', top: 1330, left: 0, width: 1080, textAlign: 'center', fontFamily: sans}}>
      {s.sub && <div style={{fontWeight: 800, fontSize: 42, color: COL.ink, marginBottom: 34, opacity: b, padding: '0 80px'}}>{s.sub}</div>}
      <div style={{display: 'inline-block', background: COL.green, color: '#fff', fontWeight: 900, fontSize: 52, borderRadius: 40, padding: '22px 56px',
        transform: `scale(${b * pulse})`, boxShadow: `0 14px 40px ${COL.green}66`}}>{handle}</div>
    </div>
  </>;
};

const SceneView: React.FC<{s: Scene; handle: string}> = ({s, handle}) => {
  const f = useCurrentFrame(); const {durationInFrames} = useVideoConfig();
  // whip transition: slide in from the right, out to the left
  const inX = interpolate(f, [0, T], [1080, 0], {extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)});
  const outX = interpolate(f, [durationInFrames - T, durationInFrames], [0, -1080], {extrapolateLeft: 'clamp', easing: (t) => t * t * t});
  const blur = Math.abs(inX + outX) / 1080 * 18;
  return <AbsoluteFill style={{transform: `translateX(${inX + outX}px)`, filter: `blur(${blur}px)`}}>
    {s.kind === 'hook' && <Hook s={s} />}
    {s.kind === 'card' && <>
      <Header kicker={s.kicker} title={s.title} accent={COL[s.tone]} />
      <PhotoCard photo={s.photo} tag={s.tag} color={COL[s.tone]} focus={s.focus} />
      {s.points && <Points items={s.points} tone={s.tone} start={24} every={10} />}
    </>}
    {s.kind === 'compare' && <><Header kicker={s.kicker} title={s.title} accent={COL.green} /><Compare s={s} /></>}
    {s.kind === 'cta' && <Cta s={s} handle={handle} />}
  </AbsoluteFill>;
};

export const Transformation: React.FC<TransformationProps> = ({scenes, handle, music, musicVolume = 0.8}) => {
  const {fps} = useVideoConfig();
  let at = 0;
  return <AbsoluteFill style={{background: '#fff'}}>
    {music && <Audio src={src(music)} volume={musicVolume} />}
    {scenes.map((s, i) => {
      const from = at; const d = Math.round(s.dur * fps); at += d - T; // overlap so transitions meet
      return <Sequence key={i} from={from} durationInFrames={d}><SceneView s={s} handle={handle} /></Sequence>;
    })}
    <div style={{position: 'absolute', bottom: 62, width: 1080, textAlign: 'center', fontFamily: sans, fontWeight: 800, fontSize: 34, color: COL.grey}}>{handle.toUpperCase()}</div>
  </AbsoluteFill>;
};
export const transformationFrames = (p: TransformationProps, fps = 30) =>
  p.scenes.reduce((a, s) => a + Math.round(s.dur * fps) - T, T);
