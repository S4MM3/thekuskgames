// Delad motor: hjälpfunktioner, sparning och matchupplägg (rundor, AI, eliminering, förlängning)
const $ = (s, r = document) => r.querySelector(s);
const ri = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const binom = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };

const store = {
  get(k, d) { try { const v = localStorage.getItem('ds_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ds_' + k, JSON.stringify(v)); } catch (e) {} }
};

const LEVELS = {
  latt: { label: 'Lätt', p: 0.42 },
  normal: { label: 'Normal', p: 0.6 },
  djavulsk: { label: 'Djävulsk', p: 0.8 }
};
const NAMES = ['Korpen', 'Malen', 'Asken', 'Svavel', 'Glöden', 'Skuggan', 'Nattfjäril', 'Liemannen'];

// Spel registrerar sig här: GAMES.namn = { title, rounds, opponents, eliminate, rule, round(ctx) }
const GAMES = {};

let RUN = 0; // ökar vid varje ny match / när man lämnar, så gamla timers avbryts
class Abort extends Error {}

function makeCtx(run, el) {
  const ctx = {
    run, stage: el.stage, overtime: false,
    check() { if (run !== RUN) throw new Abort(); },
    status(t) { el.status.textContent = t; },
    clear() { el.clock.textContent = ''; el.bar.style.width = '0'; },
    wait(ms) { return new Promise((res, rej) => setTimeout(() => run === RUN ? res() : rej(new Abort()), ms)); },
    // Nedräkning. stop = { done:false } kan sättas till true för att avsluta tidigt.
    timer(secs, label, stop) {
      el.status.textContent = label;
      const t0 = performance.now();
      return new Promise((res, rej) => {
        const tick = () => {
          if (run !== RUN) return rej(new Abort());
          const left = Math.max(0, secs - (performance.now() - t0) / 1000);
          el.bar.style.width = (left / secs * 100) + '%';
          el.bar.classList.toggle('low', left < 10);
          el.clock.textContent = Math.ceil(left) + ' s';
          if (left <= 0 || (stop && stop.done)) return res();
          setTimeout(tick, 100);
        };
        tick();
      });
    },
    click(btn) { return new Promise(res => btn.addEventListener('click', res, { once: true })); }
  };
  return ctx;
}

async function runMatch(key) {
  const game = GAMES[key];
  const run = ++RUN;
  const root = $('#play');
  const lvl = LEVELS[store.get('level', 'normal')] || LEVELS.normal;
  root.innerHTML = `
  <div class="wrap match">
    <div class="mhead">
      <a class="btn ghost" href="#">← Startsidan</a>
      <div><h2>${esc(game.title)}</h2><p class="rinfo"></p></div>
    </div>
    <div class="mgrid">
      <div class="arena">
        <div class="hud"><span class="status"></span><span class="clock"></span></div>
        <div class="barw"><div class="bar"></div></div>
        <div class="stage"></div>
      </div>
      <aside class="board">
        <h3>Ställning</h3>
        <table><thead></thead><tbody></tbody></table>
        <p class="note"></p>
        <p class="rule">${esc(game.rule)} Motståndare: ${esc(lvl.label)}.</p>
      </aside>
    </div>
  </div>`;
  const el = { stage: $('.stage', root), status: $('.status', root), bar: $('.bar', root), clock: $('.clock', root) };
  const ctx = makeCtx(run, el);
  const note = $('.note', root);
  const me = { name: 'Du', me: true, sc: [] };
  const players = [me, ...shuffle(NAMES.slice()).slice(0, game.opponents)
    .map(n => ({ name: n, sc: [], p: Math.min(0.95, lvl.p * (0.85 + Math.random() * 0.3)) }))];
  const tot = p => p.sc.reduce((a, b) => a + b, 0);

  const draw = (out = []) => {
    const heads = Array.from({ length: game.rounds }, (_, i) => `<th>R${i + 1}</th>`).join('');
    $('thead', root).innerHTML = `<tr><th>Spelare</th>${heads}<th>Tot</th></tr>`;
    $('tbody', root).innerHTML = players.slice().sort((a, b) => tot(b) - tot(a)).map(p => {
      const cells = Array.from({ length: game.rounds }, (_, i) => `<td>${p.sc[i] ?? '–'}</td>`).join('');
      return `<tr class="${p.me ? 'me' : ''} ${out.includes(p) ? 'out' : ''}"><td>${esc(p.name)}</td>${cells}<td class="tot">${tot(p)}</td></tr>`;
    }).join('');
  };
  draw();

  try {
    for (let r = 1; r <= game.rounds; r++) {
      $('.rinfo', root).textContent = `Runda ${r} av ${game.rounds}`;
      ctx.overtime = false;
      const res = await game.round(ctx);
      me.sc.push(res.score);
      players.filter(p => !p.me).forEach(p => p.sc.push(binom(res.max, p.p)));
      draw();
      await res.reveal(r < game.rounds ? 'Nästa runda' : 'Se resultatet');
    }

    // Eliminering med förlängning vid lika poäng
    let ot = 0;
    const decide = async (group, k, score) => {
      const s = group.slice().sort((a, b) => score(a) - score(b));
      const cut = score(s[k - 1]);
      const out = s.filter(p => score(p) < cut);
      const tied = s.filter(p => score(p) === cut);
      const left = k - out.length;
      if (tied.length === left) return out.concat(tied);
      ot++;
      const names = tied.map(p => p.name).join(', ');
      if (ot > 4) { note.textContent = 'Fortfarande lika – djävulen singlar slant.'; return out.concat(shuffle(tied).slice(0, left)); }
      const sc = new Map();
      if (tied.includes(me)) {
        $('.rinfo', root).textContent = `Förlängning ${ot} – ${names}`;
        note.textContent = `Lika poäng! Förlängning mellan ${names}.`;
        el.stage.innerHTML = `<div class="center"><div class="big">Förlängning</div><p>Du har lika poäng med ${esc(tied.filter(p => !p.me).map(p => p.name).join(', '))}. En extra runda avgör.</p><button class="btn">Kör</button></div>`;
        await ctx.click($('button', el.stage)); ctx.check();
        ctx.overtime = true;
        const res = await game.round(ctx);
        sc.set(me, res.score);
        tied.filter(p => !p.me).forEach(p => sc.set(p, binom(res.max, p.p)));
        note.textContent = 'Förlängning: ' + tied.map(p => `${p.name} ${sc.get(p)}`).join(' · ');
        await res.reveal('Fortsätt');
      } else {
        tied.forEach(p => sc.set(p, binom(5, p.p)));
        note.textContent = `Förlängning mellan ${names}: ` + tied.map(p => `${p.name} ${sc.get(p)}`).join(' · ');
      }
      return out.concat(await decide(tied, left, p => sc.get(p)));
    };
    const out = await decide(players, game.eliminate, tot);
    draw(out);
    ctx.clear();
    ctx.status('Matchen är slut');

    const survived = !out.includes(me);
    const stats = store.get('stats', {});
    const st = stats[key] || { played: 0, survived: 0, best: 0 };
    st.played++; if (survived) st.survived++;
    st.best = Math.max(st.best, tot(me));
    stats[key] = st; store.set('stats', stats);
    if (survived) store.set('pieces', store.get('pieces', 0) + 1);
    updatePieces();

    const place = players.slice().sort((a, b) => tot(b) - tot(a)).indexOf(me) + 1;
    el.stage.innerHTML = `<div class="center">
      <h3 class="verdict ${survived ? 'win' : 'lose'}">${survived ? 'Du överlevde exilen' : 'Du är eliminerad'}</h3>
      <p>${tot(me)} poäng totalt, plats ${place} av ${players.length}. Utslagna: ${esc(out.map(p => p.name).join(', '))}.</p>
      <p>${survived ? 'Du får 1 Piece.' : 'Djävulen skrattar. Försök igen.'}</p>
      <div class="actions"><button class="btn again">Spela igen</button><a class="btn ghost" href="#">Startsidan</a></div>
    </div>`;
    $('.again', el.stage).addEventListener('click', () => runMatch(key));
  } catch (e) {
    if (!(e instanceof Abort)) throw e;
  }
}

function updatePieces() { const e = $('#pc'); if (e) e.textContent = store.get('pieces', 0); }
