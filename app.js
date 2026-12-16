'use strict';
const { SHEETS, ITEMS, RNAME, analyze } = HBF;
const S = {};
let HAND = 'R';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TIER = { 1: ['①', 'スクリーニング（簡易）'], 2: ['②', 'ベッドサイド検査'], 3: ['③', '詳細検査（負荷の大きい検査）'] };
const SIDEJ = { L: '左', R: '右', B: '両側' };

/* ---------- 入力シート ---------- */
const chk = ([id, label, note]) =>
  `<label class="chk"><input type="checkbox" data-id="${id}"><span class="box"></span><span class="txt">${label}${note ? `<small>${note}</small>` : ''}</span></label>`;
function htmlSheet(i) {
  const [key, name, groups] = SHEETS[i];
  const next = SHEETS[i + 1];
  const body = groups.map(([tier, g, items], j) => `<div class="group tier${tier}" id="g_${key}${j}">
    <h3><span class="tier">${TIER[tier][0]} ${TIER[tier][1]}</span>${g}<span class="cnt" data-cnt="${key}${j}"></span></h3>${items.map(chk).join('')}</div>`).join('');
  return `<div class="band in">✎ 入力：${name}</div><p class="hint">異常があった所見のみチェックします。上から順に、簡易なスクリーニング → 負荷の大きい詳細検査の順に並んでいます。</p>${body}
    <div class="btns"><button class="btn" data-go="${next ? next[0] : 'res'}">${next ? next[1] + 'へ' : '結果を見る'} ▶</button></div>`;
}

/* ---------- 結果 ---------- */
const VIEWS = [['latL', '左半球 外側面'], ['latR', '右半球 外側面'], ['medL', '左半球 内側面'], ['medR', '右半球 内側面'], ['axial', '水平断（基底核・視床レベル）']];
function figs(R) {
  const map = Object.fromEntries(R.list.map(x => [x.id, x]));
  const lev = (id, s) => { const x = map[id]; if (!x) return 0; return s === 'B' ? x.level : s === 'L' ? x.lvL : x.lvR; };
  const rank = {};
  R.list.filter(x => x.level >= 2 && x.id !== 'diffuse').slice(0, 9).forEach((x, i) => { rank[x.id] = i + 1; });
  const title = (id, s) => `${RNAME[id]}${['cc_a', 'cc_p', 'ras'].includes(id) ? '' : `（${SIDEJ[s] || ''}）`}`;
  const dif = map.diffuse ? map.diffuse.level : 0;
  return `<div class="figs">${VIEWS.map(([v, t]) => `<figure class="fig ${v}"><figcaption>${t}</figcaption>${BRAIN.render(v, lev, rank, title, dif)}</figure>`).join('')}</div>
    <div class="legend"><span>関与の強さ</span>${[1, 2, 3, 4].map(l => `<i style="background:${BRAIN.COL[l]};border-color:${BRAIN.STK[l]}"></i>`).join('')}<span>弱 → 強</span><span class="num">①…候補順位</span></div>
    <p class="hint" id="rgname">図の領域をタップすると名称を表示します。</p>`;
}
function htmlRes(R) {
  let h = `<div class="band res">◎ 結果：推定される責任病巣</div>`;
  if (!R.n) h += `<div class="result"><p class="empty">各シートで所見をチェックすると、責任病巣の候補が脳の図に色で表示されます。</p></div>`;
  else {
    if (R.syn.length) h += `<div class="result hints"><h2>症候群・失語型の判定</h2><ul>${R.syn.map(s => `<li><b>${esc(s.name)}</b>：${esc(s.text)}</li>`).join('')}</ul></div>`;
    h += figs(R);
    const top = R.list.filter(x => x.level >= 2), rest = R.list.filter(x => x.level < 2);
    const li = (x, i) => `<li class="rk${x.level}"><div class="lvh"><span class="rkn">${i + 1}</span><b>${esc(x.name)}</b><span class="sd">${x.side}</span><span class="bar"><i style="width:${Math.round(x.rel * 100)}%;background:${BRAIN.STK[x.level]}"></i></span></div>
      <details><summary>根拠（${x.why.length}）</summary><ul class="why">${x.why.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details></li>`;
    h += `<div class="result"><h2>責任病巣の候補（関与の強い順）</h2><ol class="cand">${top.map(li).join('')}</ol>
      ${rest.length ? `<details><summary>関与の弱い領域（${rest.length}）</summary><ol class="cand" start="${top.length + 1}">${rest.map((x, i) => li(x, i + top.length)).join('')}</ol></details>` : ''}</div>`;
    if (R.list[0] && R.list[0].id === 'diffuse') h += `<p class="hint warn">全般性（びまん性）の障害が最も強く示唆されます。せん妄・代謝性脳症・てんかん発作後・変性疾患などを先に考え、局在徴候は意識・注意が回復してから再評価してください。</p>`;
  }
  h += `<div class="btns"><button class="btn" id="copy">結果をコピー</button><button class="btn sub" id="reset">すべてクリア</button></div>
  <div class="band set">⚙ 設定</div>
  <div class="setbox"><div class="qlabel">利き手（言語優位半球）</div>
    <div class="seg"><label><input type="radio" name="hand" value="R"${HAND === 'R' ? ' checked' : ''}><span>右利き<small>左半球優位</small></span></label>
    <label><input type="radio" name="hand" value="L"${HAND === 'L' ? ' checked' : ''}><span>左利き・交叉性<small>右半球優位と仮定</small></span></label></div>
    <p class="hint">左利きでも多くは左半球優位です。失語が右半球病変で生じている（交叉性失語）など、右半球優位が疑われる場合のみ切り替えてください。</p></div>
  <div class="notes"><ul>
    <li>所見ごとに「領域・側・重み」を割り当てた経験的なモデルです。色・順位は相対的な目安で、画像診断に代わるものではありません。</li>
    <li>失語型は「流暢性・聴理解・復唱」の組合せで自動判定します（チェックなし＝保たれていると扱います）。</li>
    <li>意識障害・せん妄下では、言語・記憶・視空間などの評価は二次的に障害されるため参考程度にしてください。</li>
    <li>図は模式図です。水平断は放射線科表示（向かって左が患者の右）です。</li>
    <li>主な参考：Heilman & Valenstein『Clinical Neuropsychology』、Kertesz『Localization in Neuropsychology』、石合純夫『高次脳機能障害学』、Blumenfeld『Neuroanatomy through Clinical Cases』。</li></ul></div>`;
  return h;
}
function textOut(R) {
  const L = [];
  SHEETS.forEach(([k, name, groups]) => {
    const f = groups.flatMap(g => g[2]).filter(([id]) => S[id]).map(x => x[1]);
    if (f.length) L.push(`【${name}】` + f.join('、'));
  });
  if (HAND === 'L') L.push('（右半球優位として判定）');
  if (R.syn.length) L.push('【症候群】' + R.syn.map(s => s.name).join('、'));
  L.push('【推定病巣】');
  R.list.filter(x => x.level >= 2).forEach((x, i) => L.push(`${i + 1}. ${x.name}（${x.side}）`));
  return L.join('\n');
}

/* ---------- 制御 ---------- */
const inputs = document.getElementById('inputs');
inputs.insertAdjacentHTML('beforeend', SHEETS.map((s, i) => `<section id="p-${s[0]}" class="panel">${htmlSheet(i)}</section>`).join(''));
const P = Object.fromEntries([...document.querySelectorAll('.panel')].map(el => [el.id.slice(2), el]));
const mini = document.getElementById('mini');
const tabs = [...document.querySelectorAll('#tabs button')];

function render() {
  const R = analyze(S, HAND);
  P.res.innerHTML = htmlRes(R);
  const top = R.list.filter(x => x.level >= 2);
  mini.innerHTML = top.length ? `推定病巣：${esc(top[0].name)}（${top[0].side}）${top.length > 1 ? ` ほか${top.length - 1}` : ''} ▶` : '所見をチェックすると推定病巣を表示 ▶';
  tabs.find(b => b.dataset.tab === 'res').textContent = top.length ? `結果${top.length}` : '結果';
  SHEETS.forEach(([k, , groups]) => {
    let tot = 0;
    groups.forEach(([, , items], j) => { const c = items.filter(([id]) => S[id]).length; tot += c; const el = document.querySelector(`[data-cnt="${k}${j}"]`); if (el) el.textContent = c ? c : ''; });
    tabs.find(b => b.dataset.tab === k).classList.toggle('has', tot > 0);
  });
  window.__R = R;
}
function show(k) {
  tabs.forEach(b => b.classList.toggle('active', b.dataset.tab === k));
  Object.entries(P).forEach(([key, el]) => el.classList.toggle('active', key === k));
  document.body.dataset.tab = k;
  const t = tabs.find(b => b.dataset.tab === k);
  if (t && t.scrollIntoView) t.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  window.scrollTo(0, 0);
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 1600);
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'hand') { HAND = t.value; render(); return; }
  if (t.type === 'checkbox' && t.dataset.id) { if (t.checked) S[t.dataset.id] = true; else delete S[t.dataset.id]; render(); }
});
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) { show(go.dataset.go); return; }
  if (e.target.closest('#mini')) { show('res'); return; }
  const rg = e.target.closest('.rg');
  if (rg) { const n = document.getElementById('rgname'); const tt = rg.querySelector('title'); if (n && tt) n.textContent = '▶ ' + tt.textContent; return; }
  if (e.target.id === 'copy') {
    const txt = textOut(window.__R);
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('コピーしました'), () => { prompt('コピーしてください', txt); });
  }
  if (e.target.id === 'reset') {
    if (!confirm('入力をすべてクリアしますか？')) return;
    Object.keys(S).forEach(k => delete S[k]);
    document.querySelectorAll('input[type=checkbox]').forEach(i => { i.checked = false; });
    render(); show(SHEETS[0][0]);
  }
});
tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
render(); show(SHEETS[0][0]);

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
