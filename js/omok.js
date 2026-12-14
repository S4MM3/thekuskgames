// Fem i rad (Omok) mot Djävulen – först till fem i rad på 15×15. Bäst av tre partier.

const ON = 15;
const ODIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
const oin = (x, y) => x >= 0 && y >= 0 && x < ON && y < ON;
function oLine(b, x, y, col) {
  // längsta rad genom (x,y) och dess celler
  let best = [];
  for (const [dx, dy] of ODIRS) {
    const cells = [[x, y]];
    for (const s of [1, -1]) { let i = 1; while (oin(x + dx * i * s, y + dy * i * s) && b[y + dy * i * s][x + dx * i * s] === col) { cells.push([x + dx * i * s, y + dy * i * s]); i++; } }
    if (cells.length > best.length) best = cells;
  }
  return best;
}
// Fönsterbedömning: varje rad om 5 rutor som går genom (x,y) och saknar motståndarens stenar
// ger poäng efter hur många egna stenar den skulle innehålla. Fångar även luckor som X_XX.
const OW = [0, 2, 24, 300, 6000, 1e6];
function oCellScore(b, x, y, col) {
  let total = 0;
  for (const [dx, dy] of ODIRS) {
    for (let s = -4; s <= 0; s++) {
      let mine = 1, ok = true;
      for (let i = 0; i < 5; i++) {
        const X = x + dx * (s + i), Y = y + dy * (s + i);
        if (!oin(X, Y)) { ok = false; break; }
        if (X === x && Y === y) continue;
        const v = b[Y][X];
        if (v === col) mine++; else if (v !== 0) { ok = false; break; }
      }
      if (ok) total += OW[Math.min(5, mine)];
    }
  }
  return total;
}
function oCands(b) {
  const out = [];
  for (let y = 0; y < ON; y++) for (let x = 0; x < ON; x++) {
    if (b[y][x]) continue;
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (oin(x + dx, y + dy) && b[y + dy][x + dx]) { near = true; break; }
    if (near) out.push([x, y]);
  }
  return out;
}
// Djävulens drag. Bedömer varje ledig ruta nära stenarna: eget anfall + att blockera dig.
// Vinner alltid direkt om han kan och blockerar alltid en direkt vinst.
// Nivåerna skiljer sig i hur mycket han försvarar och hur ofta han slarvar.
function oAI(b, me, you, level) {
  const cfg = (typeof level === 'object' ? level : null) || {
    latt: { def: 0.45, noise: 0.6, rand: 0.15 },
    normal: { def: 0.85, noise: 0.3, rand: 0.04 },
    djavulsk: { def: 1.1, noise: 0.02, rand: 0 }
  }[level] || { def: 0.85, noise: 0.3, rand: 0.04 };
  const cands = oCands(b);
  if (!cands.length) {
    if (b.every(r => r.every(v => !v))) return [7, 7];
    for (let y = 0; y < ON; y++) for (let x = 0; x < ON; x++) if (!b[y][x]) return [x, y];
  }
  const sc = cands.map(([x, y]) => { const att = oCellScore(b, x, y, me), def = oCellScore(b, x, y, you); return { x, y, att, def, v: att + def * cfg.def }; });
  const win = sc.find(c => c.att >= 1e6); if (win) return [win.x, win.y];
  const block = sc.find(c => c.def >= 1e6); if (block) return [block.x, block.y];
  if (cfg.rand && Math.random() < cfg.rand) { const c = sc[ri(sc.length)]; return [c.x, c.y]; }
  sc.forEach(c => { c.v *= 1 + (Math.random() - 0.5) * cfg.noise * 2; });
  sc.sort((p, q) => q.v - p.v);
  return [sc[0].x, sc[0].y];
}
function omokBoard(b, last, win = []) {
  let h = '';
  for (let y = 0; y < ON; y++) for (let x = 0; x < ON; x++) {
    const v = b[y][x], w = win.some(c => c[0] === x && c[1] === y), l = last && last[0] === x && last[1] === y;
    h += `<button class="oc ${v === 1 ? 'bk' : v === 2 ? 'wh' : ''} ${w ? 'win' : ''} ${l ? 'last' : ''}" data-x="${x}" data-y="${y}" aria-label="Ruta ${x + 1},${y + 1}"></button>`;
  }
  return h;
}

GAMES.omok = {
  title: 'Fem i rad mot Djävulen', skill: 'Strategi', duel: true,
  desc: 'Klassiskt Omok på 15×15 mot en dator som både anfaller och blockerar. Först till fem i rad vinner. Bäst av tre partier.',
  rounds: 3, opponents: 1, eliminate: 1,
  rule: 'Bäst av tre partier. Du är svart. Ni turas om att börja. Svårighetsgraden styr hur skarp Djävulen är.',
  preview: () => { const b = Array.from({ length: 7 }, () => Array(7).fill(0)); [[2, 2], [3, 3], [4, 4], [3, 2]].forEach(([x, y]) => b[y][x] = 1); [[2, 3], [4, 3], [5, 5], [3, 4]].forEach(([x, y]) => b[y][x] = 2); return `<svg class="omp" viewBox="0 0 8 8">${[...Array(7).keys()].map(i => `<line x1="1" y1="${i + 1}" x2="7" y2="${i + 1}"/><line x1="${i + 1}" y1="1" x2="${i + 1}" y2="7"/>`).join('')}${b.flatMap((r, y) => r.map((v, x) => v ? `<circle cx="${x + 1}" cy="${y + 1}" r=".42" fill="${v === 1 ? '#111' : '#f4ece5'}"/>` : '')).join('')}</svg>`; },

  async round(ctx) {
    const b = Array.from({ length: ON }, () => Array(ON).fill(0));
    let turn = (ctx.round || 1) % 2 === 1 ? 1 : 2; // 1 = du (svart), 2 = Djävulen
    let last = null, winner = 0, win = [], moves = 0;
    ctx.clear();
    ctx.stage.innerHTML = `<div class="omw"><div class="omok"></div><div class="gbar"><span class="omst"></span></div></div>`;
    const board = $('.omok', ctx.stage), st = $('.omst', ctx.stage);
    const paint = () => { board.innerHTML = omokBoard(b, last, win); };
    let resolveMove = null;
    board.addEventListener('click', e => {
      const c = e.target.closest('.oc');
      if (!c || !resolveMove) return;
      const x = +c.dataset.x, y = +c.dataset.y;
      if (b[y][x]) return;
      const r = resolveMove; resolveMove = null; r([x, y]);
    });
    paint();
    while (!winner && moves < ON * ON) {
      let mv;
      if (turn === 1) {
        ctx.status('Din tur – du är svart'); st.textContent = 'Klicka på en korsning.';
        mv = await new Promise(res => { resolveMove = res; });
        ctx.check();
      } else {
        ctx.status('Djävulen tänker …'); st.textContent = '';
        await ctx.wait(350);
        mv = oAI(b, 2, 1, ctx.level);
      }
      const [x, y] = mv;
      b[y][x] = turn; last = mv; moves++;
      const line = oLine(b, x, y, turn);
      if (line.length >= 5) { winner = turn; win = line; }
      turn = 3 - turn;
      paint();
    }
    ev('om', { board: b.map(r => r.slice()), winner, moves });
    const score = winner === 1 ? 1 : 0;
    ctx.status(winner === 1 ? 'Du vann partiet!' : winner === 2 ? 'Djävulen vann partiet' : 'Oavgjort – räknas som förlust');
    return {
      score, max: 1,
      reveal: async next => {
        st.innerHTML = `<b class="${score ? 'win' : 'lose'}">${score ? 'Fem i rad – snyggt!' : 'Djävulen fick fem i rad.'}</b>`;
        $('.gbar', ctx.stage).insertAdjacentHTML('beforeend', `<button class="btn go">${esc(next)}</button>`);
        await ctx.click($('.go', ctx.stage)); ctx.check();
      }
    };
  }
};
