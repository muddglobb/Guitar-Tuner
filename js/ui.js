import { TUNER_LIMITS } from './config.js';

export function createUI(strings, handlers) {
  const elements = {
    body: document.body,
    stringGrid: document.getElementById('stringGrid'),
    refDown: document.getElementById('refDown'),
    refUp: document.getElementById('refUp'),
    refValue: document.getElementById('refValue'),
    startBtn: document.getElementById('startBtn'),
    noteLetter: document.getElementById('noteLetter'),
    noteOctave: document.getElementById('noteOctave'),
    noteFreq: document.getElementById('noteFreq'),
    noteStatus: document.getElementById('noteStatus'),
    centDisplay: document.getElementById('centDisplay'),
    needle: document.getElementById('needle')
  };

  renderStringButtons(elements.stringGrid, strings, handlers.onStringSelected);

  elements.refDown.addEventListener('click', () => handlers.onRefDelta(-1));
  elements.refUp.addEventListener('click', () => handlers.onRefDelta(1));
  elements.startBtn.addEventListener('click', handlers.onToggleStart);

  return {
    setReference(value) {
      elements.refValue.textContent = `${value} Hz`;
    },
    setRunning(isRunning) {
      if (isRunning) {
        elements.startBtn.innerHTML = '<span class="listening-dot"></span>Listening...';
        elements.startBtn.classList.add('active');
        elements.noteStatus.innerHTML = '<span class="listening-dot"></span>Detecting...';
      } else {
        elements.startBtn.textContent = 'Start Tuning';
        elements.startBtn.classList.remove('active');
      }
    },
    updateSignal(rms) {
      const bars = document.querySelectorAll('.signal-bar');
      const level = Math.min(1, rms * 10);

      bars.forEach((bar, i) => {
        const threshold = (i + 1) / bars.length;
        if (level >= threshold) {
          bar.classList.add('active');
          bar.classList.toggle('warn', threshold > 0.7);
          bar.classList.toggle('clip', threshold > 0.9);
        } else {
          bar.classList.remove('active', 'warn', 'clip');
        }
      });
    },
    updateDisplay({ note, freq, cents }) {
      elements.noteLetter.textContent = note.name;
      elements.noteOctave.textContent = note.octave;
      elements.noteFreq.textContent = `${freq.toFixed(1)} Hz`;

      const absCents = Math.abs(cents);
      const isInTune = absCents < TUNER_LIMITS.CENTS_IN_TUNE;
      const isFlat = cents < -TUNER_LIMITS.CENTS_IN_TUNE;

      if (isInTune) {
        elements.noteStatus.textContent = 'OK in tune';
        elements.noteStatus.className = 'note-status in-tune';
        elements.centDisplay.textContent = '0 cents';
        elements.centDisplay.className = 'cent-display in-tune';
        elements.needle.className = 'needle in-tune';
        elements.body.className = 'in-tune';
      } else if (isFlat) {
        elements.noteStatus.textContent = 'DOWN flat';
        elements.noteStatus.className = 'note-status flat';
        elements.centDisplay.textContent = `${cents.toFixed(1)} cents`;
        elements.centDisplay.className = 'cent-display flat';
        elements.needle.className = 'needle flat';
        elements.body.className = 'flat';
      } else {
        elements.noteStatus.textContent = 'UP sharp';
        elements.noteStatus.className = 'note-status sharp';
        elements.centDisplay.textContent = `+${cents.toFixed(1)} cents`;
        elements.centDisplay.className = 'cent-display sharp';
        elements.needle.className = 'needle sharp';
        elements.body.className = 'sharp';
      }

      const clamped = Math.max(-TUNER_LIMITS.CENTS_CLAMP, Math.min(TUNER_LIMITS.CENTS_CLAMP, cents));
      const deg = (clamped / TUNER_LIMITS.CENTS_CLAMP) * TUNER_LIMITS.DISPLAY_DEG_MAX;
      elements.needle.style.transform = `translateX(-50%) rotate(${deg}deg)`;
    },
    showPluckHint() {
      elements.noteStatus.textContent = 'pluck a string...';
      elements.noteStatus.className = 'note-status';
    },
    resetDisplay() {
      elements.noteLetter.textContent = '-';
      elements.noteOctave.textContent = '';
      elements.noteFreq.textContent = '';
      elements.noteStatus.textContent = 'tap to tune';
      elements.noteStatus.className = 'note-status';
      elements.centDisplay.textContent = '- cents';
      elements.centDisplay.className = 'cent-display';
      elements.needle.className = 'needle';
      elements.needle.style.transform = 'translateX(-50%) rotate(0deg)';
      elements.body.className = '';
      this.updateSignal(0);
    }
  };
}

function renderStringButtons(container, strings, onSelect) {
  container.innerHTML = '';

  strings.forEach((stringDef, index) => {
    const btn = document.createElement('button');
    btn.className = `string-btn${index === 0 ? ' active' : ''}`;
    btn.innerHTML = [
      `<span class="s-name">${stringDef.name}</span>`,
      `<span class="s-num">${stringDef.num}</span>`,
      `<span class="s-freq">${stringDef.baseFreq.toFixed(0)}Hz</span>`
    ].join('');

    btn.addEventListener('click', () => {
      document.querySelectorAll('.string-btn').forEach(item => item.classList.remove('active'));
      btn.classList.add('active');
      onSelect(index);
    });

    container.appendChild(btn);
  });
}
