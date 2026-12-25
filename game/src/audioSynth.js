// Original synthesized audio: surf wash, survey chimes, the Meridian bell.
// No audio files; everything is WebAudio oscillators and filtered noise.

export class ReefAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
  }

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.surf();
  }

  surf() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 520;
    const gain = ctx.createGain(); gain.gain.value = 0.16;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.07;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(); lfo.start();
  }

  tone(freq, at, dur, gainValue, type = 'sine') {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + at);
    gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.05);
  }

  survey() { [659.25, 987.77, 1318.5].forEach((f, i) => this.tone(f, i * 0.09, 0.7, 0.12, 'triangle')); }
  shell() { this.tone(1567.98, 0, 0.35, 0.08, 'sine'); this.tone(2093, 0.07, 0.4, 0.06, 'sine'); }
  taskDone() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, i * 0.12, 0.9, 0.11, 'triangle')); }
  bell() {
    for (const [f, g] of [[392, 0.22], [587.33, 0.12], [783.99, 0.08], [1174.66, 0.05]]) {
      this.tone(f, 0, 3.4, g, 'sine');
    }
    this.tone(392, 1.1, 3, 0.14, 'sine');
  }
}
