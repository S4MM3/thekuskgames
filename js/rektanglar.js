// Räkna rektanglarna – hur många rektanglar i rutnätet har summan = målet? (en ruta räknas, tom ruta = 0)

function rectPuzzle(n) {
  for (;;) {
    const g = Array.from({ length: n * n }, () => Math.random() < 0.2 ? 0 : 1 + ri(9));
    const rects = [];
    for (let r1 = 0; r1 < n; r1++) for (let c1 = 0; c1 < n; c1++)
      for (let r2 = r1; r2 < n; r2++) for (let c2 = c1; c2 < n; c2++) {
        let s = 0;
        for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) s += g[r * n + c];
        rects.push({ r1, c1, r2, c2, s });
      }
    const T = rects[ri(rects.length)].s;
    if (T < 6 || T > 40) continue;
    const sol = rects.filter(x => x.s === T);
    if (sol.length < 2 || sol.length > 8) continue;
    return { n, g, T, sol };
  }
}
const HL = ['#3ccf7a', '#ffd36b', '#6fb6ff', '#ff7ab6', '#c38bff', '#ff9a6b', '#7fe3d4', '#ffffff'];
function rectGrid(p, show = false) {
  const cells = p.g.map(v => `<div class="nc">${v || ''}</div>`).join('');
  const hl = show ? p.sol.map((x, i) => `<div class="hl" style="left:${x.c1 / p.n * 100}%;top:${x.r1 / p.n * 100}%;width:${(x.c2 - x.c1 + 1) / p.n * 100}%;height:${(x.r2 - x.r1 + 1) / p.n * 100}%;outline-color:${HL[i % HL.length]};outline-offset:-${3 + i % 3 * 4}px"></div>`).join('') : '';
  return `<div class="ngrid" style="--n:${p.n}">${cells}${hl}</div>`;
}

GAMES.rektanglar = {
  title: 'Räkna rektanglarna', skill: 'Matte',
  desc: 'Hitta alla rektanglar i rutnätet vars siffror tillsammans blir målsumman. En enda ruta räknas också, och tomma rutor är noll.',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Tre pussel per runda, 40 s per pussel. Lägst totalpoäng åker ut.',
  preview: () => rectGrid({ n: 4, g: [3, 0, 5, 2, 7, 1, 4, 0, 2, 6, 0, 8, 1, 3, 9, 2], sol: [{ r1: 0, c1: 0, r2: 1, c2: 1 }, { r1: 1, c1: 2, r2: 2, c2: 3 }] }, true),

  async round(ctx) {
    let score = 0;
    const sizes = [4, 4, 5];
    for (let i = 0; i < 3; i++) {
      const p = rectPuzzle(sizes[i]);
      dbg('__ans', p.sol.length);
      ctx.stage.innerHTML = `<div class="rq"><p class="target">Mål: <b>${p.T}</b> · pussel ${i + 1} av 3</p>${rectGrid(p)}
        <div class="ansrow"><input class="num" inputmode="numeric" maxlength="2" placeholder="Antal" aria-label="Antal rektanglar"><button class="btn">Svara</button></div></div>`;
      const v = await ctx.answer($('.num', ctx.stage), $('.ansrow .btn', ctx.stage), 40, 'Hur många rektanglar blir ' + p.T + '?');
      const ok = v !== '' && +v === p.sol.length;
      if (ok) score++;
      ctx.clear();
      ctx.status(ok ? 'Rätt!' : 'Fel');
      $('.rq', ctx.stage).innerHTML = `<p class="target">Mål: <b>${p.T}</b></p>${rectGrid(p, true)}<p class="fb ${ok ? 'win' : 'lose'}">${ok ? 'Rätt' : 'Fel'} – det finns ${p.sol.length} st. Du svarade ${esc(v || 'inget')}.</p>`;
      await ctx.wait(3500);
    }
    return { score, max: 3, reveal: next => ctx.summary(`<div class="big">${score}/3</div><p>rätt den här rundan.</p>`, next) };
  }
};
