// Startsida, svårighetsgrad och navigering (#flaggor, #skillnad)
{
  const hub = $('#hub'), play = $('#play');

  const renderHub = () => {
    $('#pv-flaggor').innerHTML = flagPreview();
    $('#pv-skillnad').innerHTML = scenePreview();
    const stats = store.get('stats', {});
    for (const k of Object.keys(GAMES)) {
      const el = $('#st-' + k);
      const s = stats[k];
      if (el) el.textContent = s ? `Överlevt ${s.survived} av ${s.played} · bästa total ${s.best}` : 'Inte spelat än';
    }
    const lvl = store.get('level', 'normal');
    document.querySelectorAll('.lvl button').forEach(b => b.setAttribute('aria-checked', b.dataset.l === lvl));
    updatePieces();
  };

  document.querySelectorAll('.lvl button').forEach(b => b.addEventListener('click', () => {
    store.set('level', b.dataset.l);
    renderHub();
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
    }
  };
  window.addEventListener('hashchange', route);
  route();
}
