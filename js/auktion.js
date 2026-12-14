// Auktionen – 6 föremål med kända värden. Alla har 100 mynt per runda och lägger dolda bud.
// Högst bud vinner föremålet och betalar sitt bud. Lika högsta bud: ingen får det och buden betalas tillbaka.
// Mynt som blir över är värdelösa. Poäng = summan av värdena du vinner.

function aucAI(p, items, idx, budget, others, level) {
  const cfg = { latt: [0.9, 1], normal: [0.3, 0.35], djavulsk: [0.1, 0.05] }[level] || [0.3, 0.35];
  const rest = items.slice(idx);
  const restVal = rest.reduce((a, b) => a + b, 0);
  if (idx === items.length - 1) return level === 'latt' ? Math.round(budget * (0.5 + Math.random() * 0.5)) : budget; // sista föremålet: spendera allt
  const share = items[idx] / restVal;
  // hur mycket kan konkurrenterna lägga? (offentliga budgetar)
  const rivalMax = Math.max(...others);
  let bid = budget * share * (0.9 + Math.random() * cfg[0] * 2 - cfg[0]);
  // stort värde och rivaler med mycket pengar → bjud lite över deras andel
  if (items[idx] >= Math.max(...rest) && Math.random() > cfg[1]) bid = Math.max(bid, Math.min(budget, rivalMax * share * 1.3));
  return Math.max(0, Math.min(budget, Math.round(bid)));
}

GAMES.auktion = {
  title: 'Auktionen', skill: 'Strategi',
  desc: 'Auktioner med slutna bud finns i nästan varje strategi-gameshow. Fördela 100 mynt på sex föremål. Bjud för lite och du förlorar, bjud för mycket och du står tomhänt på slutet.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Sex föremål per runda, 100 mynt var. Högst bud vinner och betalar. Lika högsta bud betyder att ingen får föremålet. Överblivna mynt är värdelösa.',
  preview: () => `<div class="aup"><div><b>24</b><span>värde</span></div><div><b>?</b><span>ditt bud</span></div></div>`,

  async round(ctx) {
    const players = [{ name: 'Du', me: true }, ...ctx.opps.map(o => ({ name: o.name }))];
    players.forEach(p => { p.money = 100; p.got = 0; p.items = []; });
    const meP = players[0];
    const items = Array.from({ length: 6 }, () => 5 + ri(26));
    const hist = [];
    for (let i = 0; i < 6; i++) {
      const paint = (msg, ask) => {
        ctx.stage.innerHTML = `<div class="auw">
          <div class="auitems">${items.map((v, k) => `<div class="aui ${k === i ? 'cur' : k < i ? 'past' : ''}"><b>${v}</b><span>${k < i ? (hist[k].w ? esc(hist[k].w) : 'ingen') : k === i ? 'nu' : '#' + (k + 1)}</span></div>`).join('')}</div>
          <p class="target">Föremål ${i + 1} av 6 är värt <b>${items[i]}</b> poäng · kvar efter detta: ${items.slice(i + 1).reduce((a, b) => a + b, 0)} poäng</p>
          <div class="ldseats">${players.map(p => `<div class="lds"><b>${esc(p.name)}</b><span>${p.money} mynt · ${p.got} poäng</span></div>`).join('')}</div>
          <p class="target bwmsg">${msg}</p>
          ${ask ? `<div class="ansrow"><input class="num" inputmode="numeric" maxlength="3" placeholder="0–${meP.money}" aria-label="Ditt bud"><button class="btn">Lägg bud</button></div>` : ''}
          <div class="bwlog">${hist.slice(-3).map(h => `<div>${h.line}</div>`).join('')}</div></div>`;
      };
      paint('Hur mycket bjuder du? Buden är hemliga tills alla har budat.', true);
      const v = await ctx.answer($('.num', ctx.stage), $('.ansrow .btn', ctx.stage), 30, 'Lägg ditt bud');
      const mine = Math.max(0, Math.min(meP.money, Math.floor(+v || 0)));
      const bids = new Map([[meP, mine]]);
      players.slice(1).forEach(p => bids.set(p, aucAI(p, items, i, p.money, players.filter(x => x !== p).map(x => x.money), ctx.level)));
      const top = Math.max(...bids.values());
      const tops = players.filter(p => bids.get(p) === top);
      let w = null;
      if (top > 0 && tops.length === 1) { w = tops[0]; w.money -= top; w.got += items[i]; w.items.push(items[i]); }
      ev('au', { value: items[i], bids: players.map(p => bids.get(p)), winner: w ? players.indexOf(w) : -1, money: players.map(p => p.money) });
      const line = `#${i + 1} (${items[i]}p): ` + players.map(p => `${esc(p.name)} ${bids.get(p)}`).join(', ') + ` → ${w ? `<b>${esc(w.name)}</b>` : 'ingen (lika bud)'}`;
      hist.push({ w: w && w.name, line });
      ctx.status(w ? `${w.name} vinner föremålet` : 'Lika bud – ingen vinner');
      paint(line, false);
      await ctx.wait(2600);
    }
    ctx.clear();
    const sc = p => p.got;
    return {
      score: sc(meP), max: 0, others: players.slice(1).map(sc),
      reveal: next => ctx.summary(`<h3>${meP.got} poäng den här rundan</h3><p>${players.map(p => `${esc(p.name)} ${p.got}p (${p.money} mynt över)`).join(' · ')}</p><p class="seq">${hist.map(h => h.line).join('<br>')}</p>`, next)
    };
  }
};
