// Synthesized Web Audio API sound effects for Gondola Periscope
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, endFreq, duration, type = "sine", volume = 0.12) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    this.playTone(210, 460, 0.14, "triangle", 0.11);
  }

  land() {
    this.playTone(120, 62, 0.08, "sine", 0.09);
  }

  rotatePrism() {
    this.playTone(520, 740, 0.11, "triangle", 0.1);
    setTimeout(() => this.playTone(780, 1040, 0.14, "sine", 0.07), 35);
  }

  prismLock() {
    this.playTone(523.25, 523.25, 0.25, "sine", 0.11);
    setTimeout(() => this.playTone(659.25, 659.25, 0.28, "sine", 0.1), 70);
    setTimeout(() => this.playTone(783.99, 783.99, 0.36, "triangle", 0.11), 140);
  }

  periscope() {
    this.playTone(300, 620, 0.18, "sine", 0.08);
  }

  shard() {
    this.playTone(880, 1320, 0.12, "sine", 0.09);
    setTimeout(() => this.playTone(1320, 1760, 0.16, "triangle", 0.06), 45);
  }

  hurt() {
    this.playTone(220, 85, 0.28, "sawtooth", 0.1);
  }

  gateOpen() {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n, 0.35, "triangle", 0.09), i * 75);
    });
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.01, 0.45, "triangle", 0.11), i * 95);
    });
  }

  defeat() {
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 0.96, 0.34, "sawtooth", 0.08), i * 110);
    });
  }
}

window.sound = new SoundEngine();
