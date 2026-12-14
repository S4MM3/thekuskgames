// Sekvensen – siffror visas en i taget. Skriv tillbaka dem, och sista uppgiften baklänges.

GAMES.sekvens = {
  title: 'Sekvensen', skill: 'Minne',
  desc: 'Siffror blinkar fram en i taget. Skriv tillbaka hela raden i rätt ordning. Sista uppgiften i varje runda ska skrivas baklänges.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Tre sekvenser per runda som blir längre för varje runda. Lägst totalpoäng åker ut.',
  preview: () => `<div class="flp sq"><span>7</span><span>2</span><span>9</span><span>4</span><span>1</span></div>`,

  async round(ctx) {
    let score = 0;
    const r = ctx.round || 2;
    const tasks = [[5 + r, false], [6 + r, false], [4 + r, true]];
    for (let i = 0; i < 3; i++) {
      const [len, back] = tasks[i];
      const d = [];
      while (d.length < len) { const x = ri(10); if (x !== d[d.length - 1]) d.push(x); }
      dbg('__ans', (back ? d.slice().reverse() : d).join(''));
      ctx.stage.innerHTML = `<div class="flash"><p class="target">Sekvens ${i + 1} av 3 · ${len} siffror${back ? ' · <b>baklänges</b>' : ''}</p><div class="fnum"></div></div>`;
      const fe = $('.fnum', ctx.stage);
      ctx.clear(); ctx.status('Memorera');
      await ctx.wait(900);
      for (const x of d) { fe.textContent = x; await ctx.wait(800); fe.textContent = ''; await ctx.wait(200); }
      ctx.stage.innerHTML = `<div class="flash"><p class="target">Skriv siffrorna${back ? ' <b>baklänges</b>' : ''}</p><div class="ansrow"><input class="num wide" inputmode="numeric" maxlength="14" placeholder="Siffror" aria-label="Siffror"><button class="btn">Svara</button></div></div>`;
      const v = (await ctx.answer($('.num', ctx.stage), $('.ansrow .btn', ctx.stage), 20, back ? 'Baklänges!' : 'Skriv sekvensen')).replace(/\D/g, '');
      const want = (back ? d.slice().reverse() : d).join('');
      const ok = v === want;
      if (ok) score++;
      ctx.clear(); ctx.status(ok ? 'Rätt!' : 'Fel');
      $('.flash', ctx.stage).innerHTML = `<p class="fb ${ok ? 'win' : 'lose'}">${ok ? 'Rätt' : 'Fel'} – rätt svar: <b>${want}</b>. Du skrev ${esc(v || 'inget')}.</p>`;
      await ctx.wait(3000);
    }
    return { score, max: 3, reveal: next => ctx.summary(`<div class="big">${score}/3</div><p>sekvenser rätt.</p>`, next) };
  }
};
