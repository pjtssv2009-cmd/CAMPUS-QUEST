// Procedural Web Audio API synthesizer — zero external audio files required

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambientTimer = null;
    this.ambientActive = false;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (!this.enabled) {
      this.stopAmbient();
    } else if (this.ambientActive) {
      this.startAmbient();
    }
  }

  playTone(freq = 440, duration = 0.12, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(580, 0.06, 'triangle', 0.05);
  }

  playStep() {
    this.playTone(210 + Math.random() * 35, 0.05, 'sine', 0.025);
  }

  playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.09, 0.16);
  }

  playIncorrect() {
    this.playTone(310, 0.14, 'sine', 0.07, 0);
    this.playTone(235, 0.22, 'triangle', 0.07, 0.1);
  }

  playCoin() {
    this.playTone(987.77, 0.09, 'sine', 0.06, 0);
    this.playTone(1318.51, 0.18, 'sine', 0.06, 0.07);
  }

  playXp() {
    this.playTone(440, 0.1, 'triangle', 0.05, 0);
    this.playTone(554.37, 0.12, 'triangle', 0.05, 0.06);
    this.playTone(659.25, 0.16, 'sine', 0.06, 0.12);
  }

  playSkillUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.07, idx * 0.07);
    });
  }

  playAchievement() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'sine', 0.08, idx * 0.09);
    });
  }

  playEcho() {
    this.playTone(740, 0.25, 'sine', 0.05, 0);
    this.playTone(587.33, 0.35, 'sine', 0.04, 0.11);
  }

  playMemoryNote(index) {
    const scale = [392.0, 493.88, 587.33, 739.99];
    this.playTone(scale[index % scale.length], 0.22, 'triangle', 0.09);
  }

  startAmbient() {
    this.ambientActive = true;
    if (!this.enabled || this.ambientTimer) return;

    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const triggerChime = () => {
      if (!this.enabled || !this.ambientActive) return;
      const note = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      this.playTone(note, 1.4, 'sine', 0.018);
    };

    this.ambientTimer = window.setInterval(triggerChime, 3400);
  }

  stopAmbient() {
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
