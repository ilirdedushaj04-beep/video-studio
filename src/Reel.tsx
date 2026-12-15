import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {ReelProps} from './types';
import {Captions} from './components/Captions';
import {Overlays} from './components/Overlays';

export const Reel: React.FC<ReelProps> = ({video, words, overlays, captionY, captionCenter, topShade = 0, zoomPunches = []}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  // subtle "punch-in" zoom at given seconds (hard cut feel)
  // each punch toggles between 1.0 and 1.12 (quick 4-frame move)
  let zoom = 1;
  zoomPunches.forEach((z, i) => { const zf = z * fps; if (f >= zf) { const [a, b] = i % 2 ? [1.12, 1] : [1, 1.12]; zoom = interpolate(f, [zf, zf + 4], [a, b], {extrapolateRight: 'clamp'}); } });
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {video && <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo src={video.startsWith('http') ? video : staticFile(video)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>}
      {/* soft vignette like the reference */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
      {topShade > 0 && <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,${topShade}) 0%, rgba(0,0,0,${topShade * 0.6}) 30%, transparent 45%)`}} />}
      <Overlays overlays={overlays} />
      <Captions words={words} y={captionY} center={captionCenter} />
    </AbsoluteFill>
  );
};
