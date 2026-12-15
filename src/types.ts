// All times in seconds.
export type Word = {text: string; start: number; end: number; highlight?: boolean};
export type Overlay =
  | {type: 'badge'; text: string; color?: 'yellow' | 'red' | 'green'; start: number; end: number; x: number; y: number}
  | {type: 'title'; text: string; start: number; end: number; x: number; y: number; size?: number}
  | {type: 'number'; from?: number; to: number; suffix?: string; color?: 'green' | 'red' | 'yellow' | 'white'; start: number; end: number; x: number; y: number; size?: number; strike?: boolean}
  | {type: 'image'; src: string; start: number; end: number; x: number; y: number; w: number; glow?: string; dim?: boolean}
  | {type: 'label'; text: string; start: number; end: number; x: number; y: number; size?: number; color?: string; pill?: string; serif?: boolean; strike?: boolean; strikeAt?: number}
  | {type: 'arrow'; start: number; end: number; x: number; y: number; length: number; color?: string}
  | {type: 'cross'; start: number; end: number; x: number; y: number; size: number}
  | {type: 'checklist'; items: string[]; start: number; end: number; x: number; y: number}
  | {type: 'broll'; src: string; start: number; end: number; trimBefore?: number};
export type ReelProps = {video: string; words: Word[]; overlays: Overlay[]; durationInSeconds: number; captionY?: number; captionCenter?: boolean; topShade?: number; zoomPunches?: number[]};
