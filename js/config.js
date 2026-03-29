export const STRINGS = [
  { name: 'E', octave: 2, num: '6th', baseFreq: 82.41 },
  { name: 'A', octave: 2, num: '5th', baseFreq: 110.0 },
  { name: 'D', octave: 3, num: '4th', baseFreq: 146.83 },
  { name: 'G', octave: 3, num: '3rd', baseFreq: 196.0 },
  { name: 'B', octave: 3, num: '2nd', baseFreq: 246.94 },
  { name: 'E', octave: 4, num: '1st', baseFreq: 329.63 }
];

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const TUNER_LIMITS = {
  REF_A4_MIN: 420,
  REF_A4_MAX: 460,
  CENTS_IN_TUNE: 5,
  CENTS_CLAMP: 50,
  DISPLAY_DEG_MAX: 70,
  SIGNAL_SILENCE_RMS: 0.005,
  TRANSIENT_DELTA: 0.05,
  TRANSIENT_FRAMES: 4,
  DETECTION_INTERVAL_MS: 25,
  PITCH_HISTORY_SIZE: 3,
  FREQ_MIN: 60,
  FREQ_MAX: 1400
};
