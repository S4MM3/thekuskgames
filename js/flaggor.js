// Flaggorna – minnesspel. 10 flaggor visas en per sekund, tre varv (30 s).
// Efter 10 s visas 25 flaggor. Markera upp till 5 av de 10. 1 poäng per rätt.

// t: v = lodräta ränder, h = vågräta ränder, x = nordiskt kors, c = cirkel, sw = schweiziskt kors
// w = bredder på ränderna, tri = [färg, bredd] triangel från vänster, star = [färg, cx, cy, r], ox = cirkelns x (0–1)
const F = (n, t, c, o = {}) => ({ n, t, c, ...o });
const FLAGS = [
  F('Frankrike', 'v', ['#0055A4', '#fff', '#EF4135']),
  F('Italien', 'v', ['#009246', '#fff', '#CE2B37']),
  F('Irland', 'v', ['#169B62', '#fff', '#FF883E']),
  F('Elfenbenskusten', 'v', ['#F77F00', '#fff', '#009E60']),
  F('Belgien', 'v', ['#000', '#FDDA24', '#EF3340']),
  F('Rumänien', 'v', ['#002B7F', '#FCD116', '#CE1126']),
  F('Tchad', 'v', ['#002664', '#FECB00', '#C60C30']),
  F('Mali', 'v', ['#14B53A', '#FCD116', '#CE1126']),
  F('Guinea', 'v', ['#CE1126', '#FCD116', '#009460']),
  F('Senegal', 'v', ['#00853F', '#FDEF42', '#E31B23'], { star: ['#00853F', 150, 100, 30] }),
  F('Kamerun', 'v', ['#007A5E', '#CE1126', '#FCD116'], { star: ['#FCD116', 150, 100, 30] }),
  F('Nigeria', 'v', ['#008751', '#fff', '#008751']),
  F('Peru', 'v', ['#D91023', '#fff', '#D91023']),
  F('Tyskland', 'h', ['#000', '#DD0000', '#FFCE00']),
  F('Nederländerna', 'h', ['#AE1C28', '#fff', '#21468B']),
  F('Luxemburg', 'h', ['#EA141D', '#fff', '#51ADDA']),
  F('Ryssland', 'h', ['#fff', '#0039A6', '#D52B1E']),
  F('Bulgarien', 'h', ['#fff', '#00966E', '#D62612']),
  F('Ungern', 'h', ['#CD2A3E', '#fff', '#436F4D']),
  F('Österrike', 'h', ['#C8102E', '#fff', '#C8102E']),
  F('Litauen', 'h', ['#FDB913', '#006A44', '#C1272D']),
  F('Estland', 'h', ['#0072CE', '#000', '#fff']),
  F('Armenien', 'h', ['#D90012', '#0033A0', '#F2A800']),
  F('Gabon', 'h', ['#009E60', '#FCD116', '#3A75C4']),
  F('Sierra Leone', 'h', ['#1EB53A', '#fff', '#0072C6']),
  F('Jemen', 'h', ['#CE1126', '#fff', '#000']),
  F('Polen', 'h', ['#fff', '#DC143C']),
  F('Indonesien', 'h', ['#CE1126', '#fff']),
  F('Ukraina', 'h', ['#0057B7', '#FFD700']),
  F('Colombia', 'h', ['#FCD116', '#003893', '#CE1126'], { w: [2, 1, 1] }),
  F('Bolivia', 'h', ['#D52B1E', '#F9E300', '#007934']),
  F('Lettland', 'h', ['#9E3039', '#fff', '#9E3039'], { w: [2, 1, 2] }),
  F('Thailand', 'h', ['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], { w: [1, 1, 2, 1, 1] }),
  F('Costa Rica', 'h', ['#002B7F', '#fff', '#CE1126', '#fff', '#002B7F'], { w: [1, 1, 2, 1, 1] }),
  F('Mauritius', 'h', ['#EA2839', '#1A206D', '#FFD500', '#00A551']),
  F('Argentina', 'h', ['#74ACDF', '#fff', '#74ACDF'], { star: ['#F6B40E', 150, 100, 20] }),
  F('Tjeckien', 'h', ['#fff', '#D7141A'], { tri: ['#11457E', 0.5] }),
  F('Filippinerna', 'h', ['#0038A8', '#CE1126'], { tri: ['#fff', 0.43], star: ['#FCD116', 45, 100, 18] }),
  F('Bahamas', 'h', ['#00778B', '#FFC72C', '#00778B'], { tri: ['#000', 0.4] }),
  F('Djibouti', 'h', ['#6AB2E7', '#12AD2B'], { tri: ['#fff', 0.45], star: ['#D7141A', 42, 100, 16] }),
  F('Kuba', 'h', ['#002A8F', '#fff', '#002A8F', '#fff', '#002A8F'], { tri: ['#CF142B', 0.45], star: ['#fff', 42, 100, 18] }),
  F('Sverige', 'x', ['#006AA7', '#FECC02']),
  F('Danmark', 'x', ['#C8102E', '#fff']),
  F('Norge', 'x', ['#BA0C2F', '#fff', '#00205B']),
  F('Finland', 'x', ['#fff', '#002F6C']),
  F('Island', 'x', ['#02529C', '#fff', '#DC1E35']),
  F('Färöarna', 'x', ['#fff', '#0065BD', '#EF303E']),
  F('Schweiz', 'sw', ['#DA291C', '#fff']),
  F('Japan', 'c', ['#fff', '#BC002D']),
  F('Bangladesh', 'c', ['#006A4E', '#F42A41'], { ox: 0.45 }),
  F('Palau', 'c', ['#4AADD6', '#FFDE00'], { ox: 0.42 }),
  F('Grönland', 'h', ['#fff', '#D00C33'], { disc: true }),
  F('Vietnam', 'c', ['#DA251D', '#DA251D'], { star: ['#FFFF00', 150, 100, 50] }),
  F('Somalia', 'c', ['#4189DD', '#4189DD'], { star: ['#fff', 150, 100, 46] })
];

function starPts(cx, cy, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r;
    p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}

function flagSVG(f) {
  const W = 300, H = 200;
  let s = '';
  const stripes = (vert) => {
    const w = f.w || f.c.map(() => 1), sum = w.reduce((a, b) => a + b, 0);
    let pos = 0;
    f.c.forEach((c, i) => {
      const len = (vert ? W : H) * w[i] / sum;
      s += vert ? `<rect x="${pos}" y="0" width="${len + 0.6}" height="${H}" fill="${c}"/>`
                : `<rect x="0" y="${pos}" width="${W}" height="${len + 0.6}" fill="${c}"/>`;
      pos += len;
    });
  };
  if (f.t === 'v') stripes(true);
  if (f.t === 'h') stripes(false);
  if (f.t === 'x') {
    s += `<rect width="${W}" height="${H}" fill="${f.c[0]}"/><rect x="94" y="0" width="38" height="${H}" fill="${f.c[1]}"/><rect x="0" y="80" width="${W}" height="40" fill="${f.c[1]}"/>`;
    if (f.c[2]) s += `<rect x="103" y="0" width="20" height="${H}" fill="${f.c[2]}"/><rect x="0" y="90" width="${W}" height="20" fill="${f.c[2]}"/>`;
  }
  if (f.t === 'c') s += `<rect width="${W}" height="${H}" fill="${f.c[0]}"/><circle cx="${W * (f.ox || 0.5)}" cy="100" r="60" fill="${f.c[1]}"/>`;
  if (f.t === 'sw') s += `<rect width="${W}" height="${H}" fill="${f.c[0]}"/><rect x="128" y="45" width="44" height="110" fill="${f.c[1]}"/><rect x="95" y="78" width="110" height="44" fill="${f.c[1]}"/>`;
  if (f.disc) s += `<path d="M50,100 A64,64 0 0 1 178,100 Z" fill="${f.c[1]}"/><path d="M50,100 A64,64 0 0 0 178,100 Z" fill="${f.c[0]}"/>`;
  if (f.tri) s += `<polygon points="0,0 ${W * f.tri[1]},100 0,${H}" fill="${f.tri[0]}"/>`;
  if (f.star) s += `<polygon points="${starPts(f.star[1], f.star[2], f.star[3])}" fill="${f.star[0]}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Flagga">${s}</svg>`;
}

// Färgfamilj för att välja förvillande lika "lockflaggor"
function fam(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (d < 0.15) return l > 0.6 ? 'vit' : 'svart';
  let hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + 360) % 360;
  if (hue < 20 || hue >= 330) return 'röd';
  if (hue < 42) return 'orange';
  if (hue < 70) return 'gul';
  if (hue < 175) return 'grön';
  if (hue < 265) return 'blå';
  return 'röd';
}
FLAGS.forEach(f => { f.fams = new Set([...f.c, ...(f.tri ? [f.tri[0]] : []), ...(f.star ? [f.star[0]] : [])].map(fam)); });
const flagSim = (a, b) => [...a.fams].filter(x => b.fams.has(x)).length + (a.t === b.t ? 1.2 : 0);

GAMES.flaggor = {
  title: 'Flaggorna',
  rounds: 3, opponents: 3, eliminate: 1,
  rule: 'Tre rundor, max 5 poäng per runda. Lägst totalpoäng åker ut. Lika poäng ger förlängning.',

  async round(ctx) {
    const pool = shuffle(FLAGS.slice());
    const shown = pool.slice(0, 10);
    const decoys = pool.slice(10)
      .map(f => ({ f, s: Math.max(...shown.map(x => flagSim(f, x))) + Math.random() * 1.5 }))
      .sort((a, b) => b.s - a.s).slice(0, 15).map(o => o.f);
    const grid = shuffle(shown.concat(decoys));

    // 1. Memorera
    ctx.stage.innerHTML = `<div class="fshow"><div class="bigflag"></div><div class="dots">${'<i></i>'.repeat(10)}</div><p class="rinfo">Varv <b class="lap">1</b> av 3</p></div>`;
    const big = $('.bigflag', ctx.stage), dots = [...ctx.stage.querySelectorAll('.dots i')], lap = $('.lap', ctx.stage);
    const t = ctx.timer(30, ctx.overtime ? 'Förlängning – memorera' : 'Memorera flaggorna');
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
    ctx.stage.innerHTML = `<div class="fgrid">${grid.map((f, i) => `<button class="fcell" data-i="${i}" aria-label="Flagga ${i + 1}">${flagSVG(f)}</button>`).join('')}</div>
      <div class="gbar"><span>Valda: <b class="cnt">0</b> / 5</span><button class="btn lock">Lås svar</button></div>`;
    const cnt = $('.cnt', ctx.stage);
    const cells = [...ctx.stage.querySelectorAll('.fcell')];
    cells.forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (picked.has(i)) picked.delete(i); else if (picked.size < 5) picked.add(i);
      b.classList.toggle('sel', picked.has(i));
      cnt.textContent = picked.size;
    }));
    const stop = { done: false };
    $('.lock', ctx.stage).addEventListener('click', () => { stop.done = true; });
    await ctx.timer(120, 'Markera 5 flaggor du såg');

    let score = 0;
    picked.forEach(i => { if (shown.includes(grid[i])) score++; });
    return {
      score, max: 5,
      reveal: async (next) => {
        ctx.clear();
        ctx.status(`Du fick ${score} av 5`);
        cells.forEach((b, i) => {
          const was = shown.includes(grid[i]), sel = picked.has(i);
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
  return `<div class="fan">${pick.map((f, i) => flagSVG(f).replace('<svg', `<svg style="transform:translateX(${(i - 2) * 34}%) rotate(${(i - 2) * 8}deg)"`)).join('')}</div>`;
}
