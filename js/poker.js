// Minnespoker – 16 kort visas i 20 s och vänds. Sedan kommer 3 gemensamma kort: välj 2 dolda kort som ger bästa handen.

const SUITS = ['♠', '♥', '♦', '♣'];
const RNAME = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const HANDS = ['Högt kort', 'Par', 'Två par', 'Triss', 'Stege', 'Färg', 'Kåk', 'Fyrtal', 'Färgstege'];
function newDeck() { const d = []; for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ r, s }); return shuffle(d); }
function eval5(cs) {
  const r = cs.map(c => c.r).sort((a, b) => b - a);
  const fl = cs.every(c => c.s === cs[0].s);
  const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const g = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const u = [...new Set(r)];
  let st = 0;
  if (u.length === 5) { if (u[0] - u[4] === 4) st = u[0]; else if (u.join() === '14,5,4,3,2') st = 5; }
  let cat = 0;
  if (st && fl) cat = 8; else if (g[0][0] === 4) cat = 7; else if (g[0][0] === 3 && g[1][0] === 2) cat = 6;
  else if (fl) cat = 5; else if (st) cat = 4; else if (g[0][0] === 3) cat = 3;
  else if (g[0][0] === 2 && g[1][0] === 2) cat = 2; else if (g[0][0] === 2) cat = 1;
  return [cat, ...(st ? [st] : g.map(x => x[1]))];
}
const cmpHand = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
const cardHTML = (c, extra = '') => `<div class="pc ${c.s === '♥' || c.s === '♦' ? 'red' : ''} ${extra}"><b>${RNAME[c.r] || c.r}</b><i>${c.s}</i></div>`;

GAMES.poker = {
  title: 'Minnespoker', skill: 'Minne',
  desc: 'Sexton kort visas i 20 sekunder och vänds sedan. Tre gemensamma kort dyker upp, och du väljer två dolda kort som ger bästa möjliga pokerhand.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Tre händer per runda. 1 poäng om du hittar den bästa möjliga handen. Lägst totalpoäng åker ut.',
  preview: () => `<div class="pkp">${[{ r: 14, s: '♠' }, { r: 13, s: '♥' }, { r: 12, s: '♦' }, { r: 11, s: '♣' }, { r: 10, s: '♠' }].map((c, i) => cardHTML(c).replace('class="pc', `style="transform:rotate(${(i - 2) * 9}deg) translateY(${Math.abs(i - 2) * 8}px)" class="pc`)).join('')}</div>`,

  async round(ctx) {
    const deck = newDeck();
    const grid = deck.splice(0, 16);
    ctx.stage.innerHTML = `<div class="pkgrid">${grid.map(c => cardHTML(c)).join('')}</div><div class="gbar"><span>Lägg korten på minnet.</span><button class="btn ready">Jag är redo</button></div>`;
    const stop = { done: false };
    $('.ready', ctx.stage).addEventListener('click', () => { stop.done = true; });
    await ctx.timer(20, ctx.overtime ? 'Förlängning – memorera korten' : 'Memorera korten', stop);

    let score = 0;
    for (let h = 0; h < 3; h++) {
      const comm = deck.splice(0, 3);
      let best = null, bestPair = null;
      for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) {
        const v = eval5([grid[i], grid[j], ...comm]);
        if (!best || cmpHand(v, best) > 0) { best = v; bestPair = [i, j]; }
      }
      const pick = [];
      dbg('__ans', bestPair);
      ctx.stage.innerHTML = `<p class="target">Hand ${h + 1} av 3 · gemensamma kort</p><div class="pkcomm">${comm.map(c => cardHTML(c)).join('')}</div>
        <div class="pkgrid">${grid.map((c, i) => `<button class="pcb" data-i="${i}" aria-label="Dolt kort ${i + 1}"><div class="pc back"></div></button>`).join('')}</div>
        <div class="gbar"><span>Välj 2 dolda kort.</span></div>`;
      const st2 = { done: false };
      ctx.stage.querySelectorAll('.pcb').forEach(b => b.addEventListener('click', () => {
        if (st2.done) return;
        const i = +b.dataset.i;
        if (pick.includes(i)) return;
        pick.push(i);
        b.innerHTML = cardHTML(grid[i], 'sel');
        if (pick.length === 2) st2.done = true;
      }));
      await ctx.timer(20, 'Välj två kort', st2);
      st2.done = true;
      const mine = pick.length === 2 ? eval5([grid[pick[0]], grid[pick[1]], ...comm]) : null;
      const ok = mine && cmpHand(mine, best) === 0;
      if (ok) score++;
      ctx.clear();
      ctx.status(ok ? 'Bästa handen!' : 'Inte bästa');
      ctx.stage.querySelectorAll('.pcb').forEach(b => {
        const i = +b.dataset.i;
        b.disabled = true;
        b.innerHTML = cardHTML(grid[i], bestPair.includes(i) ? 'best' : pick.includes(i) ? 'sel' : 'dim');
      });
      $('.gbar', ctx.stage).innerHTML = `<span class="${ok ? 'win' : 'lose'}"><b>${mine ? HANDS[mine[0]] : 'Ingen hand'}</b> · bästa möjliga: <b>${HANDS[best[0]]}</b> (grön ram)</span><button class="btn nx">${h < 2 ? 'Nästa hand' : 'Klar'}</button>`;
      const nx = $('.nx', ctx.stage);
      await Promise.race([ctx.click(nx), ctx.pause(8000)]);
      ctx.check();
    }
    return { score, max: 3, reveal: next => ctx.summary(`<div class="big">${score}/3</div><p>bästa händer hittade.</p>`, next) };
  }
};
