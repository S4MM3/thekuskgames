// Formvridaren – vilken av figurerna är samma form, bara vriden? (Spegelvända räknas inte.)

const norm = cells => {
  const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
const key = cells => norm(cells).map(c => c.join(',')).join(';');
const rot90 = cells => cells.map(([x, y]) => [-y, x]);
const mirror = cells => cells.map(([x, y]) => [-x, y]);
const rots = cells => { const out = [cells]; for (let i = 0; i < 3; i++) out.push(rot90(out[out.length - 1])); return out.map(norm); };
const sameShape = (a, b) => rots(a).some(r => key(r) === key(b));
const DIR4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function growShape(n) {
  const cells = [[0, 0]];
  while (cells.length < n) {
    const [x, y] = cells[ri(cells.length)], [dx, dy] = DIR4[ri(4)];
    if (!cells.some(c => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]);
  }
  return norm(cells);
}
function connected(cells) {
  const seen = new Set([cells[0].join()]), q = [cells[0]];
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of DIR4) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && cells.some(c => c.join() === k)) { seen.add(k); q.push([x + dx, y + dy]); } } }
  return seen.size === cells.length;
}
function rotTask(n) {
  for (;;) {
    const s = growShape(n);
    if (sameShape(s, mirror(s))) continue; // måste vara spegelkänslig
    const R = rots(s), M = rots(mirror(s));
    const right = R[1 + ri(3)];
    const opts = [{ c: right, ok: true }, { c: M[ri(4)] }, { c: M[ri(4)] }];
    // en figur med en flyttad ruta
    for (let t = 0; t < 50; t++) {
      const c = s.map(x => x.slice()); c.splice(ri(c.length), 1);
      const [x, y] = c[ri(c.length)], [dx, dy] = DIR4[ri(4)];
      if (c.some(q => q[0] === x + dx && q[1] === y + dy)) continue;
      c.push([x + dx, y + dy]);
      if (!connected(c) || sameShape(c, s) || sameShape(c, mirror(s))) continue;
      opts.push({ c: rots(c)[ri(4)] }); break;
    }
    if (opts.length < 4 || key(opts[1].c) === key(opts[2].c)) continue;
    return { s, opts: shuffle(opts) };
  }
}
function shapeSVG(cells, col = '#ecdfcb') {
  const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1, m = Math.max(w, h);
  return `<svg viewBox="-0.6 -0.6 ${m + 1.2} ${m + 1.2}"><g transform="translate(${(m - w) / 2},${(m - h) / 2})">${cells.map(([x, y]) => `<rect x="${x + 0.04}" y="${y + 0.04}" width=".92" height=".92" rx=".12" fill="${col}"/>`).join('')}</g></svg>`;
}

GAMES.rotation = {
  title: 'Formvridaren', skill: 'Logik',
  desc: 'Vilken figur är samma form som originalet, bara vriden? Spegelvända kopior räknas inte. Tränar rumsuppfattning, precis som pusselbitarna i exilen.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Fem figurer per runda, 10 s per figur. Figurerna blir större för varje runda.',
  preview: () => `<div class="rtp">${shapeSVG([[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], '#ecdfcb')}<span>↻</span>${shapeSVG([[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]].map(([x, y]) => [2 - x, y]), '#e3242b')}</div>`,

  async round(ctx) {
    let score = 0;
    const n = ctx.overtime ? 7 : [5, 6, 7][(ctx.round || 1) - 1];
    for (let i = 0; i < 5; i++) {
      const t = rotTask(n);
      dbg('__ans', t.opts.findIndex(o => o.ok));
      ctx.stage.innerHTML = `<div class="rtw"><p class="target">Figur ${i + 1} av 5 · vilken är samma form, vriden?</p><div class="rtorig">${shapeSVG(t.s)}</div>
        <div class="rtopts">${t.opts.map((o, k) => `<button class="rto" data-k="${k}" aria-label="Alternativ ${k + 1}">${shapeSVG(o.c, '#e3242b')}</button>`).join('')}</div></div>`;
      let chosen = -1;
      const stop = { done: false };
      ctx.stage.querySelectorAll('.rto').forEach(b => b.addEventListener('click', () => { if (!stop.done) { chosen = +b.dataset.k; stop.done = true; } }));
      await ctx.timer(10, 'Välj rätt figur', stop);
      stop.done = true;
      const ok = chosen >= 0 && t.opts[chosen].ok;
      if (ok) score++;
      ctx.status(ok ? 'Rätt!' : chosen < 0 ? 'Tiden tog slut' : 'Fel – den var spegelvänd eller ändrad');
      ctx.stage.querySelectorAll('.rto').forEach(b => { const o = t.opts[+b.dataset.k]; b.disabled = true; b.classList.add(o.ok ? 'ok' : (+b.dataset.k === chosen ? 'bad' : 'dim')); });
      await ctx.wait(1400);
    }
    ctx.clear();
    return { score, max: 5, reveal: next => ctx.summary(`<div class="big">${score}/5</div><p>rätta figurer.</p>`, next) };
  }
};
