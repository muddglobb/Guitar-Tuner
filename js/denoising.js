export function movingAverage(values, windowSize = 3) {
  if (values.length === 0) {
    return -1;
  }

  if (values.length <= 1 || windowSize <= 1) {
    return values[values.length - 1];
  }

  const start = Math.max(0, values.length - windowSize);
  let sum = 0;
  for (let i = start; i < values.length; i++) {
    sum += values[i];
  }

  return sum / (values.length - start);
}

export function createPitchStabilizer(maxHistory = 5) {
  const history = [];

  return {
    push(freq) {
      if (freq > 0) {
        history.push(freq);
      }

      if (history.length > maxHistory) {
        history.shift();
      }

      return movingAverage(history, Math.min(maxHistory, history.length));
    },
    clear() {
      history.length = 0;
    }
  };
}
