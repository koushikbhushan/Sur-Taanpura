export enum Pitch {
  C = 'C',
  CSharp = 'C#',
  D = 'D',
  DSharp = 'D#',
  E = 'E',
  F = 'F',
  FSharp = 'F#',
  G = 'G',
  GSharp = 'G#',
  A = 'A',
  ASharp = 'A#',
  B = 'B'
}

export enum StringTuning {
  Pa = 'Pa', // 5th
  Ma = 'Ma', // 4th
  Ni = 'Ni', // 7th (Major)
  Sa = 'Sa'  // Unison (rare but used)
}

export interface TaanpuraSettings {
  isPlaying: boolean;
  pitch: Pitch;
  octave: number; // usually 3 or 4
  tuning: StringTuning;
  tempo: number; // BPM-ish, controls loop speed
  volume: number; // 0 to 1
  fineTune: number; // cents, +/- 100
}

export interface RagaSuggestion {
  ragaName: string;
  suggestedPitch: Pitch;
  suggestedTuning: StringTuning;
  description: string;
}
