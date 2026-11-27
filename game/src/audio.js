// Gobble Dash — sound. Every effect is synthesised with WebAudio
// oscillators, so the game ships no audio files and makes no request.
// The context is created on the first user gesture; until then the
// game is silent rather than blocked.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.context.destination);
    } catch (err) {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, slideTo, delay) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + (delay || 0);
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // Two-note gobble: the turkey's happy cluck.
  gobble() {
    this.tone(520, 0.09, 'square', 380, 0);
    this.tone(660, 0.09, 'square', 440, 0.1);
  }

  pickup() {
    this.tone(880, 0.08, 'sine', 1320, 0);
  }

  goldenPickup() {
    this.tone(880, 0.08, 'sine', 1320, 0);
    this.tone(1174, 0.1, 'sine', 1760, 0.08);
    this.tone(1568, 0.14, 'sine', 2093, 0.16);
  }

  jump() {
    this.tone(300, 0.16, 'sine', 620, 0);
  }

  hit() {
    this.tone(180, 0.25, 'sawtooth', 60, 0);
    this.tone(90, 0.3, 'square', 40, 0.02);
  }

  alarm() {
    this.tone(740, 0.12, 'square', 740, 0);
    this.tone(740, 0.12, 'square', 740, 0.16);
    this.tone(988, 0.18, 'square', 988, 0.32);
  }

  click() {
    this.tone(660, 0.05, 'sine', 660, 0);
  }

  win() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', n, i * 0.12));
  }

  lose() {
    const notes = [392, 330, 262, 196];
    notes.forEach((n, i) => this.tone(n, 0.3, 'sawtooth', n * 0.9, i * 0.16));
  }

  sizzle() {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime;
    const len = Math.floor(this.context.sampleRate * 0.4);
    const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.5;
    const src = this.context.createBufferSource();
    src.buffer = buffer;
    const gain = this.context.createGain();
    gain.gain.value = 0.5;
    src.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }
}
