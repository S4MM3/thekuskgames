// Fem förändringar – memorera bilden (60 s), vänta 10 s, hitta upp till 5 förändringar (60 s).
// Varje runda slumpar en miljö (hylla, kyrkogård, akvarium), vilka saker som står var, färger och varianter.

const PAL = ['#d1121f', '#2f6fd6', '#2e9b57', '#e0a526', '#8e44ad', '#ef7d1a', '#e9e2d6', '#2a2630', '#17a2b8', '#ff5fa2'];
const SKY = ['#f4e7b0', '#ffd36b', '#e9e2d6', '#ff9a6b', '#9fd4ff', '#ff7ab6'];
const BRIGHT = ['#d1121f', '#2f6fd6', '#2e9b57', '#e0a526', '#8e44ad', '#ef7d1a', '#e9e2d6', '#17a2b8', '#ff5fa2'];
const STONE = ['#8a8f98', '#6d727c', '#a7a39a', '#6f8a68', '#7a6f8f', '#b39b7a'];
const CROWN = ['#2e9b57', '#3fb86b', '#ef7d1a', '#e0a526', '#d1121f', '#8e44ad'];
// Avstånd mellan två färger (0–441). Färgbyten kräver minst 140 så att de alltid syns.
const colDist = (a, b) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const [p, q] = [h(a), h(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const light = c => ['#e9e2d6', '#e0a526', '#f4e7b0', '#ffd36b', '#9fd4ff'].includes(c);

function starPoly(cx, cy, r, n = 5, inner = 0.45) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * inner : r;
    p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}
function suit(v) {
  if (v === 0) return `<path d="M0,-34 C-4,-46 -22,-46 -22,-32 C-22,-20 -8,-14 0,-4 C8,-14 22,-20 22,-32 C22,-46 4,-46 0,-34Z" fill="#c4121c"/>`;
  if (v === 1) return `<polygon points="0,-50 18,-28 0,-6 -18,-28" fill="#c4121c"/>`;
  if (v === 2) return `<path d="M0,-50 C-8,-38 -24,-32 -24,-20 C-24,-10 -10,-8 -3,-14 L-8,-4 L8,-4 L3,-14 C10,-8 24,-10 24,-20 C24,-32 8,-38 0,-50Z" fill="#1b1b1f"/>`;
  return `<g fill="#1b1b1f"><circle cx="0" cy="-38" r="10"/><circle cx="-12" cy="-22" r="10"/><circle cx="12" cy="-22" r="10"/><polygon points="-4,-24 4,-24 9,-4 -9,-4"/></g>`;
}
const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];

// Varje föremål ritas med origo i mitten av sin nederkant.
// z = var det får stå, v = antal varianter, asym = kan speglas synligt, pal = egna färger
const OBJ = {
  // ---- Hyllan ----
  ljus: { z: ['shelf'], v: 2, draw: (c, v) => `<rect x="-14" y="-92" width="28" height="92" rx="5" fill="${c}"/><rect x="-14" y="-92" width="9" height="92" rx="4" fill="#fff" opacity=".18"/><line x1="0" y1="-92" x2="0" y2="-103" stroke="#1b1b1f" stroke-width="3"/>${v ? '<ellipse cx="0" cy="-118" rx="10" ry="17" fill="#ffb21e"/><ellipse cx="0" cy="-113" rx="4" ry="8" fill="#fff4c2"/>' : ''}` },
  flaska: { z: ['shelf'], v: 2, draw: (c, v) => `<rect x="-10" y="-104" width="20" height="34" fill="#c9d3d8" opacity=".55"/><rect x="-13" y="-116" width="26" height="15" rx="3" fill="#8a5a2b"/><circle cx="0" cy="-40" r="40" fill="#c9d3d8" opacity=".35"/>${v ? `<circle cx="0" cy="-40" r="35" fill="${c}"/>` : `<path d="M-35,-40 A35,35 0 0 0 35,-40 Z" fill="${c}"/>`}<ellipse cx="-14" cy="-56" rx="7" ry="11" fill="#fff" opacity=".5"/>` },
  bocker: { z: ['shelf'], v: 3, draw: (c, v) => { const cols = [c, '#6b3b2a', '#33506e', '#5a6b3a'], w = [108, 94, 102, 86]; let s = ''; for (let i = 0; i < v + 2; i++) s += `<rect x="${-w[i] / 2}" y="${-(i + 1) * 22}" width="${w[i]}" height="21" rx="3" fill="${cols[i]}"/><rect x="${-w[i] / 2 + 6}" y="${-(i + 1) * 22 + 8}" width="${w[i] - 12}" height="4" fill="#f4efe6" opacity=".55"/>`; return s; } },
  kopp: { z: ['shelf'], v: 2, asym: true, draw: (c, v) => `<path d="M32,-50 q24,2 20,22 q-4,14 -24,10" fill="none" stroke="${c}" stroke-width="9"/><path d="M-36,-64 L36,-64 L30,-8 Q28,0 20,0 L-20,0 Q-28,0 -30,-8 Z" fill="${c}"/><rect x="-36" y="-66" width="72" height="8" rx="3" fill="#fff" opacity=".25"/>${v ? '<path d="M-12,-74 q-8,-12 0,-24 q8,-12 0,-24 M12,-74 q-8,-12 0,-24 q8,-12 0,-24" stroke="#ddd" stroke-width="4" fill="none" opacity=".7"/>' : ''}` },
  klocka: { z: ['shelf'], v: 4, draw: (c, v) => `<rect x="-34" y="-12" width="12" height="12" fill="${c}"/><rect x="22" y="-12" width="12" height="12" fill="${c}"/><circle cx="0" cy="-58" r="50" fill="${c}"/><circle cx="0" cy="-58" r="39" fill="#f4efe6"/><g stroke="#1b1b1f" stroke-linecap="round"><line x1="0" y1="-58" x2="0" y2="-88" stroke-width="4"/><line x1="0" y1="-58" x2="0" y2="-80" stroke-width="7" transform="rotate(${[90, 180, 225, 300][v]} 0 -58)"/></g><circle cx="0" cy="-58" r="5" fill="#1b1b1f"/>` },
  tarning: { z: ['shelf'], v: 6, draw: (c, v) => `<rect x="-42" y="-84" width="84" height="84" rx="14" fill="${c}"/>${PIPS[v].map(([x, y]) => `<circle cx="${x * 22}" cy="${-42 + y * 22}" r="8" fill="${light(c) ? '#1b1b1f' : '#fff'}"/>`).join('')}` },
  apple: { z: ['shelf'], v: 2, draw: (c, v) => `<circle cx="-15" cy="-40" r="34" fill="${c}"/><circle cx="15" cy="-40" r="34" fill="${c}"/><path d="M0,-70 q2,-14 8,-22" stroke="#5b3a1e" stroke-width="6" fill="none" stroke-linecap="round"/>${v ? '<path d="M8,-84 q22,-18 34,-4 q-18,14 -34,4z" fill="#2e9b57"/>' : ''}<ellipse cx="-22" cy="-52" rx="8" ry="12" fill="#fff" opacity=".35"/>` },
  svamp: { z: ['shelf', 'land'], v: 3, draw: (c, v) => `<rect x="-16" y="-54" width="32" height="54" rx="10" fill="#efe6d6"/><path d="M-58,-48 Q-56,-118 0,-118 Q56,-118 58,-48 Z" fill="${c}"/>${[[-28, -74], [22, -88], [0, -100], [36, -64]].slice(0, v + 1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}` },
  timglas: { z: ['shelf'], v: 2, draw: (c, v) => `<rect x="-38" y="-14" width="76" height="14" rx="3" fill="#6b3b2a"/><rect x="-38" y="-124" width="76" height="14" rx="3" fill="#6b3b2a"/><path d="M-28,-110 L28,-110 L4,-62 L28,-14 L-28,-14 L-4,-62 Z" fill="#c9d3d8" opacity=".35" stroke="#c9d3d8" stroke-width="3"/>${v ? `<path d="M-22,-106 L22,-106 L4,-70 L-4,-70 Z" fill="${c}"/>` : `<path d="M-24,-16 L24,-16 L8,-46 L-8,-46 Z" fill="${c}"/>`}` },
  krona: { z: ['shelf'], v: 2, draw: (c, v) => `<polygon points="-52,0 52,0 56,-70 28,-38 0,-84 -28,-38 -56,-70" fill="${c}"/><rect x="-52" y="-18" width="104" height="18" fill="#000" opacity=".2"/>${(v ? [-30, 0, 30] : [0]).map(x => `<circle cx="${x}" cy="-9" r="7" fill="#fff" opacity=".9"/>`).join('')}` },
  kort: { z: ['shelf'], v: 4, draw: (c, v) => `<rect x="-38" y="-108" width="76" height="106" rx="9" fill="#f7f3ea" stroke="${c}" stroke-width="7"/><g transform="translate(0,-28)">${suit(v)}</g>` },
  vaxt: { z: ['shelf'], v: 3, asym: true, draw: (c, v) => `${[[-30, -50], [26, -40], [-6, -60], [40, -70]].slice(0, v + 2).map(([a, h], i) => `<ellipse cx="0" cy="${h}" rx="12" ry="${32 + i * 4}" fill="${i % 2 ? '#2e9b57' : '#3fb86b'}" transform="rotate(${a} 0 -50)"/>`).join('')}<path d="M-34,-52 L34,-52 L26,0 L-26,0 Z" fill="${c}"/><rect x="-38" y="-58" width="76" height="12" rx="3" fill="${c}"/>` },
  nyckel: { z: ['shelf'], v: 2, asym: true, draw: (c, v) => `<circle cx="-34" cy="-24" r="20" fill="none" stroke="${c}" stroke-width="10"/><rect x="-16" y="-29" width="70" height="10" fill="${c}"/>${(v ? [28, 40, 52] : [36, 50]).map(x => `<rect x="${x - 4}" y="-19" width="9" height="16" fill="${c}"/>`).join('')}` },

  // ---- Natthimlen ----
  mane: { z: ['sky'], v: 2, pal: SKY, draw: (c, v) => v ? `<path d="M10,-97 A42,42 0 1 0 10,-13 A50,50 0 0 1 10,-97 Z" fill="${c}"/>` : `<circle cx="0" cy="-55" r="42" fill="${c}"/><circle cx="-12" cy="-66" r="8" fill="#000" opacity=".12"/><circle cx="14" cy="-44" r="6" fill="#000" opacity=".12"/>` },
  stjarna: { z: ['sky'], v: 2, pal: SKY, draw: (c, v) => `<polygon points="${starPoly(0, -55, 46, v ? 6 : 5)}" fill="${c}"/>` },
  moln: { z: ['sky'], v: 2, pal: SKY, draw: (c, v) => `${v ? '<g stroke="#6fb6ff" stroke-width="5" stroke-linecap="round"><line x1="-26" y1="-34" x2="-32" y2="-10"/><line x1="0" y1="-34" x2="-6" y2="-10"/><line x1="26" y1="-34" x2="20" y2="-10"/></g>' : ''}<g fill="${c}"><circle cx="-30" cy="-60" r="24"/><circle cx="0" cy="-76" r="32"/><circle cx="32" cy="-60" r="24"/><rect x="-54" y="-62" width="108" height="24" rx="12"/></g>` },
  fladdermus: { z: ['sky'], v: 2, pal: BRIGHT, draw: (c, v) => `<g fill="${c}">${v ? '<path d="M-10,-56 L-64,-40 L-50,-52 L-42,-36 L-28,-50 Z"/><path d="M10,-56 L64,-40 L50,-52 L42,-36 L28,-50 Z"/>' : '<path d="M-10,-60 L-62,-98 L-52,-72 L-40,-84 L-30,-58 Z"/><path d="M10,-60 L62,-98 L52,-72 L40,-84 L30,-58 Z"/>'}<ellipse cx="0" cy="-56" rx="13" ry="19"/><polygon points="-10,-70 -6,-84 -2,-72"/><polygon points="10,-70 6,-84 2,-72"/></g><circle cx="-5" cy="-62" r="3" fill="#ffd36b"/><circle cx="5" cy="-62" r="3" fill="#ffd36b"/>` },
  ballong: { z: ['sky'], v: 1, pal: BRIGHT, draw: (c) => `<path d="M0,-34 q16,12 0,24 q-12,10 4,22" stroke="#ddd" stroke-width="3" fill="none"/><ellipse cx="0" cy="-74" rx="30" ry="38" fill="${c}"/><polygon points="-6,-34 6,-34 0,-40" fill="${c}"/><ellipse cx="-11" cy="-88" rx="7" ry="12" fill="#fff" opacity=".35"/>` },

  // ---- Kyrkogården ----
  gran: { z: ['land'], v: 3, pal: BRIGHT, draw: (c, v) => `<rect x="-8" y="-20" width="16" height="20" fill="#5b3a1e"/><g fill="#1f6b3a"><polygon points="-50,-18 50,-18 0,-72"/><polygon points="-40,-50 40,-50 0,-102"/><polygon points="-28,-82 28,-82 0,-128"/></g>${[[-24, -30], [20, -40], [-12, -66], [14, -80]].slice(0, v + 2).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`).join('')}` },
  lovtrad: { z: ['land'], v: 2, pal: CROWN, draw: (c, v) => `<rect x="-9" y="-56" width="18" height="56" fill="#5b3a1e"/><g fill="${c}"><circle cx="0" cy="-96" r="36"/><circle cx="-30" cy="-74" r="26"/><circle cx="30" cy="-74" r="26"/></g>${v ? '<g fill="#fff"><circle cx="-14" cy="-100" r="6"/><circle cx="18" cy="-88" r="6"/><circle cx="-30" cy="-70" r="6"/><circle cx="30" cy="-66" r="6"/></g>' : ''}` },
  hus: { z: ['land'], v: 2, asym: true, draw: (c, v) => `<rect x="-44" y="-70" width="88" height="70" fill="${c}"/><polygon points="-56,-68 56,-68 0,-118" fill="#3a1a1a"/><rect x="10" y="-42" width="22" height="42" fill="#2a1a12"/><rect x="-32" y="-54" width="24" height="24" fill="${v ? '#ffd36b' : '#22303a'}" stroke="#2a1a12" stroke-width="3"/>` },
  pumpa: { z: ['land'], v: 2, pal: ['#ef7d1a', '#e0a526', '#d1121f', '#e9e2d6', '#2e9b57', '#8e44ad'], draw: (c, v) => `<rect x="-5" y="-84" width="10" height="16" rx="3" fill="#2e6b2a"/><g fill="${c}"><ellipse cx="-22" cy="-36" rx="26" ry="36"/><ellipse cx="22" cy="-36" rx="26" ry="36"/><ellipse cx="0" cy="-36" rx="26" ry="38"/></g>${v ? '<g fill="#2a0f05"><polygon points="-24,-50 -10,-50 -17,-62"/><polygon points="24,-50 10,-50 17,-62"/><path d="M-24,-28 L24,-28 L16,-16 L8,-22 L0,-14 L-8,-22 L-16,-16 Z"/></g>' : ''}` },
  lykta: { z: ['land'], v: 2, pal: BRIGHT, draw: (c, v) => `<rect x="-5" y="-84" width="10" height="84" fill="#222"/><rect x="-18" y="-6" width="36" height="6" fill="#222"/><rect x="-17" y="-118" width="34" height="34" rx="4" fill="${v ? '#ffd36b' : '#3a3f4a'}" stroke="${c}" stroke-width="5"/>${v ? '<circle cx="0" cy="-101" r="30" fill="#ffd36b" opacity=".22"/>' : ''}<polygon points="-24,-118 24,-118 0,-134" fill="${c}"/>` },
  gravsten: { z: ['land'], v: 2, pal: STONE, draw: (c, v) => `<path d="M-36,0 L-36,-62 A36,36 0 0 1 36,-62 L36,0 Z" fill="${c}"/><rect x="-44" y="-8" width="88" height="8" fill="#3a3a3a"/>${v ? '<text x="0" y="-48" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22" fill="#2a2a2a">RIP</text>' : '<g fill="#2a2a2a"><rect x="-4" y="-84" width="8" height="52"/><rect x="-18" y="-72" width="36" height="8"/></g>'}` },
  blomma: { z: ['land'], v: 2, pal: BRIGHT, draw: (c, v) => `<path d="M0,0 L0,-62" stroke="#2e9b57" stroke-width="6"/><ellipse cx="-17" cy="-24" rx="18" ry="8" fill="#3fb86b" transform="rotate(-30 -17 -24)"/>${v ? '<ellipse cx="17" cy="-40" rx="18" ry="8" fill="#3fb86b" transform="rotate(30 17 -40)"/>' : ''}<g fill="${c}">${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 17).toFixed(1)}" cy="${(-78 + Math.sin(a * Math.PI / 180) * 17).toFixed(1)}" r="12"/>`).join('')}</g><circle cx="0" cy="-78" r="10" fill="#ffd36b"/>` },

  // ---- Akvariet ----
  fisk: { z: ['swim'], v: 2, asym: true, pal: BRIGHT, draw: (c, v) => `<polygon points="38,-45 72,-72 72,-18" fill="${c}"/><ellipse cx="0" cy="-45" rx="46" ry="27" fill="${c}"/>${v ? '<path d="M-4,-68 q-6,23 0,46 M14,-66 q-6,21 0,42" stroke="#fff" stroke-width="6" opacity=".7" fill="none"/>' : ''}<circle cx="-26" cy="-52" r="7" fill="#fff"/><circle cx="-28" cy="-52" r="3.5" fill="#111"/>` },
  manet: { z: ['swim'], v: 2, pal: ['#ff7ab6', '#9fd4ff', '#e9e2d6', '#c38bff', '#ffd36b', '#ff9a6b'], draw: (c, v) => `<g stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round">${(v ? [-24, -12, 0, 12, 24] : [-18, 0, 18]).map(x => `<path d="M${x},-62 q-8,12 0,24 q8,12 0,24 q-6,8 0,14"/>`).join('')}</g><path d="M-38,-60 Q-38,-112 0,-112 Q38,-112 38,-60 Z" fill="${c}" opacity=".9"/>` },
  blasfisk: { z: ['swim'], v: 2, asym: true, pal: ['#e0a526', '#ef7d1a', '#e9e2d6', '#9fd4ff', '#ff7ab6', '#3fb86b'], draw: (c, v) => `<polygon points="30,-50 54,-66 54,-34" fill="${c}"/>${v ? `<g fill="${c}">${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; const x = Math.cos(a), y = Math.sin(a); return `<polygon points="${(x * 30 - y * 6).toFixed(1)},${(-50 + y * 30 + x * 6).toFixed(1)} ${(x * 30 + y * 6).toFixed(1)},${(-50 + y * 30 - x * 6).toFixed(1)} ${(x * 46).toFixed(1)},${(-50 + y * 46).toFixed(1)}"/>`; }).join('')}</g>` : ''}<circle cx="0" cy="-50" r="${v ? 36 : 28}" fill="${c}"/><circle cx="-14" cy="-58" r="8" fill="#fff"/><circle cx="-16" cy="-58" r="4" fill="#111"/><ellipse cx="-30" cy="-46" rx="5" ry="3" fill="#c4121c"/>` },
  blackfisk: { z: ['swim'], v: 2, pal: ['#d1121f', '#8e44ad', '#ff5fa2', '#ef7d1a', '#17a2b8', '#e0a526'], draw: (c, v) => `<g stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round">${[-30, -12, 12, 30].map(x => `<path d="M${x * 0.6},-56 q${x * 0.4},16 ${x * 0.5},30 q${x * 0.2},14 ${x > 0 ? 10 : -10},12"/>`).join('')}</g><ellipse cx="0" cy="-78" rx="34" ry="36" fill="${c}"/><circle cx="-12" cy="-74" r="7" fill="#fff"/><circle cx="12" cy="-74" r="7" fill="#fff"/><circle cx="-12" cy="-73" r="3.5" fill="#111"/><circle cx="12" cy="-73" r="3.5" fill="#111"/>${v ? '<g fill="#fff" opacity=".85"><circle cx="-16" cy="-98" r="7"/><circle cx="6" cy="-104" r="6"/><circle cx="22" cy="-90" r="7"/></g>' : ''}` },
  krabba: { z: ['sea'], v: 2, pal: ['#d1121f', '#ef7d1a', '#e0a526', '#8e44ad', '#2f6fd6', '#ff5fa2'], draw: (c, v) => { const cl = v ? [[-58, -26], [58, -26]] : [[-50, -62], [50, -62]]; return `<g stroke="${c}" stroke-width="6" stroke-linecap="round"><line x1="-30" y1="-20" x2="-48" y2="0"/><line x1="-20" y1="-16" x2="-32" y2="0"/><line x1="30" y1="-20" x2="48" y2="0"/><line x1="20" y1="-16" x2="32" y2="0"/><line x1="-30" y1="-34" x2="${cl[0][0]}" y2="${cl[0][1]}"/><line x1="30" y1="-34" x2="${cl[1][0]}" y2="${cl[1][1]}"/><line x1="-10" y1="-44" x2="-12" y2="-60"/><line x1="10" y1="-44" x2="12" y2="-60"/></g><ellipse cx="0" cy="-30" rx="40" ry="22" fill="${c}"/>${cl.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${c}"/>`).join('')}<circle cx="-12" cy="-62" r="6" fill="#fff"/><circle cx="12" cy="-62" r="6" fill="#fff"/><circle cx="-12" cy="-62" r="3" fill="#111"/><circle cx="12" cy="-62" r="3" fill="#111"/>`; } },
  snacka: { z: ['sea'], v: 1, asym: true, pal: ['#ff9a6b', '#e9e2d6', '#ff7ab6', '#e0a526', '#c38bff', '#9fd4ff'], draw: (c) => `<path d="M20,0 L52,0 L34,-30 Z" fill="${c}"/><circle cx="-4" cy="-38" r="38" fill="${c}"/><path d="M-4,-38 m0,-6 a6,6 0 1 1 -6,6 a12,12 0 0 1 12,-12 a18,18 0 0 1 18,18 a24,24 0 0 1 -24,24 a30,30 0 0 1 -30,-30" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="5"/>` },
  sjostjarna: { z: ['sea'], v: 2, pal: ['#ef7d1a', '#d1121f', '#ff5fa2', '#e0a526', '#8e44ad', '#2f6fd6'], draw: (c, v) => `<polygon points="${starPoly(0, -40, 46, 5, 0.5)}" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>${v ? '<g fill="#fff" opacity=".8"><circle cx="0" cy="-62" r="4"/><circle cx="-20" cy="-46" r="4"/><circle cx="20" cy="-46" r="4"/><circle cx="-12" cy="-24" r="4"/><circle cx="12" cy="-24" r="4"/></g>' : ''}` },
  sjogras: { z: ['sea'], v: 2, pal: ['#2e9b57', '#3fb86b', '#7fc241', '#ff7ab6', '#d1121f', '#e0a526'], draw: (c, v) => `<g stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round">${(v ? [-24, 0, 24] : [-14, 14]).map((x, i) => `<path d="M${x},0 q-14,-28 0,-54 q14,-26 ${i % 2 ? -4 : 4},-${50 + i * 10}"/>`).join('')}</g>` },
  kista: { z: ['sea'], v: 2, pal: ['#e0a526', '#c9d3d8', '#d1121f', '#2f6fd6', '#2e9b57', '#8e44ad'], draw: (c, v) => `<rect x="-46" y="-56" width="92" height="56" rx="4" fill="#7a4a24"/><rect x="-30" y="-56" width="10" height="56" fill="${c}"/><rect x="20" y="-56" width="10" height="56" fill="${c}"/>${v ? `<g fill="#ffd36b"><circle cx="-20" cy="-62" r="10"/><circle cx="0" cy="-66" r="10"/><circle cx="20" cy="-62" r="10"/><circle cx="-8" cy="-72" r="9"/><circle cx="12" cy="-74" r="9"/></g><path d="M-46,-60 L-58,-104 Q-10,-124 34,-104 L46,-60 Z" fill="#8a5a2b" opacity=".95"/>` : `<path d="M-46,-56 L-46,-70 Q0,-98 46,-70 L46,-56 Z" fill="#8a5a2b"/><rect x="-8" y="-66" width="16" height="18" rx="3" fill="${c}"/>`}` }
};
const TYPES = Object.keys(OBJ);

// Miljöer: rader med [zon, y för nederkanten]
const THEMES = [
  {
    name: 'Djävulens hylla', rows: [['shelf', 210], ['shelf', 400], ['shelf', 590]],
    bg: (id) => `<defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#3a0d14"/><path d="M20,6 L26,20 L20,34 L14,20 Z" fill="#46121b"/></pattern></defs>
      <rect width="900" height="640" fill="url(#${id})"/><rect x="0" y="618" width="900" height="22" fill="#1d0b0e"/>
      ${[210, 400, 590].map(y => `<rect x="18" y="${y}" width="864" height="18" fill="#5a3418"/><rect x="18" y="${y}" width="864" height="4" fill="#8a5a2b"/><path d="M60,${y + 18} l0,24 l22,-24 Z M840,${y + 18} l0,24 l-22,-24 Z" fill="#3e2310"/>`).join('')}`
  },
  {
    name: 'Kyrkogården i natt', rows: [['sky', 200], ['land', 400], ['land', 600]],
    bg: (id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1230"/><stop offset="1" stop-color="#3a1240"/></linearGradient></defs>
      <rect width="900" height="640" fill="url(#${id})"/>
      <g fill="#fff" opacity=".5">${[[40, 40], [160, 90], [300, 30], [420, 110], [560, 50], [700, 100], [850, 40], [90, 240], [480, 250], [820, 230], [250, 200], [640, 280]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>
      <path d="M0,402 Q140,380 300,398 T620,396 T900,400 L900,428 L0,428 Z" fill="#1d2a17"/>
      <path d="M0,602 Q200,588 450,600 T900,598 L900,640 L0,640 Z" fill="#16200f"/>`
  },
  {
    name: 'Akvariet', rows: [['swim', 210], ['swim', 400], ['sea', 600]],
    bg: (id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a6e"/><stop offset="1" stop-color="#062033"/></linearGradient></defs>
      <rect width="900" height="640" fill="url(#${id})"/>
      <g fill="#fff" opacity=".05"><polygon points="120,0 200,0 340,640 220,640"/><polygon points="520,0 580,0 700,640 610,640"/></g>
      <g fill="none" stroke="#bfe9ff" stroke-opacity=".35" stroke-width="2">${[[60, 300, 6], [70, 270, 4], [870, 200, 7], [860, 160, 4], [450, 120, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <path d="M0,600 Q150,588 300,598 T600,596 T900,600 L900,640 L0,640 Z" fill="#c9a66b"/>
      <rect x="4" y="4" width="892" height="632" rx="10" fill="none" stroke="#9fd4ff" stroke-opacity=".25" stroke-width="6"/>`
  }
];
const COLX = [95, 237, 379, 521, 663, 805];
const cellsOf = th => THEMES[th].rows.flatMap(([z, y], r) => COLX.map((x, c) => ({ id: r * 6 + c, x, y, z })));

function newItem(th, cell, avoid = []) {
  const c = cellsOf(th)[cell];
  let opts = TYPES.filter(t => OBJ[t].z.includes(c.z));
  const fresh = opts.filter(t => !avoid.includes(t));
  if (fresh.length) opts = fresh;
  const t = opts[ri(opts.length)], pal = OBJ[t].pal || PAL;
  return { cell, t, c: pal[ri(pal.length)], v: ri(OBJ[t].v), s: 0.86 + Math.random() * 0.18, f: Math.random() < 0.5, dx: ri(26) - 13 };
}
let lastTheme = -1;
function makeScene(th) {
  if (th == null) { do { th = ri(THEMES.length); } while (th === lastTheme && THEMES.length > 1); lastTheme = th; }
  const used = shuffle(cellsOf(th).map(c => c.id)).slice(0, 13 + ri(3));
  const items = [];
  used.forEach(cell => {
    // undvik för många av samma sak
    const counts = {}; items.forEach(o => counts[o.t] = (counts[o.t] || 0) + 1);
    items.push(newItem(th, cell, Object.keys(counts).filter(t => counts[t] >= 2)));
  });
  return { th, items };
}

let sid = 0;
function sceneSVG(scene, overlay = '', cls = '') {
  const id = 'sk' + (++sid), cells = cellsOf(scene.th);
  const obj = scene.items.map(o => {
    const c = cells[o.cell];
    return `<g transform="translate(${c.x + o.dx},${c.y}) scale(${(o.f && OBJ[o.t].asym ? -1 : 1) * o.s},${o.s})">${OBJ[o.t].draw(o.c, o.v)}</g>`;
  }).join('');
  return `<svg class="scene ${cls}" viewBox="0 0 900 640" role="img" aria-label="${esc(THEMES[scene.th].name)}">${THEMES[scene.th].bg(id)}${obj}<g class="ov">${overlay}</g></svg>`;
}

const KLABEL = { farg: 'Ny färg', bort: 'Borta', ny: 'Ny sak', byt: 'Utbytt', variant: 'Ändrad', storlek: 'Ny storlek', spegel: 'Speglad', flytt: 'Flyttad' };
function mutate(scene) {
  const th = scene.th, cells = cellsOf(th);
  const n = Math.random() < 0.3 ? 4 : 5;
  const items = scene.items.map(o => ({ ...o }));
  const empty = () => shuffle(cells.map(c => c.id).filter(id => !items.some(o => o.cell === id)));
  const kinds = ['farg', 'farg', 'bort', 'ny', 'byt', 'variant', 'variant', 'storlek', 'spegel', 'flytt'];
  const changes = [], used = new Set(), count = {};
  for (let guard = 0; changes.length < n && guard < 300; guard++) {
    const k = kinds[ri(kinds.length)];
    if ((count[k] || 0) >= 2) continue;
    if (k === 'ny') {
      const e = empty().filter(id => !used.has(id));
      if (!e.length) continue;
      const o = newItem(th, e[0]);
      items.push(o); changes.push({ k, cells: [o.cell], s: o.s });
    } else {
      const cand = shuffle(items.filter(o => !used.has(o.cell) && scene.items.some(s => s.cell === o.cell)
        && (k !== 'variant' || OBJ[o.t].v > 1) && (k !== 'spegel' || OBJ[o.t].asym)))[0];
      if (!cand) continue;
      const s0 = cand.s, from = cand.cell;
      if (k === 'flytt') {
        // flytta till en tom plats i samma zon
        const e = empty().filter(id => !used.has(id) && cells[id].z === cells[from].z);
        if (!e.length) continue;
        cand.cell = e[0];
        changes.push({ k, cells: [from, cand.cell], s: s0 });
        used.add(from); used.add(cand.cell); count[k] = (count[k] || 0) + 1;
        continue;
      }
      if (k === 'farg') {
        const pal = (OBJ[cand.t].pal || PAL).filter(c => colDist(c, cand.c) >= 140);
        if (!pal.length) continue; // inga tydligt annorlunda färger – välj en annan förändring
        cand.c = pal[ri(pal.length)];
      }
      if (k === 'bort') items.splice(items.indexOf(cand), 1);
      if (k === 'byt') { const o = newItem(th, from, [cand.t]); Object.assign(cand, { t: o.t, c: o.c, v: o.v }); }
      if (k === 'variant') cand.v = (cand.v + 1 + ri(OBJ[cand.t].v - 1)) % OBJ[cand.t].v;
      if (k === 'storlek') cand.s = s0 > 0.95 ? s0 * 0.64 : s0 * 1.34;
      if (k === 'spegel') cand.f = !cand.f;
      changes.push({ k, cells: [from], s: Math.max(s0, cand.s) });
    }
    changes[changes.length - 1].cells.forEach(c => used.add(c));
    count[k] = (count[k] || 0) + 1;
  }
  // En flytt räknas som en förändring, men båda platserna godkänns
  changes.forEach(ch => { ch.pts = ch.cells.map(id => ({ x: cells[id].x, y: cells[id].y - 58 * ch.s })); });
  return { scene: { th, items }, changes };
}

function svgPoint(svg, e) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
const markSVG = m => `<g stroke="#fff" stroke-width="12" stroke-linecap="round"><path d="M${m.x - 22},${m.y - 22} L${m.x + 22},${m.y + 22} M${m.x + 22},${m.y - 22} L${m.x - 22},${m.y + 22}"/></g><g stroke="#e3242b" stroke-width="6" stroke-linecap="round"><path d="M${m.x - 22},${m.y - 22} L${m.x + 22},${m.y + 22} M${m.x + 22},${m.y - 22} L${m.x - 22},${m.y + 22}"/></g>`;

GAMES.skillnad = {
  title: 'Fem förändringar', skill: 'Observation',
  desc: 'Tre miljöer: djävulens hylla, kyrkogården i natt och akvariet, och allt slumpas varje gång. Memorera bilden i en minut, och hitta sedan upp till fem förändringar.',
  preview: () => scenePreview(),
  rounds: 3, opponents: 5, eliminate: 2,
  rule: 'Tre rundor, upp till 5 förändringar per runda. De två med lägst totalpoäng åker ut. Lika poäng ger förlängning.',

  async round(ctx) {
    const orig = makeScene();
    const { scene: changed, changes } = mutate(orig);
    const place = THEMES[orig.th].name;
    dbg('__ans', changes.map(c => c.pts[c.pts.length - 1]));

    // 1. Memorera originalet
    ctx.stage.innerHTML = sceneSVG(orig) + `<div class="gbar"><span><b>${esc(place)}</b> · lägg allt på minnet.</span><button class="btn ready">Jag är redo</button></div>`;
    const stop = { done: false };
    $('.ready', ctx.stage).addEventListener('click', () => { stop.done = true; });
    await ctx.timer(60, ctx.overtime ? 'Förlängning – memorera bilden' : 'Memorera bilden', stop);

    // 2. Paus
    ctx.stage.innerHTML = `<div class="blank"><div><div class="big">…</div><p>Djävulen flyttar runt saker.</p></div></div>`;
    await ctx.timer(10, 'Vänta');

    // 3. Hitta förändringarna
    const marks = [];
    ctx.stage.innerHTML = sceneSVG(changed, '', 'click') + `<div class="gbar"><span>Kryss: <b class="cnt">0</b> / 5 · klicka på ett kryss för att ta bort det</span><button class="btn lock">Lås svar</button></div>`;
    const svg = $('svg', ctx.stage);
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
      const i = free.findIndex(m => ch.pts.some(p => Math.hypot(m.x - p.x, m.y - p.y) < 78));
      ch.found = i >= 0;
      if (i >= 0) free.splice(i, 1);
    });
    const score = changes.filter(c => c.found).length;

    return {
      score, max: changes.length,
      reveal: async (next) => {
        ctx.clear();
        ctx.status(`Du hittade ${score} av ${changes.length}`);
        const ov = changes.map(ch => {
          const col = ch.found ? '#3ccf7a' : '#ff5050', p = ch.pts[ch.pts.length - 1];
          return ch.pts.map(q => `<circle cx="${q.x}" cy="${q.y}" r="74" fill="none" stroke="${col}" stroke-width="7" ${ch.found ? '' : 'stroke-dasharray="16 10"'}/>`).join('')
            + (ch.pts.length > 1 ? `<line x1="${ch.pts[0].x}" y1="${ch.pts[0].y}" x2="${p.x}" y2="${p.y}" stroke="${col}" stroke-width="4" stroke-dasharray="8 8"/>` : '')
            + `<rect x="${p.x - 62}" y="${p.y + 52}" width="124" height="32" rx="16" fill="${col}"/><text x="${p.x}" y="${p.y + 74}" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="19" fill="#0e0607">${KLABEL[ch.k]}</text>`;
        }).join('') + marks.map(markSVG).join('');
        let showOrig = false;
        const paint = () => {
          ctx.stage.innerHTML = sceneSVG(showOrig ? orig : changed, ov) + `<div class="gbar"><span><b>${score}</b> av ${changes.length} hittade · visar ${showOrig ? 'originalet' : 'den ändrade bilden'}</span><span class="actions" style="margin:0"><button class="btn ghost tog">${showOrig ? 'Visa ändrad' : 'Visa original'}</button><button class="btn go">${esc(next)}</button></span></div>`;
          $('.tog', ctx.stage).addEventListener('click', () => { showOrig = !showOrig; paint(); });
        };
        paint();
        await new Promise(res => ctx.stage.addEventListener('click', e => { if (e.target.closest('.go')) res(); }));
        ctx.check();
      }
    };
  }
};

function scenePreview() { return sceneSVG(makeScene(0)); }
