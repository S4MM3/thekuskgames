// Hap! Gyul! (från The Genius). 9 brickor med form, formfärg och bakgrund.
// Ett Hap = tre brickor där varje egenskap är antingen lika på alla tre eller olika på alla tre.
// Hap rätt +1, fel −1. Gyul (inga Hap kvar) rätt +3, fel −1.

const HG_SHAPE = ['cirkel', 'fyrkant', 'triangel'];
const HG_COL = ['#e3242b', '#2f6fd6', '#f2c230'];
const HG_BG = ['#141414', '#8c8c8c', '#f2efe8'];
const hgOk = (a, b, c) => [0, 1, 2].every(k => (a[k] === b[k] && b[k] === c[k]) || (a[k] !== b[k] && b[k] !== c[k] && a[k] !== c[k]));
function hgBoard() {
  for (;;) {
    const all = [];
    for (let s = 0; s < 3; s++) for (let c = 0; c < 3; c++) for (let b = 0; b < 3; b++) all.push([s, c, b]);
    const t = shuffle(all).slice(0, 9);
    const haps = [];
    for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) for (let k = j + 1; k < 9; k++) if (hgOk(t[i], t[j], t[k])) haps.push([i, j, k].join('-'));
    if (haps.length >= 1 && haps.length <= 8) return { t, haps };
  }
}
function hgTile(a, n, cls = '') {
  const [s, c, b] = a, col = HG_COL[c];
  const shape = s === 0 ? `<circle cx="50" cy="52" r="28" fill="${col}"/>` : s === 1 ? `<rect x="24" y="26" width="52" height="52" fill="${col}"/>` : `<polygon points="50,20 82,80 18,80" fill="${col}"/>`;
  return `<svg viewBox="0 0 100 100" class="hgt ${cls}"><rect width="100" height="100" rx="10" fill="${HG_BG[b]}"/>${shape}${n ? `<text x="9" y="22" font-size="17" font-weight="800" font-family="Manrope,sans-serif" fill="${b === 2 ? '#111' : '#fff'}">${n}</text>` : ''}</svg>`;
}

GAMES.hapgyul = {
  title: 'Hap! Gyul!', skill: 'Observation',
  desc: 'Signaturspelet från The Genius. Hitta trios där form, färg och bakgrund var för sig är antingen helt lika eller helt olika. Ropa Gyul när inga finns kvar, men tänk efter, för fel kostar.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Hap rätt +1, fel eller redan taget −1. Gyul rätt +3 och avslutar rundan, fel −1. Max 2 minuter per runda.',
  preview: () => `<div class="hgp">${[[0, 0, 0], [1, 1, 1], [2, 2, 2], [0, 1, 2], [1, 2, 0], [2, 0, 1]].map(a => hgTile(a)).join('')}</div>`,

  async round(ctx) {
    const { t, haps } = hgBoard();
    const found = new Set();
    dbg('__ans', haps);
    const sc = { me: 0 }; ctx.opps.forEach(p => sc[p.name] = 0);
    const log = [];
    let sel = [], over = false;
    const stop = { done: false };
    ctx.stage.innerHTML = `<div class="hgw"><div class="hgboard"></div><div class="hgside"><div class="hgbtns"><button class="btn hap" disabled>Hap!</button><button class="btn ghost gyul">Gyul!</button></div><div class="hgsc"></div><div class="hglog"></div></div></div>`;
    const board = $('.hgboard', ctx.stage), side = $('.hgside', ctx.stage);
    const paint = () => {
      board.innerHTML = t.map((a, i) => `<button class="hgb ${sel.includes(i) ? 'sel' : ''}" data-i="${i}" aria-label="Bricka ${i + 1}">${hgTile(a, i + 1)}</button>`).join('');
      $('.hap', side).disabled = sel.length !== 3 || over;
      $('.gyul', side).disabled = over;
      $('.hgsc', side).innerHTML = `<b>Du ${sc.me}</b> · ` + ctx.opps.map(p => `${esc(p.name)} ${sc[p.name]}`).join(' · ') + `<br><span>Hittade Hap: ${[...found].map(h => h.split('-').map(x => +x + 1).join('')).join(', ') || 'inga än'}</span>`;
      $('.hglog', side).innerHTML = log.slice(-6).reverse().map(l => `<div class="${l.c}">${l.t}</div>`).join('');
    };
    const claim = (who, ids) => {
      ev('hg', { tiles: ids.map(i => t[i]), ids: ids.slice(), already: found.has(ids.slice().sort((a, b) => a - b).join('-')) });
      const k = ids.slice().sort((a, b) => a - b).join('-'), lbl = ids.slice().sort((a, b) => a - b).map(x => x + 1).join('-');
      if (haps.includes(k) && !found.has(k)) { found.add(k); sc[who]++; log.push({ t: `${who === 'me' ? 'Du' : esc(who)}: Hap ${lbl} +1`, c: who === 'me' ? 'win' : '' }); }
      else { sc[who]--; log.push({ t: `${who === 'me' ? 'Du' : esc(who)}: Hap ${lbl} ${found.has(k) ? '(redan tagen)' : '(fel)'} −1`, c: who === 'me' ? 'lose' : '' }); }
    };
    const gyul = who => {
      ev('hggyul', { tiles: t, found: found.size, total: haps.length });
      if (found.size === haps.length) { sc[who] += 3; log.push({ t: `${who === 'me' ? 'Du' : esc(who)}: GYUL! +3`, c: who === 'me' ? 'win' : '' }); over = true; stop.done = true; }
      else { sc[who]--; log.push({ t: `${who === 'me' ? 'Du' : esc(who)}: Gyul – fel, det finns Hap kvar −1`, c: who === 'me' ? 'lose' : '' }); }
    };
    board.addEventListener('click', e => {
      const b = e.target.closest('.hgb'); if (!b || over) return;
      const i = +b.dataset.i;
      sel = sel.includes(i) ? sel.filter(x => x !== i) : sel.length < 3 ? [...sel, i] : sel;
      paint();
    });
    $('.hap', side).addEventListener('click', () => { if (sel.length === 3 && !over) { claim('me', sel); sel = []; paint(); } });
    $('.gyul', side).addEventListener('click', () => { if (!over) { gyul('me'); paint(); } });
    paint();

    // Datorspelarna letar parallellt
    const ai = (async () => {
      while (!over) {
        await ctx.wait(1000);
        if (over) break;
        for (const p of shuffle(ctx.opps.slice())) {
          if (over) break;
          const left = haps.filter(h => !found.has(h));
          if (left.length) {
            if (Math.random() < 0.006 + 0.03 * p.p) { claim(p.name, left[ri(left.length)].split('-').map(Number)); paint(); }
            else if (Math.random() < 0.004 * (1 - p.p)) { const w = shuffle([...Array(9).keys()]).slice(0, 3); claim(p.name, w); paint(); }
            else if (Math.random() < 0.0015) { gyul(p.name); paint(); }
          } else if (Math.random() < 0.06 + 0.25 * p.p) { gyul(p.name); paint(); }
        }
      }
    })().catch(() => {});
    await ctx.timer(120, ctx.overtime ? 'Förlängning – Hap eller Gyul?' : 'Hitta alla Hap, ropa sedan Gyul', stop);
    over = true; stop.done = true;
    await ai;
    ctx.check();
    paint();
    const left = haps.filter(h => !found.has(h));
    return {
      score: sc.me, max: 5, others: ctx.opps.map(p => sc[p.name]),
      reveal: async next => {
        ctx.clear(); ctx.status(`Rundan slut · du fick ${sc.me} poäng`);
        board.querySelectorAll('.hgb').forEach(b => b.disabled = true);
        side.insertAdjacentHTML('beforeend', `<p class="fb">${haps.length} Hap fanns: ${haps.map(h => `<span class="${found.has(h) ? '' : 'lose'}">${h.split('-').map(x => +x + 1).join('-')}</span>`).join(', ')}${left.length ? ' (röda hittades inte)' : ''}</p><button class="btn go">${esc(next)}</button>`);
        await ctx.click($('.go', ctx.stage)); ctx.check();
      }
    };
  }
};
