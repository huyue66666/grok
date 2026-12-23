/** Tiny bell tones. Stays silent until the listener turns it on. */
export class Chimes {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer = 0;
  private cursor = 0;
  private lastTap = 0;

  toggle(): boolean {
    if (this.ctx) {
      this.stop();
      return false;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return false;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.07;
    master.connect(ctx.destination);
    this.ctx = ctx;
    this.master = master;
    void ctx.resume();
    this.playMotif();
    this.timer = window.setInterval(() => this.playMotif(), 11000);
    return true;
  }

  tap() {
    if (!this.ctx) return;
    const now = performance.now();
    if (now - this.lastTap < 90) return;
    this.lastTap = now;
    const scale = [523.25, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
    this.bell(scale[this.cursor % scale.length], this.ctx.currentTime);
    this.cursor += 1;
  }

  flourish() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [659.25, 880, 1046.5, 1318.5, 1568].forEach((f, i) => this.bell(f, t + i * 0.09));
  }

  stop() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = 0;
    const ctx = this.ctx;
    this.ctx = null;
    this.master = null;
    if (ctx) void ctx.close();
  }

  private playMotif() {
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 880, 1174.7];
    const t = this.ctx.currentTime + 0.05;
    notes.forEach((f, i) => this.bell(f, t + i * 0.32));
  }

  private bell(freq: number, time: number) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.85, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.5);
    gain.connect(master);
    for (const [mult, type] of [
      [1, "sine"],
      [2.01, "triangle"],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * mult, time);
      osc.connect(gain);
      osc.start(time);
      osc.stop(time + 1.55);
    }
  }
}
