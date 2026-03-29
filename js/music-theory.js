import { NOTE_NAMES } from './config.js';

export function getTargetFreq(strings, stringIndex, refA4) {
  const ratio = refA4 / 440;
  return strings[stringIndex].baseFreq * ratio;
}

export function freqToCents(freq, referenceFreq) {
  return 1200 * Math.log2(freq / referenceFreq);
}

export function freqToNoteName(freq, refA4) {
  const midi = 69 + 12 * Math.log2(freq / refA4);
  const rounded = Math.round(midi);
  const noteIdx = rounded % 12;
  const octave = Math.floor(rounded / 12) - 1;

  return {
    name: NOTE_NAMES[((noteIdx % 12) + 12) % 12],
    octave
  };
}
