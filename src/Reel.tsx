import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {ReelProps} from './types';
import {Captions} from './components/Captions';
import {Overlays} from './components/Overlays';

export const Reel: React.FC<ReelProps> = ({video, words, overlays, captionY, zoomPunches = []}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  // subtle "punch-in" zoom at given seconds (hard cut feel)
  let zoom = 1;
  for (const z of zoomPunches) { const zf = z * fps; if (f >= zf) zoom = interpolate(f, [zf, zf + 4], [1, 1.12], {extrapolateRight: 'clamp'}); }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {video && <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo src={video.startsWith('http') ? video : staticFile(video)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>}
      {/* soft vignette like the reference */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
      <Overlays overlays={overlays} />
      <Captions words={words} y={captionY} />
    </AbsoluteFill>
  );
};
