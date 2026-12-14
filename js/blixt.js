// Blixträkning – tal blinkar förbi ett i taget. Räkna ihop i huvudet och skriv summan.

GAMES.blixt = {
  title: 'Blixträkning', skill: 'Matte',
  desc: 'Tal blixtrar förbi på skärmen, plus och minus om vartannat. Håll summan i huvudet och skriv svaret. Det går snabbare för varje uppgift.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Tre uppgifter per runda med fler tal och högre tempo. Lägst totalpoäng åker ut.',
  preview: () => `<div class="flp"><span>+47</span><span>−18</span><span>+63</span></div>`,

  async round(ctx) {
    let score = 0;
    const r = ctx.round || 2;
    const plan = [[5 + r, 1100 - r * 60], [6 + r, 950 - r * 60], [7 + r, 850 - r * 60]];
    for (let i = 0; i < 3; i++) {
      const [count, ms] = plan[i];
      let sum = 0;
      const nums = [];
      for (let k = 0; k < count; k++) {
        let n = 10 + ri(90);
        if (k > 0 && Math.random() < 0.35 && sum - n >= 0) n = -n;
        sum += n; nums.push(n);
      }
      dbg('__ans', sum);
      ctx.stage.innerHTML = `<div class="flash"><p class="target">Uppgift ${i + 1} av 3 · ${count} tal</p><div class="fnum"></div></div>`;
      const fe = $('.fnum', ctx.stage);
      ctx.status('Räkna ihop');
      ctx.clear();
      await ctx.wait(800);
      for (const n of nums) {
        fe.textContent = (n < 0 ? '−' : '+') + Math.abs(n);
        fe.classList.toggle('neg', n < 0);
        await ctx.wait(ms - 150);
        fe.textContent = '';
        await ctx.wait(150);
      }
      ctx.stage.innerHTML = `<div class="flash"><p class="target">Vad blev summan?</p><div class="ansrow"><input class="num" inputmode="numeric" maxlength="4" placeholder="Summa" aria-label="Summa"><button class="btn">Svara</button></div></div>`;
      const v = await ctx.answer($('.num', ctx.stage), $('.ansrow .btn', ctx.stage), 15, 'Skriv summan');
      const ok = v !== '' && +v === sum;
      if (ok) score++;
      ctx.clear();
      ctx.status(ok ? 'Rätt!' : 'Fel');
      $('.flash', ctx.stage).innerHTML = `<p class="fb ${ok ? 'win' : 'lose'}">${ok ? 'Rätt' : 'Fel'} – summan var ${sum}. Du svarade ${esc(v || 'inget')}.</p><p class="seq">${nums.map(n => (n < 0 ? '−' : '+') + Math.abs(n)).join(' ')}</p>`;
      await ctx.wait(3500);
    }
    return { score, max: 3, reveal: next => ctx.summary(`<div class="big">${score}/3</div><p>rätta summor.</p>`, next) };
  }
};
