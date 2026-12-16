import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {ReelProps} from './types';
import {Captions} from './components/Captions';
import {Overlays} from './components/Overlays';

export const Reel: React.FC<ReelProps> = ({video, words, overlays, captionY, captionCenter, captionStyle = 'classic', topShade = 0, zoomPunches = []}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  // subtle "punch-in" zoom at given seconds (hard cut feel)
  // each punch toggles between 1.0 and 1.12 (quick 4-frame move)
  let zoom = 1;
  zoomPunches.forEach((z, i) => { const zf = z * fps; if (f >= zf) { const [a, b] = i % 2 ? [1.12, 1] : [1, 1.12]; zoom = interpolate(f, [zf, zf + 4], [a, b], {extrapolateRight: 'clamp'}); } });
  // client clips with their own sound mute the speaker; cards hide the captions (the quote replaces them)
  const muteAt = overlays.filter((o) => (o.type === 'card' || o.type === 'broll') && o.audio).map((o) => [o.start * fps, o.end * fps]);
  const hideAt = overlays.filter((o) => o.type === 'card' && o.hideCaptions !== false).map((o) => [o.start, o.end] as [number, number]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {video && <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo src={video.startsWith('http') ? video : staticFile(video)}
          volume={(vf) => (muteAt.some(([a, b]) => vf >= a && vf < b) ? 0 : 1)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>}
      {/* soft vignette like the reference */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
      {topShade > 0 && <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,${topShade}) 0%, rgba(0,0,0,${topShade * 0.6}) 30%, transparent 45%)`}} />}
      <Overlays overlays={overlays} />
      <Captions words={words} y={captionY} center={captionCenter} variant={captionStyle} hide={hideAt} />
    </AbsoluteFill>
  );
};
