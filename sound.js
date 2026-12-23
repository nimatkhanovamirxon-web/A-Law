// Lesson sound, made in the browser: a very quiet pad with soft plucks, and short effects. No audio files.
class LessonSound {
  constructor(ctx, key = 0) {
    this.c = ctx; this.key = key; this.next = 0; this.n = 0;
    const m = this.master = ctx.createGain(); m.connect(ctx.destination);
    this.music = ctx.createGain(); this.music.gain.value = 0; this.fxg = ctx.createGain(); this.fxg.gain.value = 1;
    const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate); // small hall
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const rv = ctx.createConvolver(); rv.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .5; rv.connect(wet); wet.connect(m); this.rv = rv;
    this.music.connect(m); this.music.connect(rv); this.fxg.connect(m);
    const nb = this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  hz(semi) { return 146.83 * Math.pow(2, (semi + this.key) / 12); }
  tone(f, t, a, d, v, type, out, end) { const o = this.c.createOscillator(), g = this.c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (end) o.frequency.exponentialRampToValueAtTime(end, t + a + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05); }
  hiss(t, d, v, f0, f1, q = 1) { const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.noise; s.loop = true; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .4); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(this.fxg); s.start(t); s.stop(t + d + .05); }
  bar(t) { // eight seconds of music: one slow chord and a few plucks
    const ch = [[0, 7, 12, 15], [-4, 3, 8, 12], [-7, 0, 5, 12], [-2, 5, 10, 14]][this.n++ % 4], sc = [12, 15, 17, 19, 22, 24];
    ch.forEach((s, i) => { const f = this.hz(s); this.tone(f, t + i * .25, 3.2, 6.8, .05, "triangle", this.music); this.tone(f * 1.004, t + i * .25, 3.6, 6.4, .035, "sine", this.music); });
    for (let i = 0; i < 4; i++) if (Math.random() < .7) this.tone(this.hz(sc[Math.floor(Math.random() * 6)]), t + 1 + i * 1.75 + Math.random() * .3, .012, 1.9, .05, "sine", this.music);
  }
  play() { if (this.iv) return; const go = () => { while (this.next < this.c.currentTime + 4) { if (this.next < this.c.currentTime) this.next = this.c.currentTime + .05; this.bar(this.next); this.next += 8; } }; go(); this.iv = setInterval(go, 1000); }
  level(v, s = 1.2) { const g = this.music.gain, t = this.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); }
  stop() { clearInterval(this.iv); this.iv = 0; this.level(0, .8); }
  fx(k, t = this.c.currentTime + .01) {
    const o = this.fxg, T = (f, a0, a, d, v, ty, end) => this.tone(f, a0, a, d, v, ty, o, end);
    if (k === "swish") this.hiss(t, .45, .05, 500, 2600);
    if (k === "pop") T(520, t, .008, .1, .05, "sine", 860);
    if (k === "knock") for (const d of [0, .24]) { T(190, t + d, .003, .2, .2, "sine", 62); this.hiss(t + d, .05, .1, 1900, 700, .7); }
    if (k === "hoot") { T(392, t, .05, .16, .05, "sine", 350); T(370, t + .27, .05, .42, .055, "sine", 311); }
    if (k === "tick") T(1250, t, .002, .04, .018, "square");
    if (k === "right") { T(784, t, .01, .5, .055, "sine"); T(1175, t + .13, .01, .8, .055, "sine"); }
    if (k === "wrong") { T(262, t, .02, .3, .06, "triangle"); T(208, t + .2, .02, .5, .06, "triangle"); }
    if (k === "done") [523, 659, 784, 1047].forEach((f, i) => T(f, t + i * .13, .01, .9, .05, "sine"));
  }
}
