// Magiska kvadraten – fyll i 4×4 så att alla rader, kolumner och diagonaler blir 34 (talen 1–16 en gång var).

const MBASE = [
  [16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1],
  [7, 12, 1, 14, 2, 13, 8, 11, 16, 3, 10, 5, 9, 6, 15, 4],
  [1, 8, 13, 12, 14, 11, 2, 7, 4, 5, 16, 9, 15, 10, 3, 6],
  [1, 15, 14, 4, 12, 6, 7, 9, 8, 10, 11, 5, 13, 3, 2, 16],
  [2, 16, 13, 3, 11, 5, 8, 10, 7, 9, 12, 6, 14, 4, 1, 15]
];
const LINES = [];
for (let i = 0; i < 4; i++) { LINES.push([0, 1, 2, 3].map(j => i * 4 + j)); LINES.push([0, 1, 2, 3].map(j => j * 4 + i)); }
LINES.push([0, 5, 10, 15], [3, 6, 9, 12]);
const isMagic = sq => sq.every(v => v) && new Set(sq).size === 16 && LINES.every(l => l.reduce((a, i) => a + sq[i], 0) === 34);
const MSQ = MBASE.filter(isMagic);

function magicVariant() {
  let sq = MSQ[ri(MSQ.length)].slice();
  const rot = s => s.map((_, k) => s[(3 - (k % 4)) * 4 + Math.floor(k / 4)]);
  for (let k = ri(4); k > 0; k--) sq = rot(sq);
  if (Math.random() < 0.5) sq = sq.map((_, k) => sq[Math.floor(k / 4) * 4 + 3 - (k % 4)]);
  if (Math.random() < 0.5) sq = sq.map(v => 17 - v);
  return sq;
}

GAMES.magisk = {
  title: 'Magiska kvadraten', skill: 'Matte',
  desc: 'Fyll i den magiska kvadraten så att varje rad, kolumn och diagonal blir 34. Det här tränar inför Guds prov, där en 7×7-kvadrat ska lösas.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'En kvadrat per runda med fler tomma rutor varje gång, 2 minuter. Poäng: hälften av antalet rätta linjer (max 5).',
  preview: () => `<div class="mgp">${MBASE[0].map((v, i) => `<span class="${[1, 6, 9, 14].includes(i) ? 'e' : ''}">${[1, 6, 9, 14].includes(i) ? '' : v}</span>`).join('')}</div>`,

  async round(ctx) {
    const sol = magicVariant();
    const blanks = shuffle([...Array(16).keys()]).slice(0, ctx.overtime ? 8 : [6, 8, 10][(ctx.round || 1) - 1]);
    const val = sol.map((v, i) => blanks.includes(i) ? 0 : v);
    let sel = blanks[0];
    dbg('__ans', { sol, blanks });
    ctx.stage.innerHTML = `<div class="mgw"><div class="mg"></div><div class="chips mgch"></div><div class="gbar"><span>Välj en tom ruta, sedan ett tal. Alla linjer ska bli 34.</span><button class="btn lock">Lås svar</button></div></div>`;
    const mg = $('.mg', ctx.stage), ch = $('.mgch', ctx.stage);
    const missing = blanks.map(i => sol[i]).sort((a, b) => a - b);
    let open = true;
    const paint = () => {
      mg.innerHTML = val.map((v, i) => blanks.includes(i)
        ? `<button class="mc in ${i === sel ? 'sel' : ''}" data-i="${i}">${v || ''}</button>`
        : `<div class="mc">${v}</div>`).join('');
      ch.innerHTML = missing.map(n => `<button class="chip ${blanks.some(i => val[i] === n) ? 'used' : ''}" data-n="${n}">${n}</button>`).join('') + '<button class="chip clr" data-n="0">Töm</button>';
    };
    mg.addEventListener('click', e => { const b = e.target.closest('.in'); if (b && open) { sel = +b.dataset.i; paint(); } });
    ch.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b || !open || sel == null) return;
      const n = +b.dataset.n;
      blanks.forEach(i => { if (n && val[i] === n) val[i] = 0; });
      val[sel] = n;
      const nextEmpty = blanks.find(i => !val[i]);
      if (n && nextEmpty != null) sel = nextEmpty;
      paint();
    });
    paint();
    const stop = { done: false };
    $('.lock', ctx.stage).addEventListener('click', () => { stop.done = true; });
    await ctx.timer(120, 'Fyll i kvadraten', stop);
    open = false;
    const good = LINES.filter(l => l.every(i => val[i]) && l.reduce((a, i) => a + val[i], 0) === 34).length;
    const full = isMagic(val);
    const score = full ? 5 : Math.floor(good / 2);
    return {
      score, max: 5,
      reveal: async next => {
        ctx.clear(); ctx.status(full ? 'Perfekt kvadrat!' : `${good} av 10 linjer rätt`);
        const sums = LINES.map(l => l.reduce((a, i) => a + val[i], 0));
        mg.innerHTML = val.map((v, i) => `<div class="mc ${blanks.includes(i) ? (full || v === sol[i] ? 'ok' : 'bad') : ''}">${v || '·'}</div>`).join('');
        ch.innerHTML = `<span class="fb">Radsummor: ${[0, 2, 4, 6].map(k => sums[k]).join(', ')} · Kolumner: ${[1, 3, 5, 7].map(k => sums[k]).join(', ')} · Diagonaler: ${sums[8]}, ${sums[9]}</span>`;
        $('.gbar', ctx.stage).innerHTML = `<span><b>${score}</b> poäng · ${full ? 'alla linjer blev 34' : 'röda rutor skiljer sig från en möjlig lösning'}</span><button class="btn go">${esc(next)}</button>`;
        await ctx.click($('.go', ctx.stage)); ctx.check();
      }
    };
  }
};
