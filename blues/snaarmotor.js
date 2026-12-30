/* Draait in de audiothread. Eén draad aan een muur: een ruisje dat rondloopt in een lus. Waar de fles ligt, bepaalt de lengte van de lus. */
registerProcessor('snaar', class extends AudioWorkletProcessor {
  constructor() { super(); this.N = 4096; this.u = new Float32Array(this.N); this.w = 0; this.f = 110; this.doel = 110; this.v = 0; this.ex = 0; this.L = 1; this.y = 0; this.r = 0; this.snel = 0; this.los = false; this.port.onmessage = ({ data: d }) => { if (d.f) this.doel = d.f; if (d.nu) this.f = this.doel; if (d.los !== undefined) this.los = d.los; if (d.tik) { this.ex = this.L = Math.round(sampleRate / this.f); this.v = d.tik; } }; }
  process(_, [[o]]) {
    const { u, N } = this; for (let i = 0; i < o.length; i++) {
      const oud = this.f; this.f += (this.doel - this.f) * .0016; this.snel += (Math.abs(this.f - oud) / this.f * 9000 - this.snel) * .002;
      const s = .24, D = sampleRate / this.f - s, p = this.w - D, j = Math.floor(p), q = p - j, a = u[(j + N) & (N - 1)] * (1 - q) + u[(j + 1 + N) & (N - 1)] * q, g = 10 ** (-3 / ((this.los ? .25 : 4.5) * this.f)); let z = ((1 - s) * a + s * this.r) * g; this.r = a;
      const ruis = Math.random() * 2 - 1; this.y += (ruis - this.y) * .55; if (this.ex > 0) { this.ex--; z += this.y * this.v; } z += (ruis - this.y) * Math.min(.02, this.snel * .004) * Math.min(1, Math.abs(a) * 12); u[this.w & (N - 1)] = z; this.w = (this.w + 1) % (N * 1024); o[i] = Math.tanh(z * 1.1) * .8;
    } return true;
  }
});
