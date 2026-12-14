// Tretton (inspirerat av Heavy 13). Tre ställ: röd, grön, blå. Alla har vikterna 1–5, en gång var per runda.
// Varje drag väljer alla i hemlighet ett ställ och en vikt. Vikterna läggs på i turordning.
// Den vars vikt får ett ställ att nå 13 eller mer får −1 och stället töms.

const T_COL = [['Röd', '#e3242b'], ['Grön', '#2e9b57'], ['Blå', '#2f6fd6']];
function trAI(me, players, stands, order, level) {
  const cfg = { latt: [40, 0.45], normal: [160, 0.15], djavulsk: [400, 0.0] }[level] || [160, 0.15];
  const myPos = order.indexOf(me);
  // lägre nivåer gör ibland ett slumpdrag
  if (Math.random() < cfg[1]) return { s: ri(3), w: me.w[ri(me.w.length)] };
  let best = null, bs = Infinity;
  for (const w of me.w) for (let s = 0; s < 3; s++) {
    let bust = 0;
    for (let k = 0; k < cfg[0]; k++) {
      const st = stands.slice();
      for (let i = 0; i < myPos; i++) {
        const o = order[i];
        const ow = o.w[ri(o.w.length)], os = ri(3);
        st[os] += ow; if (st[os] >= 13) st[os] = 0;
      }
      if (st[s] + w >= 13) bust++;
    }
    // jämn risk: lägg hellre tunga vikter tidigt (de blir farligare senare)
    const score = bust / cfg[0] - w * 0.01;
    if (score < bs) { bs = score; best = { s, w }; }
  }
  return best;
}

GAMES.tretton = {
  title: 'Tretton', skill: 'Strategi',
  desc: 'Inspirerat av Heavy 13 från säsong 3. Lägg vikter på tre ställ utan att bli den som får ett ställ att nå 13. Du måste gissa vad de andra gör, och turordningen roterar.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Fem drag per runda, vikterna 1–5 en gång var. Den som får ett ställ till 13 eller mer får −1. Bäst totalt är 0. Sämst åker ut.',
  preview: () => `<svg class="trsv" viewBox="0 0 120 90">${[[9, 0], [4, 1], [12, 2]].map(([v, c], i) => `<rect x="${12 + i * 36}" y="8" width="24" height="64" rx="4" fill="#0e0607"/><rect x="${12 + i * 36}" y="${72 - v / 13 * 64}" width="24" height="${v / 13 * 64}" rx="4" fill="${T_COL[c][1]}"/><text x="${24 + i * 36}" y="86" text-anchor="middle" font-size="11" font-weight="800" fill="#ecdfcb" font-family="Manrope,sans-serif">${v}</text>`).join('')}<line x1="8" y1="8" x2="112" y2="8" stroke="#e3242b" stroke-width="2" stroke-dasharray="4 3"/></svg>`,

  async round(ctx) {
    const players = [{ name: 'Du', me: true }, ...ctx.opps.map(o => ({ name: o.name }))];
    players.forEach(p => { p.w = [1, 2, 3, 4, 5]; p.pen = 0; });
    const stands = [0, 0, 0];
    const log = [];
    const meP = players[0];
    const startOff = ri(4);
    for (let turn = 0; turn < 5; turn++) {
      const order = players.map((_, i) => players[(i + startOff + turn) % 4]);
      const paint = (msg, pick) => {
        ctx.stage.innerHTML = `<div class="trw">
          <div class="trstands">${stands.map((v, i) => `<button class="trs" data-s="${i}" ${pick ? '' : 'disabled'}><div class="trbar"><i style="height:${Math.min(100, v / 13 * 100)}%;background:${T_COL[i][1]}"></i><span class="tr13"></span></div><b>${v}</b><span>${T_COL[i][0]}</span></button>`).join('')}</div>
          <p class="target">Drag ${turn + 1} av 5 · ordning: <b>${order.map(p => esc(p.name)).join(' → ')}</b></p>
          <p class="target bwmsg">${msg}</p>
          <div class="trw8">${[1, 2, 3, 4, 5].map(w => `<button class="chip trwb" data-w="${w}" ${pick && meP.w.includes(w) ? '' : 'disabled'}>${w}</button>`).join('')}</div>
          <p class="trinfo">${players.map(p => `${esc(p.name)}: ${p.pen ? `<b class="lose">${-p.pen}</b>` : '0'} · kvar ${p.w.join(' ')}`).join('<br>')}</p>
          <div class="bwlog">${log.slice(-5).map(l => `<div>${l}</div>`).join('')}</div></div>`;
      };
      ctx.status('Välj ställ och vikt');
      const mine = await new Promise(res => {
        let s = null, w = null;
        paint('Välj ett ställ och en vikt.', true);
        const upd = () => {
          ctx.stage.querySelectorAll('.trs').forEach(b => b.classList.toggle('sel', +b.dataset.s === s));
          ctx.stage.querySelectorAll('.trwb').forEach(b => b.classList.toggle('on', +b.dataset.w === w));
          if (s != null && w != null) res({ s, w });
        };
        ctx.stage.querySelectorAll('.trs').forEach(b => b.addEventListener('click', () => { s = +b.dataset.s; upd(); }));
        ctx.stage.querySelectorAll('.trwb').forEach(b => b.addEventListener('click', () => { w = +b.dataset.w; upd(); }));
      });
      ctx.check();
      const moves = new Map([[meP, mine]]);
      for (const p of players.slice(1)) moves.set(p, trAI(p, players, stands, order, ctx.level));
      for (const p of order) {
        const m = moves.get(p);
        if (!p.w.includes(m.w)) ev('trbad', { who: p.name, w: m.w });
        p.w.splice(p.w.indexOf(m.w), 1);
        const before = stands[m.s];
        stands[m.s] += m.w;
        let line = `${esc(p.name)} lägger ${m.w} på ${T_COL[m.s][0].toLowerCase()} → ${stands[m.s]}`;
        const hit = stands[m.s] >= 13;
        if (hit) { p.pen++; stands[m.s] = 0; line += ` <b class="lose">· 13! −1</b>`; }
        ev('tr', { who: players.indexOf(p), s: m.s, w: m.w, before, after: stands[m.s], hit });
        log.push(line);
        paint(line, false);
        await ctx.wait(900);
      }
    }
    ctx.clear();
    const sc = p => -p.pen;
    return {
      score: sc(meP), max: 0, others: players.slice(1).map(sc),
      reveal: next => ctx.summary(`<h3 class="${meP.pen ? 'lose' : 'win'}">${meP.pen ? `Du fick ${-meP.pen}` : 'Ren runda – 0 straff!'}</h3><p>${players.map(p => `${esc(p.name)} ${sc(p)}`).join(' · ')}</p>`, next)
    };
  }
};
