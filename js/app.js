// Startsida (kort byggs från GAMES), filter, svårighetsgrad och navigering (#spelnamn)
{
  const hub = $('#hub'), play = $('#play');
  const SKILLS = ['Alla', 'Minne', 'Matte', 'Logik', 'Observation', 'Strategi', 'Bluff'];
  let filter = store.get('filter', 'Alla');
  if (!SKILLS.includes(filter)) filter = 'Alla';

  const renderHub = () => {
    const stats = store.get('stats', {});
    $('#chips').innerHTML = SKILLS.map(s => `<button class="chip ${s === filter ? 'on' : ''}" data-s="${s}" role="tab" aria-selected="${s === filter}">${s}</button>`).join('');
    const keys = Object.keys(GAMES).filter(k => filter === 'Alla' || GAMES[k].skill === filter);
    $('#cards').innerHTML = keys.map(k => {
      const g = GAMES[k], s = stats[k];
      return `<a class="card" href="#${k}">
        <div class="prev">${g.preview ? g.preview() : ''}</div>
        <div class="cbody">
          <span class="tag">${esc(g.skill || '')}</span>
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.desc || '')}</p>
          <p class="stat">${s ? `${g.duel ? 'Vunnit' : 'Överlevt'} ${s.survived} av ${s.played} · bästa ${s.best}` : 'Inte spelat än'}</p>
          <span class="btn">Spela</span>
        </div></a>`;
    }).join('') + '';
    // Träningslogg
    const hist = store.get('hist', []);
    const bySkill = {};
    hist.forEach(h => { const g = GAMES[h.k]; if (!g) return; const s = bySkill[g.skill] || (bySkill[g.skill] = { n: 0, w: 0 }); s.n++; if (h.w) s.w++; });
    const skills = SKILLS.slice(1);
    const fmtDate = t => { const d = new Date(t); return d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' }); };
    $('#logg').innerHTML = `<h2 class="sec">Din utveckling</h2>` + (hist.length ? `<div class="lgw">
      <div class="lgbars">${skills.map(s => { const v = bySkill[s]; const pct = v ? Math.round(v.w / v.n * 100) : 0; return `<div class="lgrow"><span>${s}</span><div class="lgbar"><i style="width:${pct}%"></i></div><b>${v ? pct + ' %' : '–'}</b><small>${v ? `${v.w} av ${v.n}` : 'inga matcher'}</small></div>`; }).join('')}</div>
      <div class="lglist"><h3>Senaste matcher</h3>${hist.slice(-8).reverse().map(h => `<div><span>${fmtDate(h.t)}</span><b>${esc(GAMES[h.k] ? GAMES[h.k].title : h.k)}</b><i class="${h.w ? 'win' : 'lose'}">${h.w ? 'Klarade' : 'Ute'} · ${h.s}</i></div>`).join('')}</div></div>
      <p class="seq">Staplarna visar hur ofta du klarar dig per färdighet. Sikta på över 75 % och höj sedan svårigheten.</p>`
      : '<p class="seq">Här syns din utveckling per färdighet när du har spelat några matcher.</p>');
    // Regler
    $('#reglist').innerHTML = Object.keys(GAMES).map(k => { const g = GAMES[k]; return `<details class="regd"><summary><span class="tag">${esc(g.skill)}</span> ${esc(g.title)}</summary><ol>${(g.how || []).map(h => `<li>${esc(h)}</li>`).join('')}</ol>${g.tip ? `<p class="tipbox"><b>Tips:</b> ${esc(g.tip)}</p>` : ''}<a class="btn" href="#${k}">Spela ${esc(g.title)}</a></details>`; }).join('');
    const lvl = store.get('level', 'normal');
    document.querySelectorAll('.lvl button').forEach(b => b.setAttribute('aria-checked', b.dataset.l === lvl));
    updatePieces();
  };

  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    filter = b.dataset.s; store.set('filter', filter); renderHub();
  });
  document.querySelectorAll('.lvl button').forEach(b => b.addEventListener('click', () => {
    store.set('level', b.dataset.l);
    renderHub();
  }));

  $('#rndbtn').addEventListener('click', () => randomGame(null));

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
      const target = key && document.getElementById(key);
      if (target) target.scrollIntoView(); else if (!key) window.scrollTo(0, 0);
    }
  };
  window.addEventListener('hashchange', route);
  route();
}
