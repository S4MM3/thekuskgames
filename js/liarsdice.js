// Lögnartärning – alla har 5 dolda tärningar. Bjud på hur många av ett visst tal som finns totalt på bordet.
// Höj budet eller ropa "Lögn!". Fel bud eller fel anklagelse kostar en tärning. Sist kvar vinner.

const DIEFACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
function binomTail(n, k, p) { // P(X >= k), X ~ Bin(n, p)
  if (k <= 0) return 1;
  if (k > n) return 0;
  let s = 0, c = 1;
  for (let i = 0; i <= n; i++) {
    if (i > 0) c = c * (n - i + 1) / i;
    if (i >= k) s += c * p ** i * (1 - p) ** (n - i);
  }
  return s;
}
// Djävulens beslut. Varje annan budgivare som har bjudit på ett tal antas ha några av det talet,
// i proportion till hur många tärningar hen har. Ropar Lögn! bara om chansen att budet är falskt
// är större än chansen att hans eget bästa bud håller.
function ldAI(dice, bid, total, level, history = [], seatsDice = [], self = -1) {
  const cfg = { latt: { cred: 0.6, margin: 0.1, noise: 0.3 }, normal: { cred: 1.0, margin: 0.2, noise: 0.08 }, djavulsk: { cred: 1.2, margin: 0.15, noise: 0.04 } }[level] || { cred: 1.0, margin: 0.2, noise: 0.08 };
  const unknown = total - dice.length;
  const extra = f => {
    let e = 0; const seen = new Set();
    for (const h of history) if (h.f === f && h.who !== self && !seen.has(h.who)) { seen.add(h.who); const n = seatsDice[h.who] || 5; e += cfg.cred * Math.min(n, 1 + n / 6); }
    return Math.min(e, unknown * 0.6);
  };
  const known = f => dice.filter(d => d === f).length;
  const pTrue = (q, f) => { const ex = extra(f); return binomTail(Math.max(0, Math.round(unknown - ex)), Math.ceil(q - known(f) - ex - 1e-9), 1 / 6); };
  let best = null, bs = -1;
  for (let f = 1; f <= 6; f++) {
    let q = bid ? (f > bid.f ? bid.q : bid.q + 1) : Math.max(1, Math.floor(known(f) + unknown / 6));
    for (let k = 0; k < 2; k++, q++) {
      if (q > total) break;
      const p = pTrue(q, f) - k * 0.05 + (Math.random() - 0.5) * cfg.noise;
      if (p > bs) { bs = p; best = { q, f }; }
    }
  }
  if (bid) { const pFalse = 1 - pTrue(bid.q, bid.f) + (Math.random() - 0.5) * cfg.noise; if (!best || pFalse > bs + cfg.margin) return { call: true }; }
  if (!best) return { bid: { q: 1, f: 1 + ri(6) } };
  return { bid: best };
}

GAMES.liarsdice = {
  title: 'Lögnartärning', skill: 'Bluff',
  desc: 'Bluffspelet som finns i varje sådant program. Alla har dolda tärningar. Bjud på hur många av ett tal som finns på hela bordet, eller avslöja lögnen. Sannolikhet och nerver.',
  rounds: 1, opponents: 3, eliminate: 1,
  rule: 'Ett helt spel. Poäng efter placering: först ut 0, sist kvar 3. Den som åker ut först är eliminerad. Inga jokrar, alla tal räknas som de är.',
  preview: () => `<div class="ldp">${[5, 5, 2, 6, 5].map(f => `<span>${DIEFACE[f]}</span>`).join('')}</div>`,

  async round(ctx) {
    const seats = [{ name: 'Du', me: true, p: 1 }, ...ctx.opps.map(o => ({ name: o.name, p: o.p }))];
    seats.forEach(s => { s.n = 5; s.dice = []; });
    const outOrder = [];
    let starter = ri(4), log = [];
    const alive = () => seats.filter(s => s.n > 0);
    const roll = () => seats.forEach(s => { s.dice = Array.from({ length: s.n }, () => 1 + ri(6)); });
    const meSeat = seats[0];
    const fast = () => meSeat.n === 0; // spelaren ute: spela klart utan animation

    while (alive().length > 1) {
      roll();
      const total = alive().reduce((a, s) => a + s.n, 0);
      let bid = null, bidder = null, turn = starter, lastFace = 0;
      const bidHist = [];
      while (seats[turn].n === 0) turn = (turn + 1) % 4;
      for (;;) {
        const s = seats[turn];
        let move;
        const paint = (msg, mine) => {
          ctx.stage.innerHTML = `<div class="ldw">
            <div class="ldseats">${seats.map((x, i) => `<div class="lds ${i === turn ? 'turn' : ''} ${x.n === 0 ? 'out' : ''}"><b>${esc(x.name)}</b><span>${x.n} tärningar</span></div>`).join('')}</div>
            <p class="target">Totalt ${total} tärningar på bordet · nuvarande bud: <b>${bid ? `${bid.q} st ${DIEFACE[bid.f]} (${bid.f}:or)` : 'inget'}</b>${bidder ? ` av ${esc(bidder.name)}` : ''}</p>
            <div class="lddice">${meSeat.n ? meSeat.dice.map(d => `<span>${DIEFACE[d]}</span>`).join('') : '<p>Du är ute – resten spelas klart.</p>'}</div>
            <p class="target bwmsg">${msg}</p>
            ${mine ? `<div class="ldctl"><div class="ldq"><button class="chip" data-q="-1">−</button><b class="qv"></b><button class="chip" data-q="1">+</button></div>
              <div class="ldf">${[1, 2, 3, 4, 5, 6].map(f => `<button class="chip" data-f="${f}">${DIEFACE[f]}</button>`).join('')}</div>
              <div class="actions" style="margin:0"><button class="btn bidb">Bjud</button>${bid ? '<button class="btn ghost liar">Lögn!</button>' : ''}</div></div>` : ''}
            <div class="bwlog">${log.slice(-4).map(l => `<div>${l}</div>`).join('')}</div></div>`;
        };
        if (s.me) {
          ctx.status('Din tur');
          move = await new Promise(res => {
            let q = bid ? bid.q : 1, f = bid ? Math.min(6, bid.f) : 2;
            paint('Höj budet eller ropa Lögn!', true);
            const upd = () => {
              const valid = !bid || q > bid.q || (q === bid.q && f > bid.f);
              $('.qv', ctx.stage).textContent = `${q} st ${f}:or`;
              ctx.stage.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === f));
              $('.bidb', ctx.stage).disabled = !valid || q > total;
            };
            ctx.stage.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { q = Math.max(1, Math.min(total, q + +b.dataset.q)); upd(); }));
            ctx.stage.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { f = +b.dataset.f; upd(); }));
            $('.bidb', ctx.stage).addEventListener('click', () => res({ bid: { q, f } }));
            const lb = $('.liar', ctx.stage); if (lb) lb.addEventListener('click', () => res({ call: true }));
            if (bid) { q = bid.q; f = bid.f; if (f < 6) f++; else q++; }
            upd();
          });
          ctx.check();
        } else {
          if (!fast()) { ctx.status(`${s.name} funderar …`); paint(`${esc(s.name)} funderar …`, false); await ctx.wait(800); }
          move = ldAI(s.dice, bid, total, ctx.level, bidHist, seats.map(x => x.n), seats.indexOf(s));
        }
        if (move.call && bid) {
          const count = seats.reduce((a, x) => a + x.dice.filter(d => d === bid.f).length, 0);
          const loser = count >= bid.q ? s : bidder;
          ev('ld', { dice: seats.map(x => x.dice.slice()), bid: { ...bid }, caller: seats.indexOf(s), bidder: seats.indexOf(bidder), loser: seats.indexOf(loser), claimed: count });
          const line = `${esc(s.name)} ropar Lögn! på ${bid.q} st ${bid.f}:or. Det fanns ${count}. ${esc(loser.name)} förlorar en tärning.`;
          log.push(line);
          loser.n--;
          if (loser.n === 0) outOrder.push(loser);
          starter = seats.indexOf(loser);
          if (!fast() || loser.me) {
            ctx.status(loser.me ? 'Du förlorar en tärning' : `${loser.name} förlorar en tärning`);
            ctx.stage.innerHTML = `<div class="ldw"><p class="target bwmsg">${line}</p>
              <div class="ldreveal">${seats.filter(x => x.dice.length).map(x => `<div><b>${esc(x.name)}</b> ${x.dice.map(d => `<span class="${d === bid.f ? 'hit' : ''}">${DIEFACE[d]}</span>`).join('')}</div>`).join('')}</div>
              <button class="btn nx">Fortsätt</button></div>`;
            await Promise.race([ctx.click($('.nx', ctx.stage)), ctx.pause(12000)]);
            ctx.check();
          }
          seats.forEach(x => x.dice = []);
          break;
        }
        if (!move.bid) { move = { bid: { q: (bid ? bid.q + 1 : 1), f: bid ? bid.f : 2 } }; }
        ev('ldbid', { prev: bid ? { ...bid } : null, bid: { ...move.bid }, total });
        bid = move.bid; bidder = s; lastFace = bid.f;
        bidHist.push({ q: bid.q, f: bid.f, who: seats.indexOf(s) });
        log.push(`${esc(s.name)} bjuder ${bid.q} st ${bid.f}:or.`);
        do { turn = (turn + 1) % 4; } while (seats[turn].n === 0);
      }
      while (seats[starter].n === 0) starter = (starter + 1) % 4;
    }
    outOrder.push(alive()[0]);
    const pts = s => outOrder.indexOf(s);
    const score = pts(meSeat);
    return {
      score, max: 3, others: seats.slice(1).map(pts),
      reveal: next => ctx.summary(`<h3 class="${score > 0 ? 'win' : 'lose'}">${score === 3 ? 'Du vann hela spelet!' : score > 0 ? `Plats ${4 - score} av 4` : 'Du åkte ut först'}</h3><p>Ordning ut: ${outOrder.map(s => esc(s.name)).join(' → ')}</p>`, next)
    };
  }
};
