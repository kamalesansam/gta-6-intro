/** Types for intro.js, for projects written in TypeScript. */

export interface IntroLine {
  text: string;
  /** A CSS font-family list. Defaults to the wordmark's. */
  family?: string;
  weight?: number;
  /** Size as a share of the wordmark's letters. Default 0.16. */
  size?: number;
}

export interface IntroWordmark {
  /** The name. "\n" starts a second line. */
  text?: string;
  /** A CSS font-family list. Left empty, the family of the page's own h1. */
  family?: string;
  /** Left at 0, the weight of the page's own h1. */
  weight?: number;
  style?: 'normal' | 'italic';
  /** In em. */
  tracking?: number;
  /** Line pitch in em, for a wordmark on two lines. */
  leading?: number;
  /** The pieces traced one after another. */
  split?: 'auto' | 'letters' | 'words' | 'none';
  /** Instead of text: SVG path data, one entry for each piece of a logo. */
  paths?: Array<string | { d: string; rule?: 'nonzero' | 'evenodd' }> | null;
  /** [x, y, width, height] those paths are drawn in. */
  viewBox?: [number, number, number, number] | null;
}

/** An address, or a list tried in order (AVIF first, then WebP or JPEG). */
export type IntroPicture = string | string[];

export interface IntroLayer {
  image: IntroPicture;
  /** Middle of the piece, in the world's units: 100 to the shorter side of the screen, 0 0 on the line of flight. */
  x?: number;
  y?: number;
  /** Width in the same units. */
  w?: number;
  /** How far behind (+) or in front of (-) the world's own plane it stands. */
  depth?: number;
  /** Degrees. */
  turn?: number;
  flip?: boolean;
}

export interface IntroDoor {
  shape?: 'rect' | 'ellipse';
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  /** Corner radius of a rect. */
  r?: number;
  /** Or any outline, as SVG path data in the world's units. */
  d?: string;
}

export interface IntroWorld {
  image?: IntroPicture;
  video?: string;
  poster?: IntroPicture;
  colour?: string;
  /** The point of the backdrop that sits on the line of flight, as shares of its width and height. Default [0.5, 0.5]. */
  focus?: [number, number];
  layers?: IntroLayer[];
  /** The opening the next world is seen through. */
  door?: IntroDoor;
}

export interface IntroPlan {
  wordmark?: IntroWordmark;
  line?: IntroLine | null;
  /** Which piece the view flies through, counted from 0, or 'auto'. */
  through?: number | 'auto';
  colours?: {
    ground?: string;
    line?: string;
    fill?: string | string[];
    glow?: string | null;
  };
  worlds?: IntroWorld[];
  card?: { text: string; line?: string | IntroLine; family?: string; weight?: number; tracking?: number; through?: number | 'auto' } | null;
  exit?: 'auto' | 'through' | 'lift' | 'fade';
  time?: Partial<Record<'settle' | 'each' | 'apart' | 'light' | 'fill' | 'hold' | 'open' | 'dive' | 'world' | 'rest' | 'rush' | 'card' | 'lift', number>>;
  fit?: { wide?: number; tall?: number; high?: number };
  patience?: number;
  label?: string;
  skip?: string;
  returnFocus?: string;
}

export type IntroEnd = 'played' | 'skipped' | 'failed' | 'late' | 'absent';

export const defaults: Required<IntroPlan>;

/** Play the intro over the page. Resolves with how it ended. */
export function mount(plan?: IntroPlan): Promise<IntroEnd>;

declare global {
  interface DocumentEventMap {
    'intro:end': CustomEvent<{ how: IntroEnd; seconds: number; frames?: number; late?: number; worstMs?: number; startMs?: number; coarser?: number; scale?: number; length?: number; through?: string; piece?: number }>;
  }
}
