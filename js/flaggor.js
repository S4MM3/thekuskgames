// Flaggorna – minnesspel. 10 flaggor visas en per sekund, tre varv (30 s).
// Efter 10 s visas 25 flaggor: 5 av de 10 visade + 20 lockflaggor. Markera upp till 5 (60 s). 1 poäng per rätt.

// Alla världens flaggor kommer från js/flagdata.js (flag-icons, MIT-licens).
const FIXNAME = { hk: 'Hongkong', mo: 'Macao', mm: 'Myanmar', ps: 'Palestina' };
// bq (Karibiska Nederländerna) har exakt samma flagga som Nederländerna och tas bort
const FLAGS = FLAGDATA.filter(d => d.k !== 'bq').map(d => ({ k: d.k, n: FIXNAME[d.k] || d.n, fams: new Set(d.f), s: d.s }));
// Flaggor som är (nästan) identiska får aldrig vara med i samma runda
const TWINS = { id: 'mc', mc: 'id', td: 'ro', ro: 'td' };

function flagSrc(f) { return f.uri || (f.uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(f.s)); }
function flagSVG(f) { return `<img src="${flagSrc(f)}" alt="" draggable="false">`; }
function preload(list) {
  return Promise.all(list.map(f => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = flagSrc(f); })));
}
// Hur lika två flaggor är, utifrån färgfamiljer (röd, vit, blå ...)
function flagSim(a, b) {
  let same = 0, diff = 0;
  for (const x of a.fams) b.fams.has(x) ? same++ : diff++;
  for (const x of b.fams) if (!a.fams.has(x)) diff++;
  return same - diff * 0.7;
}
// Väljer n flaggor utan tvillingpar
function pickFlags(pool, n, avoid = new Set()) {
  const out = [];
  for (const f of pool) {
    if (out.length >= n) break;
    if (avoid.has(f.k) || (TWINS[f.k] && avoid.has(TWINS[f.k]))) continue;
    out.push(f); avoid.add(f.k);
  }
  return out;
}

GAMES.flaggor = {
  title: 'Flaggorna', skill: 'Minne',
  desc: 'Tio flaggor blinkar förbi, en per sekund, tre varv. Sedan visas 25 flaggor där bara fem av dem fanns med, och resten är förvillande lika. Hitta de fem på 60 sekunder.',
  preview: () => flagPreview(),
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Tre rundor, max 5 poäng per runda. Lägst totalpoäng åker ut. Lika poäng ger förlängning.',

  async round(ctx) {
    // De senaste ~80 visade flaggorna (sparas mellan matcher) väljs inte som svar igen direkt
    const recent = store.get('recentFlags', []);
    const shown = pickFlags(shuffle(FLAGS.filter(f => !recent.includes(f.k))), 10, new Set());
    store.set('recentFlags', recent.concat(shown.map(f => f.k)).slice(-80));
    const used = new Set(shown.map(f => f.k));
    const answers = shuffle(shown.slice()).slice(0, 5); // bara 5 av de 10 finns med
    // 20 lockflaggor: de som liknar de visade mest, med lite slump
    const ranked = FLAGS.filter(f => !used.has(f.k))
      .map(f => ({ f, s: Math.max(...shown.map(x => flagSim(f, x))) + Math.random() * 2.5 }))
      .sort((a, b) => b.s - a.s).map(o => o.f);
    const decoys = pickFlags(ranked, 20, used);
    const grid = shuffle(answers.concat(decoys));
    dbg('__ans', grid.map((f, i) => answers.includes(f) ? i : -1).filter(i => i >= 0));
    ctx.stage.innerHTML = '<div class="blank"><p>Laddar flaggor…</p></div>';
    await preload(shown.concat(decoys));
    ctx.check();

    // 1. Memorera
    ctx.stage.innerHTML = `<div class="fshow"><div class="bigflag"></div><div class="dots">${'<i></i>'.repeat(10)}</div><p class="rinfo">Varv <b class="lap">1</b> av 3</p></div>`;
    const big = $('.bigflag', ctx.stage), dots = [...ctx.stage.querySelectorAll('.dots i')], lap = $('.lap', ctx.stage);
    const t = ctx.timer(30, ctx.overtime ? 'Förlängning – memorera' : 'Memorera flaggorna');
    t.catch(() => {}); // avbryts den medan flaggorna visas hanteras det av ctx.wait nedan
    for (let rep = 0; rep < 3; rep++) {
      lap.textContent = rep + 1;
      for (let i = 0; i < 10; i++) {
        big.innerHTML = flagSVG(shown[i]);
        dots.forEach((d, j) => d.classList.toggle('on', j <= i));
        await ctx.wait(900);
        big.innerHTML = '';
        await ctx.wait(100);
      }
    }
    await t;

    // 2. Paus
    ctx.stage.innerHTML = `<div class="blank"><div><div class="big">…</div><p>Djävulen blandar korten.</p></div></div>`;
    await ctx.timer(10, 'Vänta');

    // 3. Välj
    const picked = new Set();
    let open = true;
    ctx.stage.innerHTML = `<div class="fgrid">${grid.map((f, i) => `<button class="fcell" data-i="${i}" aria-label="Flagga ${i + 1}">${flagSVG(f)}</button>`).join('')}</div>
      <div class="gbar"><span>Valda: <b class="cnt">0</b> / 5</span><button class="btn lock">Lås svar</button></div>`;
    const cnt = $('.cnt', ctx.stage);
    const cells = [...ctx.stage.querySelectorAll('.fcell')];
    cells.forEach(b => b.addEventListener('click', () => {
      if (!open) return;
      const i = +b.dataset.i;
      if (picked.has(i)) picked.delete(i); else if (picked.size < 5) picked.add(i);
      b.classList.toggle('sel', picked.has(i));
      cnt.textContent = picked.size;
    }));
    const stop = { done: false };
    $('.lock', ctx.stage).addEventListener('click', () => { stop.done = true; });
    await ctx.timer(60, 'Markera de 5 flaggor du såg', stop);
    open = false;

    let score = 0;
    picked.forEach(i => { if (answers.includes(grid[i])) score++; });
    return {
      score, max: 5,
      reveal: async (next) => {
        ctx.clear();
        ctx.status(`Du fick ${score} av 5`);
        cells.forEach((b, i) => {
          const was = answers.includes(grid[i]), sel = picked.has(i);
          b.disabled = true;
          b.classList.remove('sel');
          b.classList.add(sel ? (was ? 'hit' : 'miss') : (was ? 'was' : 'dim'));
          b.insertAdjacentHTML('beforeend', `<small>${esc(grid[i].n)}</small>`);
        });
        const bar = $('.gbar', ctx.stage);
        bar.innerHTML = `<span><b>${score}</b> rätt av 5</span><button class="btn">${esc(next)}</button>`;
        bar.insertAdjacentHTML('afterend', `<div class="legend"><span>Grön ram: rätt val</span><span>Röd ram: fel val</span><span>Streckad: visades men valdes inte</span></div>`);
        await ctx.click($('button', bar));
        ctx.check();
      }
    };
  }
};

// Liten förhandsvisning till startsidan
function flagPreview() {
  const pick = shuffle(FLAGS.slice()).slice(0, 5);
  return `<div class="fan">${pick.map((f, i) => flagSVG(f).replace('<img', `<img style="transform:translateX(${(i - 2) * 34}%) rotate(${(i - 2) * 8}deg)"`)).join('')}</div>`;
}
