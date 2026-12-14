// Färglänk (inspirerat av Color Link). Dra linjer som förbinder punkterna med samma färg.
// Linjer får inte korsa varandra. Pusslet byggs från en dold lösning, så det går alltid att lösa.

const FL_COL = ['#e3242b', '#2f6fd6', '#2e9b57', '#f2c230', '#ef7d1a', '#ff5fa2', '#17a2b8', '#8e44ad', '#e9e2d6', '#7fc241', '#a0522d'];
function flGen(n) {
  const nb = i => { const x = i % n, y = Math.floor(i / n), o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return o; };
  const adj = (a, b) => nb(a).includes(b);
  for (let tries = 0; tries < 500; tries++) {
    const own = Array(n * n).fill(-1);
    let paths = [];
    for (const start of shuffle([...Array(n * n).keys()])) {
      if (own[start] !== -1) continue;
      const p = [start]; own[start] = paths.length;
      const maxLen = 3 + ri(n + 2);
      while (p.length < maxLen) {
        const free = nb(p[p.length - 1]).filter(c => own[c] === -1);
        if (!free.length) break;
        free.sort((a, b) => nb(a).filter(c => own[c] === -1).length - nb(b).filter(c => own[c] === -1).length || Math.random() - 0.5);
        const c = Math.random() < 0.75 ? free[0] : free[ri(free.length)];
        p.push(c); own[c] = paths.length;
      }
      paths.push(p);
    }
    // slå ihop korta bitar med en granne
    let changed = true;
    while (changed) {
      changed = false;
      paths = paths.filter(p => p.length);
      for (const p of paths) {
        if (p.length >= 3) continue;
        for (const q of paths) {
          if (q === p || !q.length) continue;
          const pa = p[0], pb = p[p.length - 1], qa = q[0], qb = q[q.length - 1];
          let m = null;
          if (adj(qb, pa)) m = [...q, ...p]; else if (adj(qb, pb)) m = [...q, ...p.slice().reverse()];
          else if (adj(qa, pb)) m = [...p, ...q]; else if (adj(qa, pa)) m = [...p.slice().reverse(), ...q];
          if (m) { q.splice(0, q.length, ...m); p.length = 0; changed = true; break; }
        }
        if (changed) break;
      }
    }
    paths = paths.filter(p => p.length);
    if (paths.some(p => p.length < 3)) continue;
    if (paths.length < n - 1 || paths.length > Math.min(n + 2, FL_COL.length)) continue;
    return { n, ends: paths.map(p => [p[0], p[p.length - 1]]), sol: paths };
  }
  return null;
}

GAMES.farglank = {
  title: 'Färglänk', skill: 'Logik',
  desc: 'Finalspel från säsong 3. Förbind alla par med samma färg genom att dra linjer i rutnätet. Linjerna får inte korsa varandra. Planera, för det som ser enkelt ut låser ofta en annan färg.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Ett pussel per runda (6×6, 7×7, 8×8), 2 minuter. Poäng = andel förbundna par × 5, avrundat nedåt. Alla par förbundna = 5.',
  preview: () => `<svg class="flp" viewBox="0 0 4 4">${[[0, 0, 3, 0, 0], [0, 1, 0, 3, 1], [1, 1, 3, 3, 2]].map(([a, b, c, d, k]) => `<circle cx="${a + .5}" cy="${b + .5}" r=".32" fill="${FL_COL[k]}"/><circle cx="${c + .5}" cy="${d + .5}" r=".32" fill="${FL_COL[k]}"/>`).join('')}<polyline points=".5,.5 1.5,.5 2.5,.5 3.5,.5" stroke="${FL_COL[0]}" stroke-width=".3" fill="none" stroke-linecap="round"/></svg>`,

  async round(ctx) {
    const n = ctx.overtime ? 7 : [6, 7, 8][(ctx.round || 1) - 1];
    let pz = null; while (!pz) pz = flGen(n);
    const K = pz.ends.length;
    dbg('__ans', pz);
    const endOf = new Map(); pz.ends.forEach(([a, b], k) => { endOf.set(a, k); endOf.set(b, k); });
    const lines = pz.ends.map(() => []); // spelarens linjer
    let active = -1, open = true;
    const owner = c => { for (let k = 0; k < K; k++) if (lines[k].includes(c)) return k; return -1; };
    const isAdj = (a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1;
    const done = k => { const l = lines[k], [a, b] = pz.ends[k]; return l.length >= 2 && ((l[0] === a && l[l.length - 1] === b) || (l[0] === b && l[l.length - 1] === a)); };
    ctx.stage.innerHTML = `<div class="flw"><svg class="flb" viewBox="0 0 ${n} ${n}"></svg><div class="gbar"><span class="flst"></span><span class="actions" style="margin:0"><button class="btn ghost clr">Rensa allt</button><button class="btn lock">Lås svar</button></span></div></div>`;
    const svg = $('.flb', ctx.stage), st = $('.flst', ctx.stage);
    const xy = c => [c % n + 0.5, Math.floor(c / n) + 0.5];
    const paint = () => {
      let h = '';
      for (let c = 0; c < n * n; c++) { const [x, y] = xy(c); h += `<rect x="${x - 0.48}" y="${y - 0.48}" width=".96" height=".96" rx=".08" fill="${owner(c) >= 0 ? FL_COL[owner(c)] + '33' : '#1d0d10'}"/>`; }
      lines.forEach((l, k) => { if (l.length > 1) h += `<polyline points="${l.map(c => xy(c).join(',')).join(' ')}" fill="none" stroke="${FL_COL[k]}" stroke-width=".34" stroke-linecap="round" stroke-linejoin="round"/>`; });
      pz.ends.forEach(([a, b], k) => [a, b].forEach(c => { const [x, y] = xy(c); h += `<circle cx="${x}" cy="${y}" r=".33" fill="${FL_COL[k]}" stroke="${done(k) ? '#fff' : 'none'}" stroke-width=".07"/>`; }));
      svg.innerHTML = h;
      st.textContent = `Förbundna: ${lines.filter((_, k) => done(k)).length} av ${K}`;
    };
    const cellAt = e => {
      const pt = svgPoint(svg, e);
      const x = Math.floor(pt.x), y = Math.floor(pt.y);
      return x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1;
    };
    const stop = { done: false };
    svg.addEventListener('pointerdown', e => {
      if (!open) return;
      const c = cellAt(e); if (c < 0) return;
      e.preventDefault();
      if (endOf.has(c)) { active = endOf.get(c); lines[active] = [c]; }
      else { const k = owner(c); if (k < 0) return; active = k; lines[k] = lines[k].slice(0, lines[k].indexOf(c) + 1); }
      try { svg.setPointerCapture(e.pointerId); } catch (er) {}
      paint();
    });
    svg.addEventListener('pointermove', e => {
      if (active < 0 || !open) return;
      const c = cellAt(e), l = lines[active];
      if (c < 0 || c === l[l.length - 1]) return;
      if (l.length > 1 && c === l[l.length - 2]) { l.pop(); paint(); return; }
      if (!isAdj(c, l[l.length - 1]) || done(active)) return;
      if (l.includes(c)) { lines[active] = l.slice(0, l.indexOf(c) + 1); paint(); return; }
      if (endOf.has(c) && endOf.get(c) !== active) return;
      if (endOf.has(c) && c === l[0]) return;
      const k = owner(c);
      if (k >= 0 && k !== active) lines[k] = lines[k].slice(0, lines[k].indexOf(c)); // klipp av en annan linje
      l.push(c);
      paint();
      if (lines.every((_, i) => done(i))) stop.done = true;
    });
    const end = () => { active = -1; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    $('.clr', ctx.stage).addEventListener('click', () => { if (open) { lines.forEach((_, k) => lines[k] = []); paint(); } });
    $('.lock', ctx.stage).addEventListener('click', () => { stop.done = true; });
    paint();
    await ctx.timer(120, 'Förbind alla färger', stop);
    open = false; active = -1;
    const ok = lines.filter((_, k) => done(k)).length;
    const score = Math.floor(ok / K * 5);
    return {
      score, max: 5,
      reveal: async next => {
        ctx.clear(); ctx.status(`${ok} av ${K} par förbundna`);
        let showSol = false;
        const mineCopy = lines.map(l => l.slice());
        const bar = $('.gbar', ctx.stage);
        bar.innerHTML = `<span><b>${score}</b> poäng · ${ok} av ${K} par</span><span class="actions" style="margin:0"><button class="btn ghost sol">Visa en lösning</button><button class="btn go">${esc(next)}</button></span>`;
        $('.sol', bar).addEventListener('click', () => {
          showSol = !showSol;
          if (showSol) pz.sol.forEach((p, k) => lines[k] = p.slice()); else mineCopy.forEach((l, k) => lines[k] = l.slice());
          $('.sol', bar).textContent = showSol ? 'Visa mina linjer' : 'Visa en lösning';
          paint();
        });
        await ctx.click($('.go', bar)); ctx.check();
      }
    };
  }
};
