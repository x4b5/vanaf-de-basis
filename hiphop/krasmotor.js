/* Draait in de audiothread. De plaat heeft een plek en een snelheid; de hand trekt hem naar een doel, zonder hand trekt de motor hem naar snelheid 1. */
registerProcessor('kras', class extends AudioWorkletProcessor {
  constructor() { super(); this.u = new Float32Array(1); this.p = 0; this.v = 0; this.doel = 0; this.hand = false; this.aan = false; this.dicht = false; this.g = 0; this.n = 0; this.port.onmessage = ({ data }) => { if ('hand' in data && data.hand && !this.hand) this.doel = this.p; Object.assign(this, data); if ('erbij' in data) this.doel += data.erbij; }; }
  process(_, [[o]]) {
    const u = this.u, L = u.length; for (let i = 0; i < o.length; i++) {
      const w = this.hand ? Math.max(-9, Math.min(9, (this.doel - this.p) / 520)) : this.aan ? 1 : 0; this.v += (w - this.v) * (this.hand ? 0.012 : 0.0006); this.p += this.v;
      const x = ((this.p % L) + L) % L, j = x | 0, s = u[j] + (u[(j + 1) % L] - u[j]) * (x - j), g = this.dicht || !this.aan ? 0 : Math.min(1, Math.abs(this.v) * 3); this.g += (g - this.g) * 0.02; o[i] = s * this.g * 0.9;
    }
    if (++this.n % 6 === 0) this.port.postMessage([this.p, this.v, this.dicht]); return true;
  }
});
