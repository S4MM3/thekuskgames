// IQ-testet – träning i samma typ av uppgifter som i Mensas test, men allt genereras slumpmässigt:
// 1) Matriser (3×3 där sista rutan saknas), 2) talserier, 3) logiska slutsatser.
// Det här är träning, inte ett riktigt IQ-mått.

// ---------- Matriser ----------
const MX_SHAPES = ['cirkel', 'kvadrat', 'triangel', 'romb', 'sexhörning'];
const MX_COLS = ['#ecdfcb', '#e3242b', '#3d8bff'];
// attribut: s = form (0–4), n = antal (1–3), f = fyllning (0 tom, 1 randig, 2 fylld), c = färg (0–2), r = rotation (0, 45, 90 grader)
function mxPuzzle(level) {
  const attrs = ['s', 'n', 'f', 'c', 'r'];
  const vals = { s: [0, 1, 2, 3, 4], n: [1, 2, 3], f: [0, 1, 2], c: [0, 1, 2], r: [0, 1, 2] };
  const nRules = level === 1 ? 2 : 3;
  const ruled = shuffle(attrs.slice()).slice(0, nRules);
  const rule = {}, grid = [[{}, {}, {}], [{}, {}, {}], [{}, {}, {}]];
  for (const a of attrs) {
    const pool = shuffle(vals[a].slice());
    let kind = 'const';
    if (ruled.includes(a)) kind = a === 'n' && Math.random() < 0.6 ? 'prog' : (Math.random() < 0.5 ? 'dist' : 'row');
    if (a === 'r' && ruled.includes(a) && kind === 'row') kind = 'dist';
    rule[a] = kind;
    const three = pool.slice(0, 3), dir = Math.random() < 0.5 ? 1 : 2;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      let v;
      if (kind === 'const') v = pool[0];
      else if (kind === 'row') v = three[r];
      else if (kind === 'prog') v = dir === 1 ? 1 + c : 3 - c; // antal ökar eller minskar över raden
      else v = three[(c + r * dir) % 3]; // varje rad innehåller de tre värdena i roterad ordning
      grid[r][c][a] = v;
    }
  }
  const ans = { ...grid[2][2] };
  // svarsalternativ: ändra ett attribut i taget
  const key = o => attrs.map(a => o[a]).join(',');
  const opts = [ans], seen = new Set([key(ans)]);
  for (let guard = 0; opts.length < 6 && guard < 200; guard++) {
    const a = guard < 40 ? ruled[ri(ruled.length)] : attrs[ri(attrs.length)];
    const o = { ...ans }; const choices = vals[a].filter(v => v !== ans[a]);
    o[a] = choices[ri(choices.length)];
    if (guard > 80) { const b = attrs[ri(attrs.length)], ch2 = vals[b].filter(v => v !== o[b]); o[b] = ch2[ri(ch2.length)]; }
    if (!seen.has(key(o))) { seen.add(key(o)); opts.push(o); }
  }
  return { grid, ans, opts: shuffle(opts), rule };
}
let mxId = 0;
function mxCell(o, blank = false) {
  if (blank) return `<svg viewBox="0 0 100 100" class="mxc"><rect x="2" y="2" width="96" height="96" rx="8" fill="none" stroke="#e3242b" stroke-width="3" stroke-dasharray="8 6"/><text x="50" y="64" text-anchor="middle" font-size="44" font-weight="800" fill="#e3242b" font-family="Manrope,sans-serif">?</text></svg>`;
  const id = 'mxp' + (++mxId), col = MX_COLS[o.c];
  const fill = o.f === 0 ? 'none' : o.f === 1 ? `url(#${id})` : col;
  const size = o.n === 1 ? 30 : o.n === 2 ? 22 : 17;
  const pos = o.n === 1 ? [[50, 50]] : o.n === 2 ? [[30, 50], [70, 50]] : [[50, 28], [27, 70], [73, 70]];
  const rot = [0, 45, 90][o.r];
  const shp = (x, y) => {
    const t = `transform="rotate(${rot} ${x} ${y})"`, st = `fill="${fill}" stroke="${col}" stroke-width="4"`;
    if (o.s === 0) return `<ellipse cx="${x}" cy="${y}" rx="${size}" ry="${size * 0.62}" ${st} ${t}/>`; // oval så att rotation syns
    if (o.s === 1) return `<rect x="${x - size}" y="${y - size * 0.7}" width="${size * 2}" height="${size * 1.4}" ${st} ${t}/>`;
    if (o.s === 2) return `<polygon points="${x},${y - size} ${x + size},${y + size * 0.8} ${x - size},${y + size * 0.8}" ${st} ${t}/>`;
    if (o.s === 3) return `<polygon points="${x},${y - size} ${x + size * 0.65},${y} ${x},${y + size} ${x - size * 0.65},${y}" ${st} ${t}/>`;
    const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; p.push(`${(x + size * Math.cos(a)).toFixed(1)},${(y + size * 0.8 * Math.sin(a)).toFixed(1)}`); }
    return `<polygon points="${p.join(' ')}" ${st} ${t}/>`;
  };
  return `<svg viewBox="0 0 100 100" class="mxc"><defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.5" height="8" fill="${col}"/></pattern></defs>${pos.map(([x, y]) => shp(x, y)).join('')}</svg>`;
}

// ---------- Talserier ----------
function seriesPuzzle(level) {
  const T = [
    () => { const d = (2 + ri(11)) * (Math.random() < 0.25 ? -1 : 1), a = ri(20) + (d < 0 ? -d * 7 : 0); return [Array.from({ length: 7 }, (_, i) => a + d * i), `Lägg till ${d} varje gång`]; },
    () => { const a = 1 + ri(4), r = 2 + ri(2); return [Array.from({ length: 7 }, (_, i) => a * r ** i), `Gånger ${r} varje gång`]; },
    () => { const a = 1 + ri(10), d = 1 + ri(3), k = 1 + ri(3); const s = [a]; for (let i = 1; i < 7; i++) s.push(s[i - 1] + d + k * (i - 1)); return [s, 'Skillnaden ökar med ' + k + ' varje steg']; },
    () => { const a = ri(6), b = 1 + ri(6); const s = [a, b]; for (let i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]); return [s, 'Varje tal är summan av de två före']; },
    () => { const o = ri(4), c = ri(5); return [Array.from({ length: 7 }, (_, i) => (i + 1 + o) ** 2 + c), 'Kvadrattal' + (c ? ` plus ${c}` : '')]; },
    () => { const a = 1 + ri(5), m = 2, k = 1 + ri(5); const s = [a]; for (let i = 1; i < 7; i++) s.push(i % 2 ? s[i - 1] * m : s[i - 1] + k); return [s, `Omväxlande gånger ${m} och plus ${k}`]; },
    () => { const a = 1 + ri(10), b = 20 + ri(30), d1 = 2 + ri(5), d2 = -(1 + ri(4)); const s = []; for (let i = 0; i < 7; i++) s.push(i % 2 ? b + d2 * Math.floor(i / 2) : a + d1 * (i / 2)); return [s, 'Två serier som går om varandra']; },
    () => { const a = 50 + ri(50), p = 3 + ri(5), m = 1 + ri(3); const s = [a]; for (let i = 1; i < 7; i++) s.push(i % 2 ? s[i - 1] + p : s[i - 1] - m); return [s, `Omväxlande plus ${p} och minus ${m}`]; }
  ];
  const pick = level === 1 ? [0, 1, 2, 4, 7] : [2, 3, 4, 5, 6, 7];
  const [s, why] = T[pick[ri(pick.length)]]();
  return { shown: s.slice(0, 6), ans: s[6], why };
}

// ---------- Logiska slutsatser ----------
const SY_WORDS = ['blorpar', 'snirkar', 'tvimlor', 'fnaskar', 'grubblor', 'plimsar', 'krumpar', 'vippor', 'drollar', 'skvimpar', 'fjongor', 'murklar'];
const SY = [
  ['Alla A är B.', 'Alla B är C.', 'alla A är C', true],
  ['Alla A är B.', 'Några B är C.', 'några A är C', false],
  ['Inga A är B.', 'Alla C är A.', 'inga C är B', true],
  ['Några A är B.', 'Alla B är C.', 'några A är C', true],
  ['Alla A är B.', 'Inga C är B.', 'inga A är C', true],
  ['Alla A är B.', 'Alla C är B.', 'alla A är C', false],
  ['Några A är inte B.', 'Alla C är B.', 'några A är inte C', true],
  ['Inga A är B.', 'Inga B är C.', 'inga A är C', false],
  ['Alla A är B.', 'Några C är inte B.', 'några C är inte A', true],
  ['Några A är B.', 'Några B är C.', 'några A är C', false],
  ['Inga A är B.', 'Några C är B.', 'några C är inte A', true],
  ['Alla A är B.', 'Inga A är C.', 'inga B är C', false]
];
function syllPuzzle() {
  const [p1, p2, c, valid] = SY[ri(SY.length)];
  const [A, B, C] = shuffle(SY_WORDS.slice()).slice(0, 3);
  const sub = t => t.replace(/\bA\b/g, A).replace(/\bB\b/g, B).replace(/\bC\b/g, C);
  const prem = shuffle([sub(p1), sub(p2)]);
  return { prem, concl: sub(c), valid };
}

GAMES.iqtest = {
  title: 'IQ-testet', skill: 'Logik',
  desc: 'Matriser, talserier och logiska slutsatser av samma typ som i Mensas test. Allt genereras slumpmässigt, så det går inte att lära sig svaren, bara tänkandet. Det här är träning och inget riktigt IQ-mått.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Sex uppgifter per runda: tre matriser, två talserier och en logisk slutsats. Matriserna blir svårare efter första rundan.',
  preview: () => { const m = mxPuzzle(1); return `<div class="mxp">${m.grid.flat().map((o, i) => i === 8 ? mxCell(null, true) : mxCell(o)).join('')}</div>`; },

  async round(ctx) {
    const level = ctx.round === 1 && !ctx.overtime ? 1 : 2;
    const tasks = shuffle(['mx', 'mx', 'mx', 'ser', 'ser', 'syl']);
    let score = 0;
    const review = [];
    for (let i = 0; i < 6; i++) {
      const head = `<p class="target">Uppgift ${i + 1} av 6</p>`;
      let ok = false;
      if (tasks[i] === 'mx') {
        const m = mxPuzzle(level);
        dbg('__ans', { t: 'mx', k: m.opts.indexOf(m.ans) });
        ctx.stage.innerHTML = `<div class="iqw">${head}<div class="mxg">${m.grid.flat().map((o, k) => k === 8 ? mxCell(null, true) : mxCell(o)).join('')}</div>
          <p class="target">Vilken ruta ska stå på frågetecknets plats?</p><div class="mxo">${m.opts.map((o, k) => `<button class="mxb" data-k="${k}" aria-label="Alternativ ${k + 1}">${mxCell(o)}</button>`).join('')}</div></div>`;
        let ch = -1; const stop = { done: false };
        ctx.stage.querySelectorAll('.mxb').forEach(b => b.addEventListener('click', () => { if (!stop.done) { ch = +b.dataset.k; stop.done = true; } }));
        await ctx.timer(level === 1 ? 50 : 60, 'Matris', stop); stop.done = true;
        ok = ch >= 0 && m.opts[ch] === m.ans;
        ctx.stage.querySelectorAll('.mxb').forEach(b => { const k = +b.dataset.k; b.disabled = true; b.classList.add(m.opts[k] === m.ans ? 'ok' : k === ch ? 'bad' : 'dim'); });
        const names = { s: 'form', n: 'antal', f: 'fyllning', c: 'färg', r: 'vridning' }, kinds = { row: 'samma i raden, ändras mellan rader', dist: 'varje rad har de tre varianterna', prog: 'ökar eller minskar över raden' };
        review.push(`Matris: ${Object.entries(m.rule).filter(([, k]) => k !== 'const').map(([a, k]) => `${names[a]} – ${kinds[k]}`).join('; ')}`);
      } else if (tasks[i] === 'ser') {
        const s = seriesPuzzle(level);
        dbg('__ans', { t: 'ser', v: s.ans });
        ctx.stage.innerHTML = `<div class="iqw">${head}<div class="sers">${s.shown.map(v => `<span>${v}</span>`).join('')}<span class="q">?</span></div>
          <div class="ansrow"><input class="num" inputmode="numeric" maxlength="6" placeholder="Nästa tal" aria-label="Nästa tal"><button class="btn">Svara</button></div></div>`;
        const v = await ctx.answer($('.num', ctx.stage), $('.ansrow .btn', ctx.stage), 45, 'Vilket tal kommer sedan?');
        ok = v !== '' && +v.replace('−', '-') === s.ans;
        $('.sers .q', ctx.stage).textContent = s.ans;
        review.push(`Talserie: ${s.shown.join(', ')} → ${s.ans} (${s.why})`);
      } else {
        const y = syllPuzzle();
        dbg('__ans', { t: 'syl', v: y.valid });
        ctx.stage.innerHTML = `<div class="iqw">${head}<div class="syl"><p>${y.prem[0]}</p><p>${y.prem[1]}</p></div>
          <p class="target">Följer det <b>med säkerhet</b> att ${y.concl}?</p><div class="actions"><button class="btn" data-y="1">Ja</button><button class="btn" data-y="0">Nej</button></div></div>`;
        let ch = -1; const stop = { done: false };
        ctx.stage.querySelectorAll('[data-y]').forEach(b => b.addEventListener('click', () => { if (!stop.done) { ch = +b.dataset.y; stop.done = true; } }));
        await ctx.timer(35, 'Logisk slutsats', stop); stop.done = true;
        ok = ch === (y.valid ? 1 : 0);
        ctx.stage.querySelectorAll('[data-y]').forEach(b => { b.disabled = true; });
        review.push(`Slutsats: ”${y.concl}” ${y.valid ? 'följer' : 'följer inte'} av premisserna`);
      }
      if (ok) score++;
      ctx.status(ok ? 'Rätt!' : 'Fel');
      review[review.length - 1] = `<span class="${ok ? 'win' : 'lose'}">${ok ? '✓' : '✗'}</span> ` + review[review.length - 1];
      await ctx.wait(1600);
    }
    ctx.clear();
    return { score, max: 6, reveal: next => ctx.summary(`<div class="big">${score}/6</div><p class="seq iqrev">${review.join('<br>')}</p>`, next) };
  }
};
