
export enum CalligraphyStyle {
  THULUTH = 'Thuluth',
  DIWANI = 'Diwani',
  KUFIC = 'Kufic',
  NASKH = 'Naskh',
  MODERN = 'Modern Abstract',
  MAGHREBI = 'Maghrebi'
}

export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  style?: CalligraphyStyle;
  timestamp: number;
  model: string;
}

export interface GenerationConfig {
  style: CalligraphyStyle;
  size: ImageSize;
  aspectRatio: AspectRatio;
}
