import { STRINGS, TUNER_LIMITS } from './config.js';
import { createAudioEngine } from './audio-input.js';
import { calculateRMS, createTransientGate, smoothValue } from './preprocessing.js';
import { createPitchStabilizer } from './denoising.js';
import { yin, hps, consensusPitch } from './pitch-detection.js';
import { getTargetFreq, freqToCents, freqToNoteName } from './music-theory.js';
import { createUI } from './ui.js';

const state = {
  isRunning: false,
  selectedString: 0,
  refA4: 440,
  lastCents: 0,
  lastDetectAt: 0,
  frameId: null,
  audioEngine: null
};

const transientGate = createTransientGate(TUNER_LIMITS.TRANSIENT_DELTA, TUNER_LIMITS.TRANSIENT_FRAMES);
const pitchStabilizer = createPitchStabilizer(TUNER_LIMITS.PITCH_HISTORY_SIZE);

const ui = createUI(STRINGS, {
  onStringSelected(index) {
    state.selectedString = index;
    state.lastCents = 0;
    pitchStabilizer.clear();
    ui.resetDisplay();
  },
  onRefDelta(delta) {
    const next = state.refA4 + delta;
    state.refA4 = Math.min(TUNER_LIMITS.REF_A4_MAX, Math.max(TUNER_LIMITS.REF_A4_MIN, next));
    ui.setReference(state.refA4);
  },
  onToggleStart() {
    if (state.isRunning) {
      stopTuner();
      return;
    }
    startTuner();
  }
});

ui.setReference(state.refA4);
ui.resetDisplay();

async function startTuner() {
  try {
    state.audioEngine = await createAudioEngine();
    state.isRunning = true;
    transientGate.reset();
    pitchStabilizer.clear();
    ui.setRunning(true);
    loop();
  } catch (error) {
    alert('Microphone access denied. Please allow microphone access and try again.');
  }
}

async function stopTuner() {
  state.isRunning = false;

  if (state.frameId) {
    cancelAnimationFrame(state.frameId);
  }

  if (state.audioEngine) {
    await state.audioEngine.close();
    state.audioEngine = null;
  }

  state.lastCents = 0;
  ui.setRunning(false);
  ui.resetDisplay();
}

function loop() {
  if (!state.isRunning || !state.audioEngine) {
    return;
  }

  state.frameId = requestAnimationFrame(loop);

  const timeDomain = state.audioEngine.getTimeDomainBuffer();
  const rms = calculateRMS(timeDomain);
  ui.updateSignal(rms);

  if (transientGate.shouldSkip(rms)) {
    return;
  }

  if (rms < TUNER_LIMITS.SIGNAL_SILENCE_RMS) {
    ui.showPluckHint();
    return;
  }

  const now = performance.now();
  if (now - state.lastDetectAt < TUNER_LIMITS.DETECTION_INTERVAL_MS) {
    return;
  }
  state.lastDetectAt = now;

  const yinFreq = yin(
    timeDomain,
    state.audioEngine.audioCtx.sampleRate,
    TUNER_LIMITS.FREQ_MIN,
    TUNER_LIMITS.FREQ_MAX
  );
  const hpsFreq = hps(
    state.audioEngine.getFrequencyBuffer(),
    state.audioEngine.audioCtx.sampleRate,
    state.audioEngine.analyser.fftSize,
    TUNER_LIMITS.FREQ_MIN,
    4
  );

  const mergedFreq = consensusPitch(yinFreq, hpsFreq);
  const stableFreq = pitchStabilizer.push(mergedFreq);

  if (!Number.isFinite(stableFreq)) {
    return;
  }

  if (stableFreq < TUNER_LIMITS.FREQ_MIN || stableFreq > TUNER_LIMITS.FREQ_MAX) {
    return;
  }

  const targetFreq = getTargetFreq(STRINGS, state.selectedString, state.refA4);
  const rawCents = freqToCents(stableFreq, targetFreq);

  if (!Number.isFinite(rawCents)) {
    return;
  }

  state.lastCents = smoothValue(
    state.lastCents,
    rawCents,
    TUNER_LIMITS.CENTS_SMOOTHING_PREV_WEIGHT
  );

  ui.updateDisplay({
    note: freqToNoteName(stableFreq, state.refA4),
    freq: stableFreq,
    cents: state.lastCents
  });
}
