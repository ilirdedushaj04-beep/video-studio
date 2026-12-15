import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
export const fontFamily = 'Montserrat';
for (const w of ['700', '800', '900'])
  loadFont({family: fontFamily, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w});
export const C = {
  white: '#FFFFFF', yellow: '#FFE81A', green: '#39E75F', red: '#FF2D2D',
  badgeYellow: '#FFE81A', badgeRed: '#E5232B', badgeGreen: '#2BC44E',
  shadow: '0 4px 14px rgba(0,0,0,.65)',
};
export const glow = (c: string) => `0 0 18px ${c}, 0 0 36px ${c}99, 0 4px 10px rgba(0,0,0,.6)`;
