import {spring, interpolate} from 'remotion';
export const pop = (frame: number, fps: number, delay = 0) =>
  spring({frame: frame - delay, fps, config: {damping: 12, stiffness: 180, mass: 0.6}});
export const fadeOut = (frame: number, endFrame: number, len = 6) =>
  interpolate(frame, [endFrame - len, endFrame], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
