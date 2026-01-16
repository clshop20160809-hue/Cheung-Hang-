
export interface ComicPanelData {
  id: number;
  description: string;
  imageUrl: string;
  caption: string;
}

export interface Sticker {
  id: string;
  svg: string;
  name: string;
}

export interface GenerationStep {
  status: 'idle' | 'planning' | 'drawing' | 'completed' | 'error';
  message: string;
}
