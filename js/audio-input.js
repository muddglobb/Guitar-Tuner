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

  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.12;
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
