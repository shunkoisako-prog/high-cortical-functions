'use strict';
/* 脳の模式図（SVG）。領域ごとに data-r を付け、判定レベルで塗り分ける。
 * 基本図は「前方＝左」で描き、反対向きの図は左右反転して使う。
 */
const BRAIN = (() => {
  const COL = ['#F5F2FB', '#FCE0CF', '#F6B48F', '#EC8466', '#D64F6B'];
  const STK = ['#D8D0EA', '#EBC3AD', '#E29A76', '#D46A4E', '#B23655'];
  const CEREBRUM = 'M62,165 C50,110 95,48 190,40 C280,33 348,72 356,135 C360,170 350,198 330,210 C315,218 300,216 290,214 C268,226 245,240 215,244 C185,248 160,240 147,226 C138,216 133,206 130,198 C105,196 72,188 62,165 Z';

  // 外側面（前方＝左）
  const LAT = [
    ['cbl', 'p', 'M262,236 C270,215 330,205 352,222 C365,240 340,262 305,262 C280,262 258,252 262,236 Z', 'under'],
    ['ras', 'p', 'M228,236 C232,260 236,280 238,298 L262,298 C260,280 262,258 266,240 Z', 'under'],
    ['dlpfc', 'p', 'M20,20 L168,20 L162,128 L120,132 L20,142 Z'],
    ['ofc', 'p', 'M20,142 L120,132 L118,170 L138,186 L120,196 L20,205 Z'],
    ['pmc', 'p', 'M168,20 L230,20 L198,168 L178,160 L172,136 L162,128 Z'],
    ['broca', 'p', 'M120,132 L162,128 L172,136 L178,160 L168,174 L140,188 L118,170 Z'],
    [null, 'p', 'M230,20 L248,20 L215,166 L198,168 Z'],
    ['spl', 'p', 'M248,20 L345,35 L322,108 L270,110 L234,86 Z'],
    ['smg', 'p', 'M234,86 L270,110 L272,140 L250,153 L215,166 Z'],
    ['ang', 'p', 'M270,110 L322,108 L318,150 L282,160 L272,140 Z'],
    ['occ', 'p', 'M345,35 L390,50 L390,240 L300,214 L306,170 L318,150 L322,108 Z'],
    ['stg', 'p', 'M200,173 L250,153 L272,140 L282,160 L306,170 L292,188 L240,190 L205,192 Z'],
    ['atl', 'p', 'M110,196 L140,188 L170,181 L200,173 L205,192 L212,260 L110,260 Z'],
    ['itg', 'p', 'M205,192 L240,190 L292,188 L306,170 L300,214 L290,216 L262,260 L212,260 Z'],
  ];
  const LAT_OVER = [
    ['insula', 'e', [186, 170, 32, 10, -16]],
    ['af', 's', 'M160,158 C182,118 238,96 266,122 C282,138 272,162 252,174'],
  ];
  const LAT_LINES = ['M135,190 C170,178 210,168 250,152 L262,128', 'M230,22 C222,70 210,120 198,167', 'M168,24 C166,60 163,95 162,128'];
  const LAT_PT = { dlpfc: [100, 85], ofc: [80, 168], pmc: [196, 80], broca: [146, 156], insula: [190, 170], smg: [243, 128], ang: [296, 134], spl: [288, 72], stg: [258, 172], atl: [165, 218], itg: [262, 208], occ: [338, 165], af: [222, 108], cbl: [312, 242], ras: [247, 272] };

  // 内側面（前方＝左）
  const MED = [
    ['cbl', 'p', 'M255,225 C265,205 320,200 345,215 C360,235 335,265 300,265 C275,265 255,250 255,225 Z', 'under'],
    ['mpfc', 'p', 'M20,20 L150,20 L168,88 L130,102 L112,135 L125,166 L20,170 Z'],
    ['sma', 'p', 'M150,20 L218,20 L212,86 L168,88 Z'],
    [null, 'p', 'M218,20 L250,20 L246,84 L212,86 Z'],
    ['ofc', 'p', 'M20,170 L125,166 L150,180 L140,198 L20,205 Z'],
    [null, 'p', 'M250,20 L310,22 L300,80 L240,82 Z'],
    ['rsc', 'p', 'M240,82 L300,80 L314,140 L292,156 L268,146 L258,124 Z'],
    ['occ', 'p', 'M310,22 L390,40 L390,214 L332,206 L314,160 L314,140 L300,80 Z'],
    ['vot', 'p', 'M252,196 L314,160 L332,206 L300,218 L256,222 Z'],
    ['mtl', 'p', 'M160,196 C190,184 230,184 254,194 L256,226 C226,236 186,232 160,218 Z'],
    [null, 'p', 'M112,135 L130,102 L168,88 L212,86 L246,84 L258,124 L268,146 L292,156 L314,160 L252,196 L254,194 C230,184 190,184 160,196 L150,180 L125,166 Z'],
  ];
  const MED_OVER = [
    ['ras', 'p', 'M198,168 C204,210 214,250 224,298 L256,298 C250,258 246,218 242,172 Z'],
    ['cc_a', 'cc', 'a'],
    ['cc_p', 'cc', 'p'],
    ['thal', 'e', [214, 150, 30, 17, 0]],
    ['fornix', 's', 'M256,128 C232,116 196,118 178,134 C170,144 172,160 182,172'],
    ['fornix', 'c', [184, 177, 5]],
    ['bf', 'e', [156, 176, 15, 8, 0]],
  ];
  const CC = 'M128,150 C112,130 128,100 175,92 C215,86 255,90 280,103 C300,113 300,135 284,140 C272,143 266,132 258,124 C235,110 195,108 160,118 C145,123 140,135 146,148 Z';
  const MED_LINES = ['M310,150 C330,148 352,152 372,160'];
  const MED_PT = { mpfc: [70, 112], sma: [186, 52], ofc: [88, 184], cc_a: [172, 100], cc_p: [284, 122], thal: [214, 150], fornix: [178, 150], bf: [150, 188], mtl: [210, 212], rsc: [282, 96], occ: [350, 118], vot: [292, 204], ras: [226, 262], cbl: [308, 244] };

  // 水平断（放射線科表示：向かって左が患者の右）
  const AX = s => {
    const g = s === 'R' ? -1 : 1, x = d => 150 + g * d;
    return [
      ['dlpfc', 'p', `M${x(6)},10 L${x(140)},10 L${x(140)},92 L${x(6)},92 Z`],
      ['occ', 'p', `M${x(6)},262 L${x(140)},262 L${x(140)},330 L${x(6)},330 Z`],
      ['_v', 'e', [x(14), 122, 8, 26, -g * 6]],
      ['_v', 'e', [x(30), 232, 9, 18, g * 20]],
      ['caud', 'e', [x(30), 120, 10, 20, -g * 8]],
      ['bg', 'e', [x(62), 168, 18, 36, g * 4]],
      ['thal', 'e', [x(24), 192, 17, 24, 0]],
      ['insula', 'e', [x(92), 166, 6, 40, g * 2]],
    ];
  };
  const AX_PT = s => {
    const g = s === 'R' ? -1 : 1, x = d => 150 + g * d;
    return { dlpfc: [x(60), 58], occ: [x(55), 292], caud: [x(30), 120], bg: [x(62), 168], thal: [x(24), 192], insula: [x(100), 130], cc_a: [150, 80], cc_p: [150, 250] };
  };

  const ell = ([cx, cy, rx, ry, rot]) => `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}`;
  function shape([id, kind, d], lv, base, title) {
    const L = id && id[0] !== '_' ? lv(id) : 0;
    const fill = id === '_v' ? '#E2DEE8' : L ? COL[L] : base;
    const stroke = id === '_v' ? '#C9C3D3' : L ? STK[L] : STK[0];
    const attr = id && id[0] !== '_' ? ` data-r="${id}" class="rg${L ? ' hit' : ''}"` : '';
    const t = id && id[0] !== '_' ? `<title>${title(id)}</title>` : '';
    if (kind === 'p') return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1"${attr}>${t}</path>`;
    if (kind === 'e') return `<ellipse ${ell(d)} fill="${fill}" stroke="${L ? stroke : '#B9AEDA'}" stroke-width="${L ? 1.5 : 1.2}"${id === 'insula' && !L ? ' stroke-dasharray="3 2"' : ''}${attr}>${t}</ellipse>`;
    if (kind === 'c') return `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="${fill}" stroke="${L ? stroke : '#B9AEDA'}"${attr}>${t}</circle>`;
    if (kind === 's') return `<path d="${d}" fill="none" stroke="${L ? STK[L] : '#C9BFE6'}" stroke-width="${L ? 7 : 5}" stroke-linecap="round"${L ? '' : ' stroke-dasharray="5 4"'}${attr}>${t}</path>`;
    return '';
  }
  const mark = ([x, y], n, flip) => { const X = flip ? 400 - x : x; return `<g class="mk"><circle cx="${X}" cy="${y}" r="10"/><text x="${X}" y="${y + 4}">${n}</text></g>`; };

  /* view: latL latR medL medR axial / lev(id, side) → 0..4 / rank: {id: [順位, 側…]} / diffuse: 0..4 */
  function render(view, lev, rank, title, diffuse) {
    const base = diffuse >= 2 ? '#FBEEE6' : COL[0];
    if (view === 'axial') {
      const cort = ['R', 'L'].map(s => AX(s).slice(0, 2).map(it => shape(it, id => lev(id, s), base, id => title(id, s))).join('')).join('');
      const deep = ['R', 'L'].map(s => AX(s).slice(2).map(it => shape(it, id => lev(id, s), base, id => title(id, s))).join('')).join('');
      const sh = cort + `<ellipse cx="150" cy="168" rx="94" ry="128" fill="${base}" stroke="#D8D0EA"/>` + deep;
      const cc = ['cc_a', 'cc_p'].map(id => { const L = lev(id, 'L'); const d = id === 'cc_a' ? 'M122,98 C136,82 164,82 178,98' : 'M118,230 C136,250 164,250 182,230'; return `<path d="${d}" fill="none" stroke="${L ? STK[L] : '#C9BFE6'}" stroke-width="${L ? 11 : 9}" stroke-linecap="round" data-r="${id}" class="rg${L ? ' hit' : ''}"><title>${title(id, 'B')}</title></path>`; }).join('');
      const mk = ['R', 'L'].map(s => Object.entries(AX_PT(s)).filter(([id]) => rank[id] && lev(id, s) >= 2 && (s === 'R' || !id.startsWith('cc_'))).map(([id, p]) => mark(p, rank[id])).join('')).join('');
      return `<svg viewBox="0 0 300 336" class="brain"><defs><clipPath id="axc"><ellipse cx="150" cy="168" rx="112" ry="150"/></clipPath></defs>
        <ellipse cx="150" cy="168" rx="112" ry="150" fill="${base}" stroke="#8C7BC4" stroke-width="2"/>
        <g clip-path="url(#axc)">${sh.split('<!--core-->')[0]}</g><line x1="150" y1="22" x2="150" y2="314" stroke="#CFC6E6" stroke-dasharray="4 3"/>${cc}
        <ellipse cx="150" cy="168" rx="112" ry="150" fill="none" stroke="#8C7BC4" stroke-width="2"/>${mk}
        <text x="8" y="20" class="lb">右</text><text x="292" y="20" class="lb" text-anchor="end">左</text><text x="150" y="333" class="lb sm" text-anchor="middle">後</text><text x="150" y="9" class="lb sm" text-anchor="middle" dy="4">前</text></svg>`;
    }
    const side = view.endsWith('L') ? 'L' : 'R';
    const lat = view.startsWith('lat');
    // 左外側面・右内側面は前方＝左、それ以外は反転
    const flip = lat ? side === 'R' : side === 'L';
    const L = id => lev(id, MIDLINE_IDS.has(id) ? 'L' : side);
    const T = id => title(id, side);
    const parts = lat ? LAT : MED, over = lat ? LAT_OVER : MED_OVER, lines = lat ? LAT_LINES : MED_LINES, pts = lat ? LAT_PT : MED_PT;
    const under = parts.filter(p => p[3] === 'under').map(p => shape(p, L, base, T)).join('');
    const body = parts.filter(p => p[3] !== 'under').map(p => shape(p, L, base, T)).join('');
    const ov = over.map(p => {
      if (p[1] !== 'cc') return shape(p, L, base, T);
      const lv = L(p[0]);
      return `<path d="${CC}" clip-path="url(#cc${p[2]}${view})" fill="${lv ? COL[lv] : '#EDE8F6'}" stroke="${lv ? STK[lv] : '#B9AEDA'}" data-r="${p[0]}" class="rg${lv ? ' hit' : ''}"><title>${T(p[0])}</title></path>`;
    }).join('');
    const mk = Object.entries(pts).filter(([id]) => rank[id] && L(id) >= 2).map(([id, p]) => mark(p, rank[id], flip)).join('');
    const g = flip ? ' transform="translate(400,0) scale(-1,1)"' : '';
    return `<svg viewBox="30 28 350 274" class="brain"><defs><clipPath id="cl${view}"><path d="${CEREBRUM}"/></clipPath>
      <clipPath id="cca${view}"><rect x="0" y="0" width="238" height="300"/></clipPath><clipPath id="ccp${view}"><rect x="238" y="0" width="162" height="300"/></clipPath></defs>
      <g${g}>${under}<path d="${CEREBRUM}" fill="${base}"/><g clip-path="url(#cl${view})">${body}${lines.map(d => `<path d="${d}" fill="none" stroke="#B9AEDA" stroke-width="1.4"/>`).join('')}</g>
      <path d="${CEREBRUM}" fill="none" stroke="#8C7BC4" stroke-width="2"/>${ov}</g>${mk}
      <text x="${flip ? 374 : 36}" y="296" class="lb sm"${flip ? ' text-anchor="end"' : ''}>前</text><text x="${flip ? 36 : 374}" y="296" class="lb sm"${flip ? '' : ' text-anchor="end"'}>後</text></svg>`;
  }
  const MIDLINE_IDS = new Set(['cc_a', 'cc_p', 'ras']);
  return { render, COL, STK };
})();
