// Startsida: svårighetsgrad, spelrutor med logga, träningslogg och navigering (#spelnamn).
// Skriven så att en saknad del aldrig stoppar resten av sidan.
{
  const hub = $('#hub'), play = $('#play');
  const SKILLS = ['Alla', 'Minne', 'Matte', 'Logik', 'Observation', 'Strategi', 'Bluff'];
  let filter = store.get('filter', 'Alla');
  if (!SKILLS.includes(filter)) filter = 'Alla';
  const safe = (fn, fallback = '') => { try { return fn(); } catch (e) { console.error(e); return fallback; } };

  const renderTiles = () => {
    const cards = $('#cards'); if (!cards) return;
    const stats = store.get('stats', {});
    const keys = Object.keys(GAMES).filter(k => filter === 'Alla' || GAMES[k].skill === filter);
    cards.innerHTML = keys.map(k => {
      const g = GAMES[k], s = stats[k];
      return `<a class="gtile" href="#${k}" aria-label="Spela ${esc(g.title)}">
        <div class="glogo">${safe(() => g.preview ? g.preview() : '')}</div>
        <div class="gtxt"><span class="tag">${esc(g.skill || '')}</span><h3>${esc(g.title)}</h3>
        <small>${s ? `${g.duel ? 'Vunnit' : 'Klarat'} ${s.survived} av ${s.played}` : 'Inte spelat än'}</small></div></a>`;
    }).join('');
  };
  const renderChips = () => {
    const chips = $('#chips'); if (!chips) return;
    chips.innerHTML = SKILLS.map(s => `<button class="chip ${s === filter ? 'on' : ''}" data-s="${s}" role="tab" aria-selected="${s === filter}">${s}</button>`).join('');
  };
  const renderLog = () => {
    const box = $('#logg'); if (!box) return;
    const hist = store.get('hist', []);
    const bySkill = {};
    hist.forEach(h => { const g = GAMES[h.k]; if (!g) return; const s = bySkill[g.skill] || (bySkill[g.skill] = { n: 0, w: 0 }); s.n++; if (h.w) s.w++; });
    const fmtDate = t => { const d = new Date(t); return d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' }); };
    box.innerHTML = `<h2 class="sec">Din utveckling</h2>` + (hist.length ? `<div class="lgw">
      <div class="lgbars">${SKILLS.slice(1).map(s => { const v = bySkill[s]; const pct = v ? Math.round(v.w / v.n * 100) : 0; return `<div class="lgrow"><span>${s}</span><div class="lgbar"><i style="width:${pct}%"></i></div><b>${v ? pct + ' %' : '–'}</b><small>${v ? `${v.w} av ${v.n}` : 'inga matcher'}</small></div>`; }).join('')}</div>
      <div class="lglist"><h3>Senaste matcher</h3>${hist.slice(-8).reverse().map(h => `<div><span>${fmtDate(h.t)}</span><b>${esc(GAMES[h.k] ? GAMES[h.k].title : h.k)}</b><i class="${h.w ? 'win' : 'lose'}">${h.w ? 'Klarade' : 'Ute'} · ${h.s}</i></div>`).join('')}</div></div>`
      : '<p class="seq">Här syns hur det går per färdighet när du har spelat några matcher.</p>');
  };
  const renderLevel = () => {
    const lvl = store.get('level', 'normal');
    document.querySelectorAll('.lvl button').forEach(b => b.setAttribute('aria-checked', b.dataset.l === lvl));
  };
  const renderHub = () => {
    safe(renderLevel); safe(renderChips); safe(renderTiles); safe(renderLog); safe(updatePieces);
  };

  const chips = $('#chips');
  if (chips) chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    filter = b.dataset.s; store.set('filter', filter); renderChips(); renderTiles();
  });
  document.querySelectorAll('.lvl button').forEach(b => b.addEventListener('click', () => {
    store.set('level', b.dataset.l);
    renderLevel();
  }));

  const route = () => {
    const key = location.hash.slice(1);
    if (GAMES[key]) {
      hub.hidden = true; play.hidden = false;
      window.scrollTo(0, 0);
      runMatch(key);
    } else {
      RUN++; // avbryter en pågående match
      play.hidden = true; play.innerHTML = '';
      hub.hidden = false;
      renderHub();
      window.scrollTo(0, 0);
    }
  };
  window.addEventListener('hashchange', route);
  route();
}
