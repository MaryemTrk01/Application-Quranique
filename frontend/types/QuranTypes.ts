// QuranTypes.ts
export interface Word {
  code: string;
  text: string | null;
  indopak: string;
  lineNumber: number;
  ayahNum?: number;
  surahNum?: number;
}

// Add to your existing types
export interface Ayah {
  ayahNum: number;
  words: Word[];
  audio_url: string;
  isPlaying?: boolean; // Add this
}

export interface Surah {
  surahNum: number;
  ayahs: Ayah[];
}

export interface Page {
  pageNumber: number;
  hizb: number;
  juz: number;
  rub: number;
  surahs: Surah[];
}
