/* Little beeps made on the spot, so there are no sound files to load. */
const Sound = (() => {
  let ctx, muted = false;
  try { muted = localStorage.getItem('wrong-tool-shop-muted') === '1'; } catch {}
  const tone = (f, at, len, { type = 'triangle', vol = .16, to = f } = {}) => {
    if (muted || !ctx) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  };
  return {
    wake() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch {} },
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('wrong-tool-shop-muted', muted ? '1' : '0'); } catch {} },
    door() { tone(880, 0, .18, { vol: .07 }); tone(660, .09, .25, { vol: .07 }); },
    sale() { tone(1320, 0, .12, { type: 'square', vol: .05 }); tone(1760, .07, .32, { type: 'square', vol: .05 }); },
    oops() { tone(300, 0, .22, { type: 'sawtooth', vol: .1, to: 210 }); tone(210, .2, .45, { type: 'sawtooth', vol: .1, to: 110 }); },
    tick() { tone(1000, 0, .05, { type: 'square', vol: .04 }); },
    swap() { tone(240, 0, .14, { vol: .14, to: 480 }); },
    pick() { tone(520, 0, .06, { vol: .08 }); },
    restock() { tone(180, 0, .1, { vol: .1 }); },
    shut() { [440, 370, 311, 220].forEach((f, i) => tone(f, i * .19, .3, { vol: .15 })); },
  };
})();
