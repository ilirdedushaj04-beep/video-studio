// All times in seconds. x/y in px on the 1080x1920 canvas.
// Rich text ("headline", "quote"): wrap words in *stars* to colour them gold, "\n" breaks the line.
export type Word = {text: string; start: number; end: number; highlight?: boolean; serif?: boolean};
type T = {start: number; end: number};
export type Overlay =
  | ({type: 'badge'; text: string; color?: 'yellow' | 'red' | 'green'; x: number; y: number} & T)
  | ({type: 'title'; text: string; x: number; y: number; size?: number} & T)
  | ({type: 'number'; from?: number; to: number; suffix?: string; color?: 'green' | 'red' | 'yellow' | 'white' | 'gold'; suffixColor?: 'gold' | 'white'; x: number; y: number; size?: number; strike?: boolean; center?: boolean; noGlow?: boolean; decimals?: number} & T)
  | ({type: 'image'; src: string; x: number; y: number; w: number; glow?: string; dim?: boolean} & T)
  | ({type: 'label'; text: string; x: number; y: number; size?: number; color?: string; pill?: string; serif?: boolean; strike?: boolean; strikeAt?: number} & T)
  | ({type: 'arrow'; x: number; y: number; length: number; color?: string} & T)
  | ({type: 'cross'; x: number; y: number; size: number} & T)
  | ({type: 'checklist'; items: string[]; x: number; y: number} & T)
  | ({type: 'broll'; src: string; trimBefore?: number; audio?: boolean} & T)
  // --- premium / testimonial style (gold) ---
  | ({type: 'headline'; text: string; y?: number; size?: number} & T)
  | ({type: 'quote'; text: string; y?: number; size?: number; noMarks?: boolean} & T)
  | ({type: 'card'; src: string; header?: string; tag?: string; x?: number; y?: number; w?: number; h?: number; audio?: boolean; trimBefore?: number; dim?: number; hideCaptions?: boolean} & T)
  | ({type: 'person'; src: string; name: string; info?: string; sub?: string; x: number; y: number; size?: number} & T)
  | ({type: 'points'; items: {text: string; at: number}[]; header?: string; x?: number; y?: number; size?: number} & T)
  | ({type: 'follow'; handle: string; sub?: string; avatar?: string; avatarFull?: boolean; y?: number; clickAt?: number} & T);
export type ReelProps = {
  video: string; words: Word[]; overlays: Overlay[]; durationInSeconds: number;
  captionY?: number; captionCenter?: boolean; captionStyle?: 'classic' | 'premium';
  topShade?: number; zoomPunches?: number[];
};
