export function calculateRMS(samples) {
  let sumSq = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSq += samples[i] * samples[i];
  }
  return Math.sqrt(sumSq / samples.length);
}

export function createTransientGate(thresholdDelta, skipFrames) {
  let lastRms = 0;
  let remainingFrames = 0;

  return {
    shouldSkip(rms) {
      const delta = rms - lastRms;
      lastRms = rms;

      if (delta > thresholdDelta) {
        remainingFrames = skipFrames;
      }

      if (remainingFrames > 0) {
        remainingFrames -= 1;
        return true;
      }

      return false;
    },
    reset() {
      lastRms = 0;
      remainingFrames = 0;
    }
  };
}

export function smoothValue(previous, next, previousWeight = 0.6) {
  const nextWeight = 1 - previousWeight;
  return previous * previousWeight + next * nextWeight;
}
