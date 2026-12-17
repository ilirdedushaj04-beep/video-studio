import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
export const fontFamily = 'Montserrat';
export const sans = 'Inter';
export const serif = 'Instrument Serif';
for (const w of ['700', '800', '900'])
  loadFont({family: fontFamily, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w});
for (const w of ['800', '900'])
  loadFont({family: sans, url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: w});
loadFont({family: serif, url: staticFile('fonts/instrument-serif-latin-400-italic.woff2'), weight: '400', style: 'italic'});
export const C = {
  white: '#FFFFFF', yellow: '#FFE81A', green: '#39E75F', red: '#FF2D2D',
  gold: '#D8B46A', goldLight: '#F1D9A0', goldDark: '#9C7A3C',
  badgeYellow: '#FFE81A', badgeRed: '#E5232B', badgeGreen: '#2BC44E',
  shadow: '0 4px 14px rgba(0,0,0,.65)',
};
export const glow = (c: string) => `0 0 18px ${c}, 0 0 36px ${c}99, 0 4px 10px rgba(0,0,0,.6)`;
export const softGlow = (c: string) => `0 0 10px ${c}66, 0 0 3px rgba(0,0,0,.9), 0 2px 10px rgba(0,0,0,.85)`;
// soft dark plate behind text so gold/white stays readable on bright footage
export const plate = 'radial-gradient(ellipse at center, rgba(0,0,0,.5) 0%, rgba(0,0,0,.28) 45%, transparent 72%)';
