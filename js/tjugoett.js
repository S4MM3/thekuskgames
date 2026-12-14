// Djävulens 21 (inspirerat av Hit, Stay). En åttasidig tärning bestämmer gränsen (17–24).
// Dra kort 1–10 och kom närmast gränsen utan att gå över. Satsa 1–3 marker innan korten delas ut.

const bustP = (sum, limit, deck) => deck.length ? deck.filter(v => sum + v > limit).length / deck.length : 1;

GAMES.tjugoett = {
  title: 'Djävulens 21', skill: 'Matte',
  desc: 'Inspirerat av Hit, Stay från säsong 3. En tärning bestämmer gränsen. Dra kort eller stanna, och räkna sannolikheten att spricka. Efter varje hand ser du hur stor risken faktiskt var.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Fyra händer per runda. Satsa 1–3 marker. Närmast gränsen utan att spricka tar potten (delas vid lika). Poäng = vinst i marker.',
  preview: () => `<div class="tjp"><span class="d8">6</span><span>→ gräns 22</span><div>${ipCard(9)}${ipCard(8)}${ipCard(4)}</div></div>`,

  async round(ctx) {
    const players = [{ name: 'Du', me: true }, ...ctx.opps.map(o => ({ name: o.name, p: o.p }))];
    players.forEach(p => p.net = 0);
    const meP = players[0];
    const deck = shuffle(Array.from({ length: 40 }, (_, i) => 1 + (i % 10)));
    // Dra ett kort – tar leken slut blandas en ny lek in (kort som ligger på bordet är kvar där)
    const draw = () => { if (!deck.length) deck.push(...shuffle(Array.from({ length: 40 }, (_, i) => 1 + (i % 10)))); return deck.pop(); };
    const notes = [];
    for (let hand = 1; hand <= 4; hand++) {
      if (deck.length < 16) deck.push(...shuffle(Array.from({ length: 40 }, (_, i) => 1 + (i % 10))));
      const d8 = 1 + ri(8), L = 16 + d8;
      players.forEach(p => { p.cards = []; p.done = false; p.bust = false; });
      const sum = p => p.cards.reduce((a, b) => a + b, 0);
      const paint = (msg, ctl) => {
        ctx.stage.innerHTML = `<div class="tjw">
          <div class="tjtop"><span class="d8">${d8}</span><span>Gräns: <b>${L}</b> · hand ${hand} av 4</span></div>
          <div class="tjseats">${players.map(p => `<div class="tjs ${p.bust ? 'out' : ''}"><b>${esc(p.name)}</b><span>insats ${p.bet || 0} · netto ${p.net >= 0 ? '+' : ''}${p.net}</span><div class="tjc">${p.cards.map((c, i) => p === meP || i > 0 || ctl === 'show' ? ipCard(c) : ipCard(null, 'back')).join('')}</div>${p === meP && p.cards.length ? `<span>Summa ${sum(p)}</span>` : ''}${p.bust ? '<span class="lose">Sprack</span>' : p.done ? '<span>Stannar</span>' : ''}</div>`).join('')}</div>
          <p class="target bwmsg">${msg}</p>
          ${ctl === 'bet' ? `<div class="actions" style="margin:0">${[1, 2, 3].map(n => `<button class="btn" data-b="${n}">Satsa ${n}</button>`).join('')}</div>` : ''}
          ${ctl === 'play' ? `<div class="actions" style="margin:0"><button class="btn" data-h="1">Dra kort</button><button class="btn ghost" data-h="0">Stanna</button></div>` : ''}
          <div class="ipused"><span>Kort kvar i leken:</span> ${deck.length}</div></div>`;
      };
      // insatser
      ctx.status('Satsa');
      meP.bet = await new Promise(res => { paint(`Tärningen visar ${d8}. Gränsen blir ${L}. Hur mycket satsar du?`, 'bet'); ctx.stage.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => res(+b.dataset.b))); });
      ctx.check();
      players.slice(1).forEach(p => { p.bet = 1 + (Math.random() < 0.5 ? ri(3) : (L >= 21 ? 1 : 0)); });
      players.forEach(p => { p.cards.push(draw(), draw()); if (sum(p) > L) p.bust = true; }); // två höga kort kan redan gå över gränsen
      // drag i tur
      for (const p of players) {
        while (!p.done && !p.bust) {
          if (p.me) {
            ctx.status('Dra eller stanna?');
            const h = await new Promise(res => { paint(`Din summa är ${sum(p)}. Dra eller stanna?`, 'play'); ctx.stage.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => res(+b.dataset.h))); });
            ctx.check();
            // verklig risk räknat på korten du inte kunde se (dolda kort + lek)
            const hidden = [...deck, ...players.filter(x => !x.me).map(x => x.cards[0])];
            const real = bustP(sum(p), L, hidden);
            notes.push(`Hand ${hand}: ${h ? 'drog' : 'stannade'} på ${sum(p)} (gräns ${L}) – risk att spricka ${Math.round(real * 100)} %`);
            if (h) { p.cards.push(draw()); if (sum(p) > L) p.bust = true; } else p.done = true;
          } else {
            // datorn: drar om risken är låg nog, anpassat efter hur långt ifrån gränsen den ligger
            const hidden = [...deck, meP.cards[0], ...players.filter(x => !x.me && x !== p).map(x => x.cards[0])];
            const risk = bustP(sum(p), L, hidden);
            const gap = L - sum(p);
            const thr = 0.35 + (p.p - 0.6) * 0.3 + (gap >= 5 ? 0.25 : 0);
            if (risk < thr && gap > 0) { p.cards.push(draw()); if (sum(p) > L) p.bust = true; }
            else p.done = true;
            paint(`${esc(p.name)} ${p.bust ? 'sprack!' : p.done ? 'stannar.' : 'drar ett kort.'}`, null);
            await ctx.wait(650);
          }
        }
      }
      // avräkning
      const pot = players.reduce((a, p) => a + p.bet, 0);
      const alive = players.filter(p => !p.bust);
      const top = alive.length ? Math.max(...alive.map(sum)) : -1;
      const win = alive.filter(p => sum(p) === top);
      players.forEach(p => p.net -= p.bet);
      win.forEach(p => p.net += pot / win.length);
      players.forEach(p => p.net = Math.round(p.net * 10) / 10);
      ev('tj', { L, d8, cards: players.map(p => p.cards.slice()), bust: players.map(p => p.bust), bets: players.map(p => p.bet), winners: win.map(p => players.indexOf(p)), pot });
      const msg = win.length ? `${win.map(p => esc(p.name)).join(' och ')} vinner potten (${pot}) med ${top}.` : 'Alla sprack – potten försvinner.';
      ctx.status(msg);
      paint(msg + (notes.length ? `<br><small>${notes.filter(n => n.startsWith('Hand ' + hand)).join('<br>')}</small>` : ''), 'show');
      const nb = document.createElement('button'); nb.className = 'btn nx'; nb.textContent = hand < 4 ? 'Nästa hand' : 'Klar';
      $('.tjw', ctx.stage).append(nb);
      await Promise.race([ctx.click(nb), ctx.pause(15000)]);
      ctx.check();
    }
    ctx.clear();
    return {
      score: meP.net, max: 0, others: players.slice(1).map(p => p.net),
      reveal: next => ctx.summary(`<h3 class="${meP.net > 0 ? 'win' : 'lose'}">Netto ${meP.net >= 0 ? '+' : ''}${meP.net} marker</h3><p class="seq">${notes.join('<br>')}</p>`, next)
    };
  }
};
