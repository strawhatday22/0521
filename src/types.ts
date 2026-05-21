export interface TranslationResult {
  english: string;
  japanese: string;
  chinese: string;
}

export interface PlaybackState {
  lang: string;
  isPlaying: boolean;
  progress: number;
  rate: number;
  pitch: number;
}

export interface TranslationHistoryItem {
  id: string;
  koreanText: string;
  translations: TranslationResult;
  timestamp: string;
}
