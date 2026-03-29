export function yin(samples, sampleRate) {
  const N = samples.length;
  const half = Math.floor(N / 2);
  const diff = new Float32Array(half);

  for (let tau = 1; tau < half; tau++) {
    for (let i = 0; i < half; i++) {
      const delta = samples[i] - samples[i + tau];
      diff[tau] += delta * delta;
    }
  }

  const cmndf = new Float32Array(half);
  cmndf[0] = 1;
  let runningSum = 0;

  for (let tau = 1; tau < half; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum === 0 ? 0 : (diff[tau] * tau) / runningSum;
  }

  const threshold = 0.1;
  let tau = 2;

  while (tau < half) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < half && cmndf[tau + 1] < cmndf[tau]) {
        tau += 1;
      }

      const prev = tau > 0 ? cmndf[tau - 1] : cmndf[tau];
      const next = tau + 1 < half ? cmndf[tau + 1] : cmndf[tau];
      const refined = tau + (next - prev) / (2 * (2 * cmndf[tau] - prev - next));

      return sampleRate / refined;
    }
    tau += 1;
  }

  return -1;
}

export function hps(freqDb, sampleRate, fftSize, minHz = 60, harmonics = 4) {
  const numBins = freqDb.length;
  const magnitude = new Float32Array(numBins);

  for (let i = 0; i < numBins; i++) {
    magnitude[i] = Math.pow(10, freqDb[i] / 20);
  }

  const hpsSpec = new Float32Array(Math.floor(numBins / harmonics));

  for (let i = 0; i < hpsSpec.length; i++) {
    hpsSpec[i] = magnitude[i];
    for (let h = 2; h <= harmonics; h++) {
      const idx = Math.floor(i * h);
      if (idx < numBins) {
        hpsSpec[i] *= magnitude[idx];
      }
    }
  }

  const minBin = Math.ceil((minHz * fftSize) / sampleRate);
  let maxVal = -Infinity;
  let maxIdx = minBin;

  for (let i = minBin; i < hpsSpec.length; i++) {
    if (hpsSpec[i] > maxVal) {
      maxVal = hpsSpec[i];
      maxIdx = i;
    }
  }

  return (maxIdx * sampleRate) / fftSize;
}

export function consensusPitch(yinFreq, hpsFreq) {
  if (yinFreq > 0 && hpsFreq > 0) {
    const ratio = yinFreq / hpsFreq;
    if (ratio > 0.95 && ratio < 1.05) {
      return (yinFreq + hpsFreq) / 2;
    }
  }

  return yinFreq;
}
