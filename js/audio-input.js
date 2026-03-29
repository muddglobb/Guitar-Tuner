import { TUNER_LIMITS } from './config.js';

export async function createAudioEngine() {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false
    }
  });

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
  const source = audioCtx.createMediaStreamSource(stream);
  const analyser = audioCtx.createAnalyser();

  analyser.fftSize = TUNER_LIMITS.ANALYSER_FFT_SIZE;
  analyser.smoothingTimeConstant = TUNER_LIMITS.ANALYSER_SMOOTHING;
  source.connect(analyser);

  return {
    stream,
    audioCtx,
    analyser,
    getTimeDomainBuffer() {
      const buffer = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(buffer);
      return buffer;
    },
    getFrequencyBuffer() {
      const buffer = new Float32Array(analyser.frequencyBinCount);
      analyser.getFloatFrequencyData(buffer);
      return buffer;
    },
    async close() {
      stream.getTracks().forEach(track => track.stop());
      await audioCtx.close();
    }
  };
}
