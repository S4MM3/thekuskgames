// Svart & Vitt (från The Genius). Brickor 0–8: jämna är svarta, udda är vita.
// Den som börjar lägger dolt, motspelaren ser bara färgen och svarar. Högst vinner rundan. 9 rundor.

const BW = n => n % 2 === 0 ? 'svart' : 'vit';

// Räknar alla sätt som spelarens lagda brickor kan ha sett ut, givet färger och resultat.
// hist: [{ col, cmp, ai }] där cmp = 'gt' (spelaren högre), 'lt' eller 'eq' mot Djävulens bricka ai.
// cur: färg på spelarens bricka nu (eller null). Returnerar antal per möjligt värde på den aktuella brickan.
function bwInfer(hist, cur) {
  const counts = Array(9).fill(0);
  const used = Array(9).fill(false);
  let total = 0;
  const ok = (v, h) => BW(v) === h.col && (h.cmp === 'gt' ? v > h.ai : h.cmp === 'lt' ? v < h.ai : v === h.ai);
  const dfs = i => {
    if (i === hist.length) {
      if (!cur) { total++; return; }
      for (let v = 0; v < 9; v++) if (!used[v] && BW(v) === cur) { counts[v]++; total++; }
      return;
    }
    for (let v = 0; v < 9; v++) if (!used[v] && ok(v, hist[i])) { used[v] = true; dfs(i + 1); used[v] = false; }
  };
  dfs(0);
  return { counts, total };
}

// Alla möjliga sätt spelarens redan lagda brickor kan ha sett ut (givet färger och resultat).
function bwAssign(hist, cap = 20000) {
  const out = [], used = Array(9).fill(false), cur = [];
  const ok = (v, h) => BW(v) === h.col && (h.cmp === 'gt' ? v > h.ai : h.cmp === 'lt' ? v < h.ai : v === h.ai);
  const dfs = i => {
    if (out.length >= cap) return;
    if (i === hist.length) { out.push(cur.slice()); return; }
    for (let v = 0; v < 9; v++) if (!used[v] && ok(v, hist[i])) { used[v] = true; cur.push(v); dfs(i + 1); cur.pop(); used[v] = false; }
  };
  dfs(0);
  return out;
}
// Enkel modell av hur en spelare svarar när den ser färgen på motståndarens bricka:
// lägg den minsta brickan som slår minst hälften av motståndarens brickor i den färgen, annars den lägsta.
function bwFollow(hand, oppLeft, col) {
  const s = hand.slice().sort((a, b) => a - b);
  const cand = oppLeft.filter(v => BW(v) === col);
  if (!cand.length) return s[0];
  for (const t of s) if (cand.filter(v => v < t).length * 2 >= cand.length) return t;
  return s[0];
}
// Modeller av hur en människa kan spela. Djävulen vet inte vilken du använder, så han väger ihop flera.
const BW_PLAYERS = [
  { lead: h => h[ri(h.length)], follow: (h, opp, col) => bwFollow(h, opp, col) },
  { lead: h => Math.min(...h), follow: (h, opp, col) => { const s = h.slice().sort((a, b) => a - b); return s.find(x => x >= (col === 'svart' ? 5 : 6)) ?? s[0]; } },
  { lead: h => { const s = h.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; }, follow: (h, opp, col) => { const s = h.slice().sort((a, b) => a - b); return Math.random() < 0.6 ? (s.find(x => x >= 5) ?? s[0]) : s[0]; } },
  { lead: h => h[ri(h.length)], follow: h => h[ri(h.length)] }
];
// Spelar klart ett parti och returnerar 1 om Djävulen vinner (0,5 vid lika). pm = spelarmodell.
function bwRollout(ai, pl, ps, ds, starter, r, pm) {
  ai = ai.slice(); pl = pl.slice();
  for (; r < 9; r++) {
    let a, p;
    if (starter === 'dv') { a = ai[ri(ai.length)]; p = pm.follow(pl, ai, BW(a)); }
    else { p = pm.lead(pl); a = bwFollow(ai, pl, BW(p)); }
    ai.splice(ai.indexOf(a), 1); pl.splice(pl.indexOf(p), 1);
    if (a > p) { ds++; starter = 'dv'; } else if (p > a) { ps++; starter = 'me'; }
  }
  return ds > ps ? 1 : ds === ps ? 0.5 : 0;
}
// Djävulens drag. hand = hans brickor, hist = tidigare rundor, curCol = färgen på spelarens bricka (null om han leder).
// state = { ps, ds, r } nuvarande ställning och rundnummer.
function bwAI(hand, hist, curCol, level, state = { ps: 0, ds: 0, r: hist.length }) {
  if (hand.length === 1) return hand[0];
  if (level === 'latt') {
    if (!curCol || Math.random() < 0.35) return hand[ri(hand.length)];
    return bwFollow(hand, [0, 1, 2, 3, 4, 5, 6, 7, 8], curCol);
  }
  const N = level === 'djavulsk' ? 200 : 60;
  const assigns = bwAssign(hist);
  const all = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  // samma slumpade scenarier för alla kandidater gör jämförelsen rättvis
  const scen = Array.from({ length: N }, () => { const A = assigns[ri(assigns.length)]; return { pl: all.filter(x => !A.includes(x)), pm: BW_PLAYERS[ri(BW_PLAYERS.length)] }; });
  let best = hand[0], bv = -1;
  for (const t of hand) {
    let v = 0;
    for (const { pl, pm } of scen) {
      let p;
      if (curCol) { const c = pl.filter(x => BW(x) === curCol); if (!c.length) continue; p = c[ri(c.length)]; }
      else p = pm.follow(pl, hand, BW(t));
      let ps = state.ps, ds = state.ds, st;
      if (t > p) { ds++; st = 'dv'; } else if (p > t) { ps++; st = 'me'; } else st = curCol ? 'me' : 'dv';
      v += bwRollout(hand.filter(x => x !== t), pl.filter(x => x !== p), ps, ds, st, state.r + 1, pm);
    }
    v += (Math.random() - 0.5) * (level === 'normal' ? N * 0.1 : N * 0.02);
    if (v > bv) { bv = v; best = t; }
  }
  return best;
}

const bwTile = (n, extra = '') => `<span class="bwt ${BW(n) === 'svart' ? 'blk' : 'wht'} ${extra}">${n}</span>`;

GAMES.svartvitt = {
  title: 'Svart & Vitt', skill: 'Bluff', duel: true,
  desc: 'Klassikern från The Genius. Brickor 0–8, där jämna är svarta och udda vita. Du ser bara färgen på Djävulens bricka. Läs honom, spara dina höga brickor och vinn flest rundor.',
  rounds: 3, opponents: 1, eliminate: 1,
  rule: 'Bäst av tre partier, 9 rundor per parti. Vinnaren av en runda börjar nästa. Brickornas värden visas aldrig, bara vem som vann.',
  preview: () => `<div class="bwp">${[0, 3, 6, 7, 8].map(n => bwTile(n)).join('')}</div>`,

  async round(ctx) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await bwGame(ctx, attempt);
      if (res !== null) return res;
    }
    return { score: 0, max: 1, reveal: next => ctx.summary('<h3>Tre oavgjorda i rad</h3><p>Partiet räknas som förlust.</p>', next) };
  }
};

async function bwGame(ctx, attempt) {
  const me = [0, 1, 2, 3, 4, 5, 6, 7, 8], dv = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const hist = [], log = [];
  let ps = 0, ds = 0;
  let starter = ((ctx.round || 1) + attempt) % 2 === 1 ? 'me' : 'dv';
  ctx.clear();
  const paint = (msg, pick) => {
    const dvLeft = { svart: dv.filter(t => BW(t) === 'svart').length, vit: dv.filter(t => BW(t) === 'vit').length };
    ctx.stage.innerHTML = `<div class="bww">
      <div class="bwscore"><span>Du <b>${ps}</b></span><span>Runda ${Math.min(log.length + 1, 9)} av 9</span><span>Djävulen <b>${ds}</b></span></div>
      <div class="bwopp"><span>Djävulen har kvar:</span> <span class="bwt blk sm">${dvLeft.svart} svarta</span> <span class="bwt wht sm">${dvLeft.vit} vita</span></div>
      <p class="target bwmsg">${msg}</p>
      <div class="bwhand">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => me.includes(n) ? `<button class="bwb" data-n="${n}" ${pick ? '' : 'disabled'}>${bwTile(n)}</button>` : `<span class="bwb used">${bwTile(n)}</span>`).join('')}</div>
      <div class="bwlog">${log.map((l, i) => `<div><span>R${i + 1}</span>${l.first === 'me' ? `Du ${bwTile(l.me, 'sm')} → Djävulen <i>${l.dvc}</i>` : `Djävulen <i>${l.dvc}</i> → du ${bwTile(l.me, 'sm')}`}<b class="${l.r === 'gt' ? 'win' : l.r === 'lt' ? 'lose' : ''}">${l.r === 'gt' ? 'Du vann' : l.r === 'lt' ? 'Djävulen vann' : 'Lika'}</b></div>`).join('')}</div></div>`;
  };
  const choose = msg => new Promise(res => {
    paint(msg, true);
    ctx.stage.querySelectorAll('.bwb[data-n]').forEach(b => b.addEventListener('click', () => res(+b.dataset.n)));
  });

  for (let r = 0; r < 9; r++) {
    if (Math.abs(ps - ds) > 9 - r) break; // avgjort i förtid
    let mt, dt;
    if (starter === 'me') {
      ctx.status('Du börjar – lägg en bricka');
      mt = await choose('Du lägger först. Djävulen får bara se färgen.');
      ctx.check();
      paint('Djävulen ser att din bricka är <b>' + BW(mt) + '</b> …', false);
      await ctx.wait(700);
      dt = bwAI(dv, hist, BW(mt), ctx.level, { ps, ds, r });
    } else {
      ctx.status('Djävulen börjar');
      dt = bwAI(dv, hist, null, ctx.level, { ps, ds, r });
      paint('Djävulen la en <b>' + BW(dt) + '</b> bricka.', false);
      await ctx.wait(600);
      mt = await choose('Djävulen la en <b>' + BW(dt) + '</b> bricka. Svara med en av dina.');
      ctx.check();
    }
    me.splice(me.indexOf(mt), 1); dv.splice(dv.indexOf(dt), 1);
    const cmp = mt > dt ? 'gt' : mt < dt ? 'lt' : 'eq';
    ev('bw', { r, me: mt, ai: dt, cmp, starter, shownCol: BW(starter === 'me' ? mt : dt) });
    if (cmp === 'gt') ps++; else if (cmp === 'lt') ds++;
    hist.push({ col: BW(mt), cmp, ai: dt });
    log.push({ first: starter, me: mt, dvc: BW(dt), r: cmp });
    if (cmp === 'gt') starter = 'me'; else if (cmp === 'lt') starter = 'dv';
    paint(cmp === 'gt' ? 'Du vann rundan!' : cmp === 'lt' ? 'Djävulen vann rundan.' : 'Lika – ingen poäng.', false);
    await ctx.wait(1100);
  }
  if (ps === ds) {
    paint(`Oavgjort ${ps}–${ds}. Ett nytt parti avgör.`, false);
    await ctx.wait(2200);
    return null;
  }
  const won = ps > ds;
  ev('bwend', { ps, ds, won });
  ctx.status(won ? 'Du vann partiet!' : 'Djävulen vann partiet');
  return {
    score: won ? 1 : 0, max: 1,
    reveal: next => ctx.summary(`<h3 class="${won ? 'win' : 'lose'}">${won ? 'Du vann' : 'Djävulen vann'} ${ps}–${ds}</h3><p>Djävulens brickor, i ordning: ${hist.map(h => bwTile(h.ai, 'sm')).join(' ')}</p>`, next)
  };
}
