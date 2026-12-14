// Kodknäckaren – duell mot Djävulen. Båda har en hemlig kod med 4 olika siffror.
// Ni gissar om vartannat. "Träff" = rätt siffra på rätt plats, "Nära" = rätt siffra på fel plats.
// Båda får lika många gissningar. Knäcker båda koden på samma gissning blir det ett nytt parti.

const KOD_ALL = (() => { const o = []; for (let i = 0; i < 10000; i++) { const s = String(i).padStart(4, '0'); if (new Set(s).size === 4) o.push(s); } return o; })();
const kodFb = (g, s) => { let h = 0, b = 0; for (let i = 0; i < 4; i++) { if (g[i] === s[i]) h++; else if (s.includes(g[i])) b++; } return [h, b]; };
function kodAI(cands, level, first) {
  if (first) return shuffle(KOD_ALL.slice())[0];
  if (level === 'latt' && Math.random() < 0.3) return KOD_ALL[ri(KOD_ALL.length)];
  if (level !== 'djavulsk' || cands.length <= 2) return cands[ri(cands.length)];
  // djävulsk: välj den gissning som delar upp de möjliga koderna bäst
  const sample = cands.length > 250 ? shuffle(cands.slice()).slice(0, 250) : cands;
  const tryG = shuffle(cands.slice()).slice(0, 40);
  let best = tryG[0], bs = Infinity;
  for (const g of tryG) {
    const parts = {};
    for (const s of sample) { const k = kodFb(g, s).join(); parts[k] = (parts[k] || 0) + 1; }
    const worst = Math.max(...Object.values(parts));
    if (worst < bs) { bs = worst; best = g; }
  }
  return best;
}

GAMES.kod = {
  title: 'Kodknäckaren', skill: 'Logik', duel: true,
  desc: 'Deduktion i duell, i samma anda som The Genius. Knäck Djävulens fyrsiffriga kod innan han knäcker din. Varje gissning ger träffar och nära, och resten får du räkna ut.',
  rounds: 3, opponents: 1, eliminate: 1,
  rule: 'Bäst av tre partier. Koder har fyra olika siffror (0–9). Lika många gissningar var. Knäcker båda på samma gissning spelas ett nytt parti.',
  preview: () => `<div class="kdp"><span>4</span><span>0</span><span>7</span><span>2</span><b>2 träff · 1 nära</b></div>`,

  async round(ctx) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await kodGame(ctx, attempt);
      if (r) return r;
    }
    return { score: 0, max: 1, reveal: next => ctx.summary('<h3>Oavgjort tre gånger</h3><p>Räknas som förlust.</p>', next) };
  }
};

async function kodGame(ctx, attempt) {
  const mine = KOD_ALL[ri(KOD_ALL.length)], his = KOD_ALL[ri(KOD_ALL.length)];
  let cands = KOD_ALL.slice();
  dbg('__ans', his);
  const myG = [], hisG = [];
  let iWin = false, heWin = false;
  const meFirst = ((ctx.round || 1) + attempt) % 2 === 1;
  ctx.clear();
  const paint = (msg, ask) => {
    ctx.stage.innerHTML = `<div class="kdw">
      <p class="target">Din hemliga kod: <b class="kdsec">${mine}</b> · ${meFirst ? 'du börjar' : 'Djävulen börjar'}</p>
      <div class="kdcols"><div><h4>Dina gissningar</h4>${myG.map(g => `<div class="kdr"><span>${g.g}</span><b>${g.f[0]} träff</b><i>${g.f[1]} nära</i></div>`).join('') || '<p class="seq">Inga än</p>'}</div>
      <div><h4>Djävulens gissningar</h4>${hisG.map(g => `<div class="kdr"><span>${g.g}</span><b>${g.f[0]} träff</b><i>${g.f[1]} nära</i></div>`).join('') || '<p class="seq">Inga än</p>'}</div></div>
      <p class="target bwmsg">${msg}</p>
      ${ask ? `<div class="ansrow"><input class="num wide" inputmode="numeric" maxlength="4" placeholder="4 olika siffror" aria-label="Din gissning"><button class="btn">Gissa</button></div><p class="eqmsg"></p>` : ''}</div>`;
  };
  const myTurn = async () => {
    for (;;) {
      paint('Din tur att gissa Djävulens kod.', true);
      ctx.status('Din gissning');
      const inp = $('.num', ctx.stage), btn = $('.ansrow .btn', ctx.stage);
      const v = await new Promise(res => {
        const go = () => res(inp.value.trim());
        btn.addEventListener('click', go);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        try { inp.focus({ preventScroll: true }); } catch (e) {}
      });
      ctx.check();
      if (/^\d{4}$/.test(v) && new Set(v).size === 4) {
        const f = kodFb(v, his); myG.push({ g: v, f });
        ev('kd', { g: v, s: his, f }); if (f[0] === 4) iWin = true; return;
      }
      paint('Koden måste vara fyra <b>olika</b> siffror, till exempel 0482.', false);
      await ctx.wait(1500);
    }
  };
  const hisTurn = async () => {
    paint('Djävulen gissar …', false);
    ctx.status('Djävulen gissar');
    await ctx.wait(800);
    const g = kodAI(cands, ctx.level, hisG.length === 0);
    const f = kodFb(g, mine);
    hisG.push({ g, f });
    ev('kd', { g, s: mine, f });
    cands = cands.filter(c => kodFb(g, c).join() === f.join());
    if (f[0] === 4) heWin = true;
  };
  for (let t = 0; t < 12; t++) {
    if (meFirst) { await myTurn(); await hisTurn(); }
    else { await hisTurn(); await myTurn(); }
    if (iWin || heWin) break;
  }
  if (iWin === heWin) {
    paint(iWin ? 'Båda knäckte koden på samma gissning – nytt parti!' : 'Ingen knäckte koden – nytt parti!', false);
    await ctx.wait(2500);
    return null;
  }
  ctx.status(iWin ? 'Du knäckte koden först!' : 'Djävulen knäckte din kod');
  return {
    score: iWin ? 1 : 0, max: 1,
    reveal: async next => { paint(`${iWin ? 'Du knäckte koden' : 'Djävulen knäckte din kod'} på ${myG.length} gissningar. Hans kod var <b>${his}</b>.`, false); $('.kdw', ctx.stage).insertAdjacentHTML('beforeend', `<button class="btn go">${esc(next)}</button>`); await ctx.click($('.go', ctx.stage)); ctx.check(); }
  };
}
