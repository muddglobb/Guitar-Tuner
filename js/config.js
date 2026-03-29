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
  // Acoustic Balanced profile: smoother needle movement for sustained strings.
  REF_A4_MIN: 420,
  REF_A4_MAX: 460,
  CENTS_IN_TUNE: 5,
  CENTS_CLAMP: 50,
  DISPLAY_DEG_MAX: 70,
  SIGNAL_SILENCE_RMS: 0.004,
  TRANSIENT_DELTA: 0.035,
  TRANSIENT_FRAMES: 6,
  DETECTION_INTERVAL_MS: 55,
  PITCH_HISTORY_SIZE: 6,
  CENTS_SMOOTHING_PREV_WEIGHT: 0.82,
  ANALYSER_FFT_SIZE: 4096,
  ANALYSER_SMOOTHING: 0.24,
  FREQ_MIN: 60,
  FREQ_MAX: 1400
};
