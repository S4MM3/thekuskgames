// Ekvationsljuset – gissa den dolda ekvationen (8 tecken). Grönt = rätt plats, gult = finns på annan plats, rött = finns inte.

function evalExpr(e) {
  const t = e.match(/\d+|[+\-*/]/g);
  if (!t || t.join('') !== e || t.length % 2 === 0) return NaN;
  for (let i = 0; i < t.length; i++) if ((i % 2 === 0) !== /^\d+$/.test(t[i])) return NaN;
  const st = [+t[0]];
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i], n = +t[i + 1];
    if (op === '*') st.push(st.pop() * n);
    else if (op === '/') { const a = st.pop(); if (n === 0 || a % n) return NaN; st.push(a / n); }
    else st.push(op, n);
  }
  let v = st[0];
  for (let i = 1; i < st.length; i += 2) v = st[i] === '+' ? v + st[i + 1] : v - st[i + 1];
  return v;
}
function genEquation() {
  for (;;) {
    let left;
    if (Math.random() < 0.5) {
      const op = '+-*/'[ri(4)];
      let a = 1 + ri(99), b = 1 + ri(99);
      if (op === '*') b = 2 + ri(11);
      if (op === '/') { b = 2 + ri(11); a = b * (1 + ri(30)); }
      if (op === '-' && a < b) [a, b] = [b, a];
      left = `${a}${op}${b}`;
    } else {
      const ops = () => '+-*/'[ri(4)];
      left = `${1 + ri(20)}${ops()}${1 + ri(20)}${ops()}${1 + ri(20)}`;
    }
    const v = evalExpr(left);
    if (!Number.isInteger(v) || v < 0) continue;
    const s = `${left}=${v}`;
    if (s.length === 8) return s;
  }
}
function checkGuess(guess, ans) {
  const res = Array(8).fill('r'), left = {};
  for (let i = 0; i < 8; i++) if (guess[i] === ans[i]) res[i] = 'g'; else left[ans[i]] = (left[ans[i]] || 0) + 1;
  for (let i = 0; i < 8; i++) if (res[i] !== 'g' && left[guess[i]]) { res[i] = 'y'; left[guess[i]]--; }
  return res;
}
const SHOWCH = c => c === '*' ? '×' : c === '/' ? '÷' : c === '-' ? '−' : c;

GAMES.ekvation = {
  title: 'Ekvationsljuset', skill: 'Logik',
  desc: 'Knäck den dolda ekvationen på åtta tecken. Varje gissning ger grönt, gult eller rött ljus per ruta. Ju färre gissningar, desto fler poäng.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'En ekvation per runda, 6 gissningar och 3 minuter. Poäng: 7 minus antal gissningar.',
  preview: () => `<div class="eqp">${[...'12+35=47'].map((c, i) => `<span class="t ${'gyrgggyr'[i]}">${SHOWCH(c)}</span>`).join('')}</div>`,

  async round(ctx) {
    const ans = genEquation();
    dbg('__ans', ans);
    const rows = [];
    let cur = '', solved = false, msg = '';
    const keyState = {};
    ctx.stage.innerHTML = `<div class="eqw"><div class="eqrows"></div><p class="eqmsg"></p><div class="keys"></div></div>`;
    const rowsEl = $('.eqrows', ctx.stage), msgEl = $('.eqmsg', ctx.stage), keysEl = $('.keys', ctx.stage);
    const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '+', '-', '*', '/', '=', '⌫', 'Gissa'];
    const paint = () => {
      let h = '';
      for (let r = 0; r < 6; r++) {
        const g = rows[r];
        h += '<div class="eqrow">' + Array.from({ length: 8 }, (_, i) => {
          if (g) return `<span class="t ${g.res[i]}">${SHOWCH(g.s[i])}</span>`;
          if (r === rows.length) return `<span class="t cur">${cur[i] ? SHOWCH(cur[i]) : ''}</span>`;
          return '<span class="t"></span>';
        }).join('') + '</div>';
      }
      rowsEl.innerHTML = h;
      msgEl.textContent = msg;
      keysEl.innerHTML = KEYS.map(k => `<button class="k ${keyState[k] || ''} ${k.length > 1 ? 'wide' : ''}" data-k="${k}">${SHOWCH(k)}</button>`).join('');
    };
    const stop = { done: false };
    const press = k => {
      if (stop.done) return;
      msg = '';
      if (k === '⌫') cur = cur.slice(0, -1);
      else if (k === 'Gissa') {
        const parts = cur.split('=');
        if (cur.length !== 8) msg = 'Ekvationen måste ha 8 tecken.';
        else if (parts.length !== 2 || !/^\d+$/.test(parts[1])) msg = 'Exakt ett = och bara ett tal till höger.';
        else if (evalExpr(parts[0]) !== +parts[1]) msg = 'Det där stämmer inte matematiskt.';
        else {
          const res = checkGuess(cur, ans);
          rows.push({ s: cur, res });
          [...cur].forEach((c, i) => { const r = res[i], o = keyState[c]; if (r === 'g' || (r === 'y' && o !== 'g') || !o) keyState[c] = r; });
          if (cur === ans) { solved = true; stop.done = true; }
          else if (rows.length >= 6) stop.done = true;
          cur = '';
        }
      } else if (cur.length < 8) cur += k;
      paint();
    };
    keysEl.addEventListener('click', e => { const b = e.target.closest('.k'); if (b) press(b.dataset.k); });
    const onKey = e => {
      if (e.key === 'Enter') press('Gissa');
      else if (e.key === 'Backspace') press('⌫');
      else if (/^[0-9+\-*/=]$/.test(e.key)) press(e.key);
      else if (e.key === 'x' || e.key === 'X') press('*');
    };
    document.addEventListener('keydown', onKey);
    paint();
    try { await ctx.timer(180, 'Knäck ekvationen', stop); }
    finally { document.removeEventListener('keydown', onKey); }
    const score = solved ? 7 - rows.length : 0;
    return {
      score, max: 6,
      reveal: next => ctx.summary(`<div class="eqp">${[...ans].map(c => `<span class="t g">${SHOWCH(c)}</span>`).join('')}</div>
        <h3>${solved ? `Löst på ${rows.length} ${rows.length === 1 ? 'gissning' : 'gissningar'}` : 'Inte löst'}</h3><p>${score} poäng den här rundan.</p>`, next)
    };
  }
};
