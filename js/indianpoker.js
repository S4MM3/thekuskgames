// Indiansk poker (från The Genius). Kortlek 1–10 ×2. Du ser Djävulens kort men inte ditt eget.
// Högst kort vinner potten. Lägger du dig med en 10:a betalar du 10 marker i straff.

function ipUnseen(seen) {
  const left = [];
  for (let v = 1; v <= 10; v++) { const n = 2 - seen.filter(x => x === v).length; for (let i = 0; i < n; i++) left.push(v); }
  return left;
}
// Djävulens beslut. vis = spelarens kort (som Djävulen ser), seen = alla kort Djävulen sett (inkl. vis)
function ipAI({ vis, seen, toCall, pot, raisesLeft, myChips, oppChips, oppAggro, level }) {
  const cfg = { latt: [0.02, 0.05, 0.2, 0.3], normal: [0.05, 0.1, 0.08, 0.1], djavulsk: [0.1, 0.16, 0.03, 0] }[level] || [0.05, 0.1, 0.08, 0.1];
  // lägre nivåer gör ibland ett slumpmässigt (dåligt) val
  if (Math.random() < cfg[3]) {
    const opts = toCall > 0 ? ['call', 'fold'] : ['check'];
    const maxR0 = Math.min(5, myChips - toCall, oppChips);
    if (raisesLeft > 0 && maxR0 > 0) opts.push('raise');
    const a = opts[ri(opts.length)];
    return a === 'raise' ? { a, n: 1 + ri(maxR0) } : { a };
  }
  const unseen = ipUnseen(seen);
  const win = unseen.filter(v => v > vis).length / unseen.length, tie = unseen.filter(v => v === vis).length / unseen.length;
  let eq = win + tie * 0.5;
  eq = Math.max(0, Math.min(1, eq - oppAggro * cfg[0] + (Math.random() - 0.5) * cfg[2]));
  const maxR = Math.min(5, myChips - toCall, oppChips);
  if (toCall > 0) {
    const odds = toCall / (pot + toCall);
    if (eq > 0.72 && raisesLeft > 0 && maxR > 0) return { a: 'raise', n: Math.max(1, Math.min(maxR, Math.round(eq * 5))) };
    if (eq >= odds - 0.03) return { a: 'call' };
    if (Math.random() < cfg[1] * 0.5 && raisesLeft > 0 && maxR > 0) return { a: 'raise', n: Math.min(maxR, 3) }; // bluff
    return { a: 'fold' };
  }
  if (raisesLeft > 0 && maxR > 0 && (eq > 0.6 || Math.random() < cfg[1])) return { a: 'raise', n: Math.max(1, Math.min(maxR, Math.round(1 + eq * 4))) };
  return { a: 'check' };
}
const ipCard = (v, cls = '') => `<div class="ipc ${cls}">${v == null ? '?' : v}</div>`;

GAMES.indianpoker = {
  title: 'Indiansk poker', skill: 'Bluff', duel: true,
  desc: 'Finalspelet från första säsongen av The Genius. Du ser Djävulens kort men inte ditt eget. Räkna kort, läs hans satsningar och bluffa. Lägger du dig med en 10:a kostar det 10 marker.',
  rounds: 3, opponents: 1, eliminate: 1,
  rule: 'Bäst av tre partier. Varje parti: 20 marker var, 10 händer (hela leken). Mest marker vinner. Lika i en hand gör att potten går vidare.',
  preview: () => `<div class="ipp">${ipCard(null, 'back')}${ipCard(7)}</div>`,

  async round(ctx) {
    const deck = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const used = [];
    let me = 20, dv = 20, carry = 0, aggro = 0;
    let firstMe = (ctx.round || 1) % 2 === 1;
    const log = [];
    ctx.clear();
    for (let hand = 1; hand <= 10 && me > 0 && dv > 0; hand++) {
      const pc = deck.pop(), ac = deck.pop();
      const put = { me: Math.min(1, me), dv: Math.min(1, dv) };
      me -= put.me; dv -= put.dv;
      let pot = put.me + put.dv + carry; carry = 0;
      let turn = firstMe ? 'me' : 'dv', raisesLeft = 3, acted = { me: false, dv: false }, folded = null, myRaises = 0;
      const paint = (msg, act) => {
        const toCall = put.dv - put.me;
        const maxR = Math.min(5, me - Math.max(0, toCall), dv + 0);
        ctx.stage.innerHTML = `<div class="ipw">
          <div class="bwscore"><span>Du <b>${me}</b></span><span>Hand ${hand} av 10 · pott <b>${pot}</b></span><span>Djävulen <b>${dv}</b></span></div>
          <div class="iptable"><div><p>Ditt kort</p>${ipCard(act === 'show' ? pc : null, act === 'show' ? '' : 'back')}</div><div><p>Djävulens kort</p>${ipCard(ac)}</div></div>
          <p class="target bwmsg">${msg}</p>
          ${act === true ? `<div class="ipact">
            ${toCall > 0 ? `<button class="btn" data-a="call">Syna ${toCall}</button>` : '<button class="btn" data-a="check">Checka</button>'}
            ${raisesLeft > 0 && maxR > 0 ? `<span class="iprs">Höj: ${[1, 2, 3, 4, 5].filter(n => n <= maxR).map(n => `<button class="chip" data-a="raise" data-n="${n}">+${n}</button>`).join('')}</span>` : ''}
            <button class="btn ghost" data-a="fold">Lägg dig</button></div>` : ''}
          <div class="ipused"><span>Spelade kort:</span> ${used.length ? used.slice().sort((a, b) => a - b).map(v => `<i>${v}</i>`).join('') : '<span>inga än</span>'}</div>
          <div class="bwlog">${log.slice(-3).map(l => `<div>${l}</div>`).join('')}</div></div>`;
      };
      const act = (who, a, n = 0) => {
        const other = who === 'me' ? 'dv' : 'me';
        const toCall = put[other] - put[who];
        const name = who === 'me' ? 'Du' : 'Djävulen';
        if (a === 'fold') { folded = who; return `${name} lägger sig.`; }
        if (a === 'check') { acted[who] = true; return `${name} checkar.`; }
        if (a === 'call') {
          const c = Math.min(toCall, who === 'me' ? me : dv);
          if (who === 'me') me -= c; else dv -= c;
          put[who] += c; pot += c; acted[who] = true; return `${name} synar ${c}.`;
        }
        const c = toCall + n;
        const pay = Math.min(c, who === 'me' ? me : dv);
        if (who === 'me') { me -= pay; myRaises++; } else dv -= pay;
        put[who] += pay; pot += pay; raisesLeft--; acted[who] = true; acted[other] = false;
        return `${name} höjer med ${n}.`;
      };
      let msg = firstMe ? 'Du börjar satsa.' : 'Djävulen börjar satsa.';
      for (let guard = 0; guard < 12; guard++) {
        if (folded) break;
        if (acted.me && acted.dv && put.me === put.dv) break;
        if ((me === 0 || dv === 0) && put.me === put.dv && (acted.me || acted.dv)) break;
        if (turn === 'me') {
          ctx.status('Din tur');
          const a = await new Promise(res => {
            paint(msg, true);
            ctx.stage.querySelectorAll('.ipact [data-a]').forEach(b => b.addEventListener('click', () => res({ a: b.dataset.a, n: +b.dataset.n || 0 })));
          });
          ctx.check();
          msg = act('me', a.a, a.n);
        } else {
          ctx.status('Djävulen funderar …');
          paint(msg, false);
          await ctx.wait(700);
          const d = ipAI({ vis: pc, seen: [...used, pc], toCall: put.me - put.dv, pot, raisesLeft, myChips: dv, oppChips: me, oppAggro: aggro + myRaises, level: ctx.level });
          msg = act('dv', d.a, d.n);
        }
        turn = turn === 'me' ? 'dv' : 'me';
      }
      aggro = aggro * 0.7 + myRaises * 0.3;
      let res;
      if (folded) {
        const winner = folded === 'me' ? 'dv' : 'me';
        if (winner === 'me') me += pot; else dv += pot;
        const foldCard = folded === 'me' ? pc : ac;
        let pen = '';
        if (foldCard === 10) {
          const p = Math.min(10, folded === 'me' ? me : dv);
          if (folded === 'me') { me -= p; dv += p; } else { dv -= p; me += p; }
          pen = ` Straff: ${folded === 'me' ? 'du' : 'Djävulen'} la sig med en 10:a och betalar ${p}.`;
        }
        res = `${folded === 'me' ? 'Du la dig' : 'Djävulen la sig'} – ${winner === 'me' ? 'du' : 'Djävulen'} tar ${pot}.${pen}`;
      } else if (pc > ac) { me += pot; res = `Ditt kort var ${pc}. Du vinner ${pot}!`; }
      else if (pc < ac) { dv += pot; res = `Ditt kort var ${pc}. Djävulen vinner ${pot}.`; }
      else { carry = pot; res = `Båda hade ${pc}. Potten (${pot}) går vidare.`; }
      ev('ip', { pc, ac, folded, me, dv, carry, total: me + dv + carry });
      used.push(pc, ac);
      log.push(`H${hand}: ${res}`);
      ctx.status(res);
      paint(res, 'show');
      const nb = document.createElement('button'); nb.className = 'btn nx'; nb.textContent = 'Nästa hand';
      $('.ipw', ctx.stage).insertBefore(nb, $('.ipused', ctx.stage));
      await Promise.race([ctx.click(nb), ctx.pause(9000)]);
      ctx.check();
      firstMe = !firstMe;
    }
    if (carry) { me += Math.floor(carry / 2); dv += carry - Math.floor(carry / 2); }
    const won = me > dv || (me === dv && false);
    return {
      score: won ? 1 : 0, max: 1,
      reveal: next => ctx.summary(`<h3 class="${won ? 'win' : 'lose'}">${won ? 'Du vann partiet' : me === dv ? 'Lika marker – räknas som förlust' : 'Djävulen vann partiet'}</h3><p>Du ${me} marker · Djävulen ${dv} marker.</p>`, next)
    };
  }
};
