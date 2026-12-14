// Fem förändringar – memorera bilden (2 min), vänta 10 s, hitta upp till 5 förändringar (1 min).

const PAL = ['#d1121f', '#2f6fd6', '#2e9b57', '#e0a526', '#8e44ad', '#ef7d1a', '#e9e2d6', '#2a2630', '#17a2b8', '#ff5fa2'];
const light = c => ['#e9e2d6', '#e0a526'].includes(c);

function suit(v) {
  if (v === 0) return `<path d="M0,-34 C-4,-46 -22,-46 -22,-32 C-22,-20 -8,-14 0,-4 C8,-14 22,-20 22,-32 C22,-46 4,-46 0,-34Z" fill="#c4121c"/>`;
  if (v === 1) return `<polygon points="0,-50 18,-28 0,-6 -18,-28" fill="#c4121c"/>`;
  if (v === 2) return `<path d="M0,-50 C-8,-38 -24,-32 -24,-20 C-24,-10 -10,-8 -3,-14 L-8,-4 L8,-4 L3,-14 C10,-8 24,-10 24,-20 C24,-32 8,-38 0,-50Z" fill="#1b1b1f"/>`;
  return `<g fill="#1b1b1f"><circle cx="0" cy="-38" r="10"/><circle cx="-12" cy="-22" r="10"/><circle cx="12" cy="-22" r="10"/><polygon points="-4,-24 4,-24 9,-4 -9,-4"/></g>`;
}
const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];

// Varje föremål ritas med origo i mitten av sin nederkant. v = antal varianter, asym = kan speglas synligt.
const OBJ = {
  ljus: { v: 2, draw: (c, v) => `<rect x="-14" y="-92" width="28" height="92" rx="5" fill="${c}"/><rect x="-14" y="-92" width="9" height="92" rx="4" fill="#fff" opacity=".18"/><line x1="0" y1="-92" x2="0" y2="-103" stroke="#1b1b1f" stroke-width="3"/>${v ? '<ellipse cx="0" cy="-118" rx="10" ry="17" fill="#ffb21e"/><ellipse cx="0" cy="-113" rx="4" ry="8" fill="#fff4c2"/>' : ''}` },
  flaska: { v: 2, draw: (c, v) => `<rect x="-10" y="-104" width="20" height="34" fill="#c9d3d8" opacity=".55"/><rect x="-13" y="-116" width="26" height="15" rx="3" fill="#8a5a2b"/><circle cx="0" cy="-40" r="40" fill="#c9d3d8" opacity=".35"/>${v ? `<circle cx="0" cy="-40" r="35" fill="${c}"/>` : `<path d="M-35,-40 A35,35 0 0 0 35,-40 Z" fill="${c}"/>`}<ellipse cx="-14" cy="-56" rx="7" ry="11" fill="#fff" opacity=".5"/>` },
  bocker: { v: 3, draw: (c, v) => { const cols = [c, '#6b3b2a', '#33506e', '#5a6b3a'], w = [108, 94, 102, 86]; let s = ''; for (let i = 0; i < v + 2; i++) s += `<rect x="${-w[i] / 2}" y="${-(i + 1) * 22}" width="${w[i]}" height="21" rx="3" fill="${cols[i]}"/><rect x="${-w[i] / 2 + 6}" y="${-(i + 1) * 22 + 8}" width="${w[i] - 12}" height="4" fill="#f4efe6" opacity=".55"/>`; return s; } },
  kopp: { v: 2, asym: true, draw: (c, v) => `<path d="M32,-50 q24,2 20,22 q-4,14 -24,10" fill="none" stroke="${c}" stroke-width="9"/><path d="M-36,-64 L36,-64 L30,-8 Q28,0 20,0 L-20,0 Q-28,0 -30,-8 Z" fill="${c}"/><rect x="-36" y="-66" width="72" height="8" rx="3" fill="#fff" opacity=".25"/>${v ? '<path d="M-12,-74 q-8,-12 0,-24 q8,-12 0,-24 M12,-74 q-8,-12 0,-24 q8,-12 0,-24" stroke="#ddd" stroke-width="4" fill="none" opacity=".7"/>' : ''}` },
  klocka: { v: 4, draw: (c, v) => `<rect x="-34" y="-12" width="12" height="12" fill="${c}"/><rect x="22" y="-12" width="12" height="12" fill="${c}"/><circle cx="0" cy="-58" r="50" fill="${c}"/><circle cx="0" cy="-58" r="39" fill="#f4efe6"/><g stroke="#1b1b1f" stroke-linecap="round"><line x1="0" y1="-58" x2="0" y2="-88" stroke-width="4"/><line x1="0" y1="-58" x2="0" y2="-80" stroke-width="7" transform="rotate(${[90, 180, 225, 300][v]} 0 -58)"/></g><circle cx="0" cy="-58" r="5" fill="#1b1b1f"/>` },
  tarning: { v: 6, draw: (c, v) => `<rect x="-42" y="-84" width="84" height="84" rx="14" fill="${c}"/>${PIPS[v].map(([x, y]) => `<circle cx="${x * 22}" cy="${-42 + y * 22}" r="8" fill="${light(c) ? '#1b1b1f' : '#fff'}"/>`).join('')}` },
  apple: { v: 2, draw: (c, v) => `<circle cx="-15" cy="-40" r="34" fill="${c}"/><circle cx="15" cy="-40" r="34" fill="${c}"/><path d="M0,-70 q2,-14 8,-22" stroke="#5b3a1e" stroke-width="6" fill="none" stroke-linecap="round"/>${v ? '<path d="M8,-84 q22,-18 34,-4 q-18,14 -34,4z" fill="#2e9b57"/>' : ''}<ellipse cx="-22" cy="-52" rx="8" ry="12" fill="#fff" opacity=".35"/>` },
  svamp: { v: 3, draw: (c, v) => `<rect x="-16" y="-54" width="32" height="54" rx="10" fill="#efe6d6"/><path d="M-58,-48 Q-56,-118 0,-118 Q56,-118 58,-48 Z" fill="${c}"/>${[[-28, -74], [22, -88], [0, -100], [36, -64]].slice(0, v + 1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}` },
  timglas: { v: 2, draw: (c, v) => `<rect x="-38" y="-14" width="76" height="14" rx="3" fill="#6b3b2a"/><rect x="-38" y="-124" width="76" height="14" rx="3" fill="#6b3b2a"/><path d="M-28,-110 L28,-110 L4,-62 L28,-14 L-28,-14 L-4,-62 Z" fill="#c9d3d8" opacity=".35" stroke="#c9d3d8" stroke-width="3"/>${v ? `<path d="M-22,-106 L22,-106 L4,-70 L-4,-70 Z" fill="${c}"/>` : `<path d="M-24,-16 L24,-16 L8,-46 L-8,-46 Z" fill="${c}"/>`}` },
  krona: { v: 2, draw: (c, v) => `<polygon points="-52,0 52,0 56,-70 28,-38 0,-84 -28,-38 -56,-70" fill="${c}"/><rect x="-52" y="-18" width="104" height="18" fill="#000" opacity=".2"/>${(v ? [-30, 0, 30] : [0]).map(x => `<circle cx="${x}" cy="-9" r="7" fill="#fff" opacity=".9"/>`).join('')}` },
  kort: { v: 4, draw: (c, v) => `<rect x="-38" y="-108" width="76" height="106" rx="9" fill="#f7f3ea" stroke="${c}" stroke-width="7"/><g transform="translate(0,-28)">${suit(v)}</g>` },
  vaxt: { v: 3, asym: true, draw: (c, v) => `${[[-30, -50], [26, -40], [-6, -60], [40, -70]].slice(0, v + 2).map(([a, h], i) => `<ellipse cx="0" cy="${h}" rx="12" ry="${32 + i * 4}" fill="${i % 2 ? '#2e9b57' : '#3fb86b'}" transform="rotate(${a} 0 -50)"/>`).join('')}<path d="M-34,-52 L34,-52 L26,0 L-26,0 Z" fill="${c}"/><rect x="-38" y="-58" width="76" height="12" rx="3" fill="${c}"/>` },
  nyckel: { v: 2, asym: true, draw: (c, v) => `<circle cx="-34" cy="-24" r="20" fill="none" stroke="${c}" stroke-width="10"/><rect x="-16" y="-29" width="70" height="10" fill="${c}"/><rect x="36" y="-19" width="8" height="${v ? 16 : 10}" fill="${c}"/><rect x="48" y="-19" width="8" height="${v ? 10 : 18}" fill="${c}"/>` }
};
const TYPES = Object.keys(OBJ);
const SHELF = [210, 400, 590];
const COLX = [95, 237, 379, 521, 663, 805];
const CELLS = SHELF.flatMap((y, r) => COLX.map((x, c) => ({ id: r * 6 + c, x, y })));

function newItem(cell) {
  const t = TYPES[ri(TYPES.length)];
  return { cell, t, c: PAL[ri(PAL.length)], v: ri(OBJ[t].v), s: 0.88 + Math.random() * 0.16, f: Math.random() < 0.5, dx: ri(24) - 12 };
}
function makeScene() {
  const used = shuffle(CELLS.map(c => c.id)).slice(0, 14);
  return used.map(newItem);
}

let sid = 0;
function sceneSVG(items, overlay = '', cls = '') {
  const id = 'wp' + (++sid);
  const obj = items.map(o => {
    const c = CELLS[o.cell];
    return `<g transform="translate(${c.x + o.dx},${c.y}) scale(${(o.f && OBJ[o.t].asym ? -1 : 1) * o.s},${o.s})">${OBJ[o.t].draw(o.c, o.v)}</g>`;
  }).join('');
  const shelves = SHELF.map(y => `<rect x="18" y="${y}" width="864" height="18" fill="#5a3418"/><rect x="18" y="${y}" width="864" height="4" fill="#8a5a2b"/><path d="M60,${y + 18} l0,24 l22,-24 Z M840,${y + 18} l0,24 l-22,-24 Z" fill="#3e2310"/>`).join('');
  return `<svg class="scene ${cls}" viewBox="0 0 900 640" role="img" aria-label="Djävulens hylla">
    <defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#3a0d14"/><path d="M20,6 L26,20 L20,34 L14,20 Z" fill="#46121b"/></pattern></defs>
    <rect width="900" height="640" fill="url(#${id})"/>
    <rect x="0" y="618" width="900" height="22" fill="#1d0b0e"/>
    ${shelves}${obj}<g class="ov">${overlay}</g></svg>`;
}

const KLABEL = { farg: 'Ny färg', bort: 'Borta', ny: 'Ny sak', variant: 'Ändrad', storlek: 'Ny storlek', spegel: 'Speglad' };
function mutate(scene) {
  const n = Math.random() < 0.35 ? 4 : 5;
  const items = scene.map(o => ({ ...o }));
  const empty = shuffle(CELLS.map(c => c.id).filter(id => !scene.some(o => o.cell === id)));
  const kinds = ['farg', 'farg', 'bort', 'ny', 'variant', 'variant', 'storlek', 'spegel'];
  const changes = [], used = new Set(), count = {};
  for (let guard = 0; changes.length < n && guard < 200; guard++) {
    const k = kinds[ri(kinds.length)];
    if ((count[k] || 0) >= 2) continue;
    if (k === 'ny') {
      if (!empty.length) continue;
      const o = newItem(empty.pop());
      items.push(o); changes.push({ k, cell: o.cell, s: o.s });
    } else {
      const cand = shuffle(items.filter(o => !used.has(o.cell) && scene.some(s => s.cell === o.cell)
        && (k !== 'variant' || OBJ[o.t].v > 1) && (k !== 'spegel' || OBJ[o.t].asym)))[0];
      if (!cand) continue;
      const s0 = cand.s;
      if (k === 'farg') { const opts = PAL.filter(c => c !== cand.c); cand.c = opts[ri(opts.length)]; }
      if (k === 'bort') items.splice(items.indexOf(cand), 1);
      if (k === 'variant') cand.v = (cand.v + 1 + ri(OBJ[cand.t].v - 1)) % OBJ[cand.t].v;
      if (k === 'storlek') cand.s = s0 > 0.95 ? s0 * 0.66 : s0 * 1.34;
      if (k === 'spegel') cand.f = !cand.f;
      changes.push({ k, cell: cand.cell, s: Math.max(s0, cand.s) });
    }
    used.add(changes[changes.length - 1].cell);
    count[k] = (count[k] || 0) + 1;
  }
  changes.forEach(ch => { const c = CELLS[ch.cell]; ch.x = c.x; ch.y = c.y - 60 * ch.s; });
  return { items, changes };
}

function svgPoint(svg, e) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
const markSVG = m => `<g stroke="#fff" stroke-width="12" stroke-linecap="round"><path d="M${m.x - 22},${m.y - 22} L${m.x + 22},${m.y + 22} M${m.x + 22},${m.y - 22} L${m.x - 22},${m.y + 22}"/></g><g stroke="#e3242b" stroke-width="6" stroke-linecap="round"><path d="M${m.x - 22},${m.y - 22} L${m.x + 22},${m.y + 22} M${m.x + 22},${m.y - 22} L${m.x - 22},${m.y + 22}"/></g>`;

GAMES.skillnad = {
  title: 'Fem förändringar',
  rounds: 3, opponents: 5, eliminate: 2,
  rule: 'Tre rundor, upp till 5 förändringar per runda. De två med lägst totalpoäng åker ut. Lika poäng ger förlängning.',

  async round(ctx) {
    const orig = makeScene();
    const { items, changes } = mutate(orig);

    // 1. Memorera originalet
    ctx.stage.innerHTML = sceneSVG(orig) + `<div class="gbar"><span>Lägg allt på minnet.</span><button class="btn ready">Jag är redo</button></div>`;
    const stop = { done: false };
    $('.ready', ctx.stage).addEventListener('click', () => { stop.done = true; });
    await ctx.timer(120, ctx.overtime ? 'Förlängning – memorera bilden' : 'Memorera bilden', stop);

    // 2. Paus
    ctx.stage.innerHTML = `<div class="blank"><div><div class="big">…</div><p>Djävulen flyttar runt saker.</p></div></div>`;
    await ctx.timer(10, 'Vänta');

    // 3. Hitta förändringarna
    const marks = [];
    ctx.stage.innerHTML = sceneSVG(items, '', 'click') + `<div class="gbar"><span>Kryss: <b class="cnt">0</b> / 5 · klicka på ett kryss för att ta bort det</span><button class="btn lock">Lås svar</button></div>`;
    let svg = $('svg', ctx.stage);
    const cnt = $('.cnt', ctx.stage);
    const redraw = () => { $('.ov', svg).innerHTML = marks.map(markSVG).join(''); cnt.textContent = marks.length; };
    let open = true;
    svg.addEventListener('click', e => {
      if (!open) return;
      const p = svgPoint(svg, e);
      const near = marks.findIndex(m => Math.hypot(m.x - p.x, m.y - p.y) < 34);
      if (near >= 0) marks.splice(near, 1); else if (marks.length < 5) marks.push({ x: p.x, y: p.y });
      redraw();
    });
    const stop2 = { done: false };
    $('.lock', ctx.stage).addEventListener('click', () => { stop2.done = true; });
    await ctx.timer(60, 'Hitta förändringarna', stop2);
    open = false;

    // Poäng: varje förändring kan träffas av ett kryss inom räckhåll
    const free = marks.slice();
    changes.forEach(ch => {
      const i = free.findIndex(m => Math.hypot(m.x - ch.x, m.y - ch.y) < 78);
      ch.found = i >= 0;
      if (i >= 0) free.splice(i, 1);
    });
    const score = changes.filter(c => c.found).length;

    return {
      score, max: changes.length,
      reveal: async (next) => {
        ctx.clear();
        ctx.status(`Du hittade ${score} av ${changes.length}`);
        const ov = changes.map(ch => `<circle cx="${ch.x}" cy="${ch.y}" r="74" fill="none" stroke="${ch.found ? '#3ccf7a' : '#ff5050'}" stroke-width="7" ${ch.found ? '' : 'stroke-dasharray="16 10"'}/>
          <rect x="${ch.x - 62}" y="${ch.y + 52}" width="124" height="32" rx="16" fill="${ch.found ? '#3ccf7a' : '#ff5050'}"/>
          <text x="${ch.x}" y="${ch.y + 74}" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="19" fill="#0e0607">${KLABEL[ch.k]}</text>`).join('') + marks.map(markSVG).join('');
        let showOrig = false;
        const paint = () => {
          ctx.stage.innerHTML = sceneSVG(showOrig ? orig : items, ov) + `<div class="gbar"><span><b>${score}</b> av ${changes.length} hittade · visar ${showOrig ? 'originalet' : 'den ändrade bilden'}</span><span class="actions" style="margin:0"><button class="btn ghost tog">${showOrig ? 'Visa ändrad' : 'Visa original'}</button><button class="btn go">${esc(next)}</button></span></div>`;
          $('.tog', ctx.stage).addEventListener('click', () => { showOrig = !showOrig; paint(); });
        };
        paint();
        await new Promise(res => ctx.stage.addEventListener('click', e => { if (e.target.closest('.go')) res(); }));
        ctx.check();
      }
    };
  }
};

function scenePreview() { return sceneSVG(makeScene()); }
