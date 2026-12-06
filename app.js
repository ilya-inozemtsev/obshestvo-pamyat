/* Общество «Память» */
(() => {
'use strict';
const SITES = window.SITES || [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SITE_URL = (location.protocol.startsWith('http') && location.host) ? location.host : 'общество «память»';
const N_STYLES = 14;
const styleOf = s => (s.id * 5 + 3) % N_STYLES;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const LOGOS = window.LOGOS || {};
const logoOf = s => LOGOS[s.name] || null;
function logoImg(s, cls) {
  const L = logoOf(s); if (!L) return null;
  const img = document.createElement('img');
  img.src = L.src; img.alt = 'Логотип ' + s.name; img.loading = 'lazy'; img.decoding = 'async';
  img.className = (cls || 'logo') + (L.px ? ' px' : '');
  img.onerror = () => img.remove();
  return img;
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// известные домены — для ссылки «найти в архиве»
const DOMAINS = {
  'Луркоморье':'lurkmore.to','W-O-S':'w-o-s.ru','Башорг':'bash.im','Упячка':'upyachka.ru','Krovatka.ru':'krovatka.ru',
  'ЖЖ':'livejournal.com','Beon.ru':'beon.ru','Diary.ru':'diary.ru','Народ.ру':'narod.ru','TJ':'tjournal.ru','Апорт':'aport.ru',
  'Рамблер':'rambler.ru','FunkySouls':'funkysouls.com','MMM-tasty':'mmm-tasty.ru','Афиша':'afisha.ru','FriendFeed':'friendfeed.com',
  'Li.ru':'li.ru','QIP':'qip.ru','The Village':'the-village.ru','Udaff.com':'udaff.com','Веник':'wen.ru','Викимапия':'wikimapia.org',
  'Ксакеп':'xakep.ru','Лепра':'leprosorium.ru','Мультатор':'multator.ru','Няшорг':'nya.sh','Русский репортёр':'rusrep.ru',
  'Твиди.ru':'twidi.ru','Furfur':'furfurmag.ru','Я.ру':'my.ya.ru','Ask.fm':'ask.fm','Delicious':'delicious.com','Demiart':'demiart.ru',
  'Eva.ru':'eva.ru','FileSearch.ru':'filesearch.ru','Google Reader':'google.com/reader','Lookatme':'lookatme.ru','M-E-T-R-O':'metro2033.ru',
  'Moskva.fm':'moskva.fm','MusicMP3SPB':'musicmp3spb.org','Surfingbird':'surfingbird.ru','Top4Top':'top4top.ru','Drowmanga':'drowmanga.ru',
  'LetsArt.ru':'letsart.ru','Killmepls':'killmepls.ru','Аетерна':'aeterna.ru','Масяня':'mult.ru','Pocket':'getpocket.com',
  'Vampire Freaks':'vampirefreaks.com','Glasnet':'glasnet.ru','ICQ':'icq.com','Hotmail':'hotmail.com','Active Worlds':'activeworlds.com'
};

// ---------- WordArt ----------
let gradInjected = false;
function injectGrad() {
  if (gradInjected) return; gradInjected = true;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute';
  s.innerHTML = '<defs><linearGradient id="waGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#999"/><stop offset=".5" stop-color="#111"/><stop offset=".62" stop-color="#555"/><stop offset="1" stop-color="#eee"/></linearGradient></defs>';
  document.body.appendChild(s);
}
function wordArt(site, style = styleOf(site)) {
  const el = document.createElement('span');
  el.className = 'wa wa-' + style;
  el.dataset.text = site.name;
  if (!site.name.includes(' ')) el.style.whiteSpace = 'nowrap';
  if (style === 5) {
    el.innerHTML = site.name.split(' ').map(w => `<b style="white-space:nowrap;font-weight:inherit">${[...w].map(ch => `<span>${esc(ch)}</span>`).join('')}</b>`).join(' ');
  } else if (style === 11) {
    injectGrad();
    const id = 'arc' + Math.random().toString(36).slice(2, 8);
    el.innerHTML = `<svg viewBox="0 0 300 110" width="300" height="110"><path id="${id}" d="M15,100 Q150,-10 285,100" fill="none"/><text text-anchor="middle" font-size="44"><textPath href="#${id}" startOffset="50%">${esc(site.name)}</textPath></text></svg>`;
  } else {
    el.textContent = site.name;
  }
  return el;
}
// подогнать размер под контейнер
function fit(el, box, max = 46, min = 10) {
  if (el.classList.contains('wa-11')) {
    const svg = el.querySelector('svg'), text = el.querySelector('text');
    const len = el.dataset.text.length;
    text.setAttribute('font-size', Math.max(14, Math.min(48, 360 / Math.max(len, 3))));
    const w = Math.min(box.clientWidth * 0.95, 300 * max / 46);
    svg.setAttribute('width', w); svg.setAttribute('height', w * 110 / 300);
    return;
  }
  let size = max;
  el.style.fontSize = size + 'px';
  const br = box.getBoundingClientRect(), bw = br.width * 0.88, bh = br.height * 0.85;
  let guard = 0;
  while (guard++ < 40 && size > min) {
    const r = el.getBoundingClientRect();
    if (r.width <= bw && r.height <= bh) break;
    size -= Math.max(1, size * 0.08);
    el.style.fontSize = size + 'px';
  }
}

// ---------- обложка ----------
function buildHero() {
  const bg = $('#hero-bg');
  const order = [...SITES, ...SITES, ...SITES].sort(() => Math.random() - 0.5).slice(0, 160);
  const frag = document.createDocumentFragment();
  for (const s of order) {
    const c = document.createElement('div'); c.className = 'wa-cell';
    c.appendChild(wordArt(s)); frag.appendChild(c);
  }
  bg.appendChild(frag);
  requestAnimationFrame(() => $$('.wa-cell', bg).forEach(c => fit(c.firstChild, c, 30, 9)));
  $('#count-sites').textContent = SITES.length;
}

// ---------- бегущая строка ----------
function buildTicker() {
  const items = [
    'Imgur удаляет старые картинки и анонимные загрузки', 'Gfycat закрылся — 2023', 'ICQ отключили — 2024',
    'Udaff.com ушёл в офлайн', 'Крупные медиа закрывают доступ Wayback Machine', 'Vine живёт только в нарезках на YouTube',
    'Ссылки Gawker работают только через архивы', 'Pocket закрыт — 2025', 'TJ закрылся — 2023', 'Google Reader — 2013, всё ещё больно',
    'Народ.ру переехал в никуда — 2013', 'Flash Player — всё, 2020'
  ];
  const html = items.map(t => `<span>${esc(t)}</span>`).join('');
  $('#ticker').innerHTML = html + html;
}

// ---------- сколько рунета в архиве ----------
function buildArchive() {
  const cv = $('#archive-canvas'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const img = ctx.createImageData(W, H), d = img.data;
  for (let i = 0; i < W * H; i++) {
    const v = Math.random() < 0.06 ? 60 : (Math.random() < 0.5 ? 0 : 22);
    d[i*4] = d[i*4+1] = d[i*4+2] = v; d[i*4+3] = 255;
  }
  const pts = [], cols = [[255,0,255],[0,255,255],[255,255,0]];
  for (let k = 0; k < Math.round(455 / 10); k++) {
    const x = Math.floor(Math.random() * W), y = Math.floor(Math.random() * H), c = cols[k % 3];
    const i = (y * W + x) * 4; d[i] = c[0]; d[i+1] = c[1]; d[i+2] = c[2];
    pts.push([x, y]);
  }
  ctx.putImageData(img, 0, 0);
  const base = ctx.getImageData(0, 0, W, H);
  let shown = false;
  $('#find-archived').addEventListener('click', e => {
    shown = !shown;
    ctx.putImageData(base, 0, 0);
    if (shown) {
      ctx.lineWidth = 2;
      pts.forEach(([x, y], i) => { ctx.strokeStyle = ['#f0f','#0ff','#ff0'][i % 3]; ctx.beginPath(); ctx.arc(x + .5, y + .5, 9, 0, Math.PI * 2); ctx.stroke(); });
    }
    e.target.textContent = shown ? 'спрятать обратно' : 'найти цветные пиксели';
  });
}

// ---------- кладбище ----------
const state = { cat: 'все', sort: 'n', q: '', order: [] };
const yearStart = s => { const m = s.years.match(/(\d{4})/); if (m) return +m[1]; const d = s.years.match(/(\d{4})-е|(\d{2})00-х/); return d ? +(d[1] || 2000) : 9999; };
function decadeGuess(s) {
  const y = yearStart(s); if (y !== 9999) return y;
  if (/1990/.test(s.years)) return 1995; if (/2000/.test(s.years)) return 2005; if (/2010/.test(s.years)) return 2012; return 9999;
}
function buildGrid() {
  const cats = {};
  SITES.forEach(s => cats[s.cat] = (cats[s.cat] || 0) + 1);
  const names = ['все', ...Object.keys(cats).sort((a, b) => cats[b] - cats[a])];
  $('#filters').innerHTML = names.map(c => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${c === 'все'}">${esc(c)}<small>${c === 'все' ? SITES.length : cats[c]}</small></button>`).join('');
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    state.cat = b.dataset.cat; $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); renderGrid();
  });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });
  $('#search').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); renderGrid(); });

  const grid = $('#grid'), frag = document.createDocumentFragment();
  SITES.forEach(s => {
    const t = document.createElement('button');
    t.className = 'tile'; t.dataset.id = s.id; t.setAttribute('aria-label', s.name);
    const lg = logoImg(s);
    if (lg) {
      t.classList.add('has-logo');
      t.insertAdjacentHTML('beforeend', `<span class="tname">${esc(s.name)}</span>`);
      const box = document.createElement('span'); box.className = 'logo-box'; box.appendChild(lg); t.appendChild(box);
    } else t.appendChild(wordArt(s));
    t.insertAdjacentHTML('beforeend', `<span class="cap"><span>${esc(s.cat)}</span><span>×${s.n}</span></span>`);
    t.addEventListener('click', () => openModal(s.id));
    frag.appendChild(t);
  });
  grid.appendChild(frag);
  renderGrid();
}
function renderGrid() {
  const grid = $('#grid');
  let list = SITES.filter(s => (state.cat === 'все' || s.cat === state.cat) &&
    (!state.q || (s.name + ' ' + s.full + ' ' + s.aka + ' ' + s.text).toLowerCase().includes(state.q)));
  if (state.sort === 'n') list.sort((a, b) => b.n - a.n || a.id - b.id);
  if (state.sort === 'abc') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  if (state.sort === 'year') list.sort((a, b) => decadeGuess(a) - decadeGuess(b));
  state.order = list.map(s => s.id);
  const tiles = new Map($$('.tile', grid).map(t => [+t.dataset.id, t]));
  tiles.forEach(t => t.classList.add('hidden'));
  list.forEach(s => { const t = tiles.get(s.id); t.classList.remove('hidden'); grid.appendChild(t); });
  let empty = $('.empty', grid);
  if (!list.length) { if (!empty) grid.insertAdjacentHTML('beforeend', '<p class="empty">Ничего не нашлось. Возможно, этот сайт тоже стёрся. <a href="https://t.me/inozemtsev_dumaet/293" style="color:#fff">Расскажите о нём</a>.</p>'); }
  else if (empty) empty.remove();
  requestAnimationFrame(() => list.forEach(s => { const t = tiles.get(s.id); if (!t.classList.contains('has-logo')) fit(t.firstChild, t, 34, 9); }));
}

// ---------- модалка ----------
let current = null, lastFocus = null;
function openModal(id) {
  const s = SITES[id]; current = id;
  window.track && track('open_site', { site: s.name });
  lastFocus = lastFocus || document.activeElement;
  const m = $('#modal'); m.hidden = false;
  $('#m-file').textContent = s.name.toLowerCase().replace(/\s+/g, '_') + '.htm';
  $('#m-title').textContent = s.name;
  const box = $('#m-name'); box.innerHTML = ''; const wa = wordArt(s); box.appendChild(wa);
  requestAnimationFrame(() => fit(wa, box, 64, 14));
  const ml = $('#m-logo'), L = logoOf(s); ml.innerHTML = '';
  const li = logoImg(s, 'm-img'); if (li) ml.appendChild(li);
  ml.hidden = !li;
  $('#m-logo-src').innerHTML = L ? `логотип: ${L.ref ? `<a href="${esc(L.ref)}" target="_blank" rel="noopener">${esc(L.from)}</a>` : esc(L.from)}` : '';
  $('#m-cat').textContent = s.cat;
  $('#m-n').textContent = `упоминаний в ответах: ${s.n}`;
  $('#m-text').textContent = s.text;
  $('#m-years').textContent = s.years;
  $('#m-aka').textContent = s.aka || s.full;
  const dom = DOMAINS[s.name];
  $('#m-arch').innerHTML = dom ? `<a href="https://web.archive.org/web/2010*/${esc(dom)}" target="_blank" rel="noopener">${esc(dom)} в Wayback Machine</a>` : 'адреса нет — помогите найти';
  const more = $('#m-more'); more.setAttribute('aria-expanded', 'false'); $('#m-extra').hidden = true; more.querySelector('.plus').textContent = '+';
  $('#m-prev').disabled = $('#m-next').disabled = state.order.length < 2;
  document.body.style.overflow = 'hidden';
  $('.x', m).focus();
}
function closeModal() {
  $('#modal').hidden = true; document.body.style.overflow = ''; current = null;
  if (lastFocus) { lastFocus.focus(); lastFocus = null; }
}
function step(dir) {
  const o = state.order.length ? state.order : SITES.map(s => s.id);
  let i = o.indexOf(current); if (i < 0) i = 0;
  openModal(o[(i + dir + o.length) % o.length]);
}
function bindModal() {
  $('#modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  $('#m-more').addEventListener('click', e => {
    const b = e.currentTarget, open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open); $('#m-extra').hidden = !open; b.querySelector('.plus').textContent = open ? '−' : '+';
  });
  $('#m-prev').addEventListener('click', () => step(-1));
  $('#m-next').addEventListener('click', () => step(1));
  document.addEventListener('keydown', e => {
    if (current === null) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}

// ---------- случайные глитчи ----------
function randomGlitches() {
  setInterval(() => {
    const pool = $$('#hero-bg .wa-cell').concat($$('.tile:not(.hidden)'));
    for (let k = 0; k < 3; k++) {
      const el = pick(pool); if (!el) return;
      el.classList.add('glitching'); setTimeout(() => el.classList.remove('glitching'), 300 + Math.random() * 500);
    }
  }, 1100);
}

// ---------- олимпийская сетка ----------
const SIZE = 16;
const ROUND_NAMES = ['1/8 финала', 'Четвертьфинал', 'Полуфинал', 'Финал'];
const B = { rounds: [], r: 0, m: 0, used: new Set(), champ: null };
function weightedPick(exclude) {
  const pool = SITES.filter(s => !exclude.has(s.id));
  if (!pool.length) return null;
  const tot = pool.reduce((a, s) => a + Math.sqrt(s.n) + 0.6, 0);
  let r = Math.random() * tot;
  for (const s of pool) { r -= Math.sqrt(s.n) + 0.6; if (r <= 0) return s; }
  return pool[pool.length - 1];
}
function bracketStart() {
  B.used = new Set(); B.rounds = []; B.r = 0; B.m = 0; B.champ = null;
  const seeds = [];
  for (let i = 0; i < SIZE; i++) { const s = weightedPick(B.used); B.used.add(s.id); seeds.push(s); }
  seeds.sort(() => Math.random() - 0.5);
  B.rounds.push(Array.from({ length: SIZE / 2 }, (_, i) => ({ a: seeds[i * 2], b: seeds[i * 2 + 1], w: null })));
  $('#duel-stage').hidden = false; $('#duel-result').hidden = true;
  duelRender();
}
const matchesDone = () => B.rounds.reduce((a, r) => a + r.filter(m => m.w).length, 0);
function duelCard(btn, s) {
  btn.innerHTML = '';
  const dl = document.createElement('div'); dl.className = 'dl'; const li = logoImg(s, 'd-img'); if (li) { dl.appendChild(li); btn.appendChild(dl); }
  const dn = document.createElement('div'); dn.className = 'dn'; dn.appendChild(wordArt(s));
  btn.appendChild(dn);
  btn.insertAdjacentHTML('beforeend', `<div class="dm">${esc(s.cat)} · ${esc(s.years)}</div><div class="dt">${esc(s.text)}</div>`);
  btn.setAttribute('aria-label', 'Выбрать ' + s.name);
  requestAnimationFrame(() => fit(dn.firstChild, dn, 50, 12));
}
function duelRender() {
  const round = B.rounds[B.r], match = round[B.m];
  $('#duel-title').textContent = `сетка.exe — ${ROUND_NAMES[B.r].toLowerCase()}, матч ${B.m + 1} из ${round.length}`;
  $('#round-name').innerHTML = `<b>${ROUND_NAMES[B.r]}</b> · матч ${B.m + 1} из ${round.length}`;
  $('#duel-progress').style.width = (matchesDone() / (SIZE - 1) * 100) + '%';
  duelCard($('#duel-a'), match.a); duelCard($('#duel-b'), match.b);
  $('#duel-skip').hidden = B.r > 0;
  $('#duel-reseed').hidden = matchesDone() > 0;
  renderBracket();
}
function renderBracket() {
  const cols = ROUND_NAMES.map((name, r) => {
    const n = SIZE >> (r + 1), round = B.rounds[r] || [];
    const cells = Array.from({ length: n }, (_, i) => {
      const m = round[i];
      const cur = m && r === B.r && i === B.m && !B.champ;
      const row = s => !s ? '<span class="bk-name bk-empty">—</span>' :
        `<span class="bk-name${m.w ? (m.w === s ? ' bk-win' : ' bk-lose') : ''}">${esc(s.name)}</span>`;
      return `<div class="bk-match${cur ? ' bk-cur' : ''}">${row(m && m.a)}${row(m && m.b)}</div>`;
    }).join('');
    return `<div class="bk-col"><div class="bk-head">${name}</div><div class="bk-cells">${cells}</div></div>`;
  });
  cols.push(`<div class="bk-col bk-champ-col"><div class="bk-head">Победитель</div><div class="bk-cells"><div class="bk-match bk-champ">${B.champ ? esc(B.champ.name) : '?'}</div></div></div>`);
  $('#bracket').innerHTML = cols.join('');
}
function duelChoose(side) {
  const match = B.rounds[B.r][B.m];
  match.w = side === 'a' ? match.a : match.b;
  const btn = side === 'a' ? $('#duel-a') : $('#duel-b');
  btn.classList.add('picked'); setTimeout(() => btn.classList.remove('picked'), 400);
  const round = B.rounds[B.r];
  if (B.m < round.length - 1) { B.m++; return setTimeout(duelRender, 250); }
  if (round.length === 1) { B.champ = match.w; return setTimeout(duelFinish, 350); }
  const winners = round.map(m => m.w);
  B.rounds.push(Array.from({ length: winners.length / 2 }, (_, i) => ({ a: winners[i * 2], b: winners[i * 2 + 1], w: null })));
  B.r++; B.m = 0;
  setTimeout(duelRender, 250);
}
function duelSkip() {
  if (B.r > 0) return;
  const m = B.rounds[0][B.m];
  const a = weightedPick(B.used); if (!a) return; B.used.add(a.id);
  const b = weightedPick(B.used); if (!b) return; B.used.add(b.id);
  m.a = a; m.b = b; duelRender();
}
// путь победителя: кого он обыграл в каждом раунде
function champPath() {
  return B.rounds.map((round, r) => {
    const m = round.find(x => x.w === B.champ);
    return { round: ROUND_NAMES[r], beat: m.a === B.champ ? m.b : m.a };
  });
}
function duelFinish() {
  $('#duel-progress').style.width = '100%';
  $('#duel-stage').hidden = true; $('#duel-result').hidden = false;
  renderBracket();
  const w = B.champ, path = champPath();
  window.track && track('bracket_finish', { winner: w.name });
  $('#result-text').innerHTML = `<b>${esc(w.name)}</b><br>${esc(w.years)}<br><br>Путь к победе:<br>` +
    path.map(p => `${esc(p.round)} — <s>${esc(p.beat.name)}</s>`).join('<br>');
  drawStory($('#story-canvas'), w, path);
  drawWide($('#wide-canvas'), w, path);
  $('#duel-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- картинки для расшара ----------
// по образцу «Прожарки плейлиста»: сторис 1080×1920 с безопасными зонами
// (сверху ~260 и снизу ~320 закрыты интерфейсом), плюс горизонтальная 1200×675.
function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function bgNames(ctx, W, H, size, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#fff'; ctx.font = `900 ${size}px "Arial Black", Impact, sans-serif`;
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.translate(-40, -20); ctx.rotate(-0.05);
  const names = SITES.map(s => s.name.toUpperCase()); let k = 0;
  for (let y = 0; y < H + 160; y += size * 1.5) { let x = (Math.round(y / size) % 2) * -90; while (x < W + 120) { const n = names[k++ % names.length]; ctx.fillText(n, x, y); x += ctx.measureText(n).width + size; } }
  ctx.restore();
}
function win98(ctx, x, y, w, h, title, tsize) {
  ctx.fillStyle = '#dfdfdf'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, 4); ctx.fillRect(x, y, 4, h);
  ctx.fillStyle = '#000'; ctx.fillRect(x + w - 4, y, 4, h); ctx.fillRect(x, y + h - 4, w, 4);
  const bar = tsize * 1.8;
  const tg = ctx.createLinearGradient(x, 0, x + w, 0); tg.addColorStop(0, '#000'); tg.addColorStop(1, '#7a7a7a');
  ctx.fillStyle = tg; ctx.fillRect(x + 8, y + 8, w - 16, bar);
  ctx.fillStyle = '#fff'; ctx.font = `bold ${tsize}px Tahoma, Verdana, sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(title, x + 22, y + 8 + bar / 2);
  const bs = bar - 14;
  ['×', '□', '_'].forEach((c, i) => {
    const bx = x + w - 16 - bs - i * (bs + 6);
    ctx.fillStyle = '#dfdfdf'; ctx.fillRect(bx, y + 15, bs, bs);
    ctx.fillStyle = '#000'; ctx.font = `bold ${bs * 0.7}px Tahoma`; ctx.textAlign = 'center'; ctx.fillText(c, bx + bs / 2, y + 15 + bs / 2);
  });
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  return y + 8 + bar;
}
// WordArt в канвасе: объём + сдвиг цвета + хромовая заливка
function drawWordArt(ctx, name, cx, cy, maxW, maxFs) {
  let fs = maxFs;
  ctx.font = `900 ${fs}px "Arial Black", Impact, sans-serif`;
  while (ctx.measureText(name).width > maxW && fs > 30) { fs -= 3; ctx.font = `900 ${fs}px "Arial Black", Impact, sans-serif`; }
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.translate(cx, cy + fs * 0.36); ctx.transform(1, -0.06, -0.12, 1, 0, 0);
  const depth = Math.round(fs / 14);
  for (let i = depth; i > 0; i--) { const v = 20 + i * Math.round(90 / depth); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillText(name, i, i); }
  const off = Math.max(3, fs / 26);
  ctx.fillStyle = '#ff00ff'; ctx.fillText(name, -off, 0);
  ctx.fillStyle = '#00ffff'; ctx.fillText(name, off, 0);
  const g = ctx.createLinearGradient(0, -fs * 0.8, 0, fs * 0.1);
  g.addColorStop(0, '#fff'); g.addColorStop(.42, '#9a9a9a'); g.addColorStop(.5, '#111'); g.addColorStop(.62, '#555'); g.addColorStop(1, '#f2f2f2');
  ctx.fillStyle = g; ctx.fillText(name, 0, 0);
  ctx.lineWidth = Math.max(2, fs / 50); ctx.strokeStyle = '#000'; ctx.strokeText(name, 0, 0);
  ctx.restore();
  return fs;
}
function glitchStrips(ctx, W, top, bottom, n, avoid) {
  for (let i = 0; i < n; i++) {
    const sy = Math.floor(rnd(top, bottom)), sh = Math.floor(rnd(3, 12)), dx = Math.floor(rnd(-26, 26));
    if (avoid && avoid.some(([a, b]) => sy + sh > a && sy < b)) continue;
    ctx.putImageData(ctx.getImageData(0, sy, W, sh), dx, sy);
    ctx.fillStyle = pick(['rgba(255,0,255,.55)', 'rgba(0,255,255,.55)', 'rgba(255,255,0,.5)']);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, sy, W, Math.max(2, sh / 3)); ctx.globalCompositeOperation = 'source-over';
  }
}
function scanlines(ctx, W, H) { ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1); }
// текст с зачёркиванием; y — верх строки
function strike(ctx, text, x, y, size, align) {
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'top'; ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width, x0 = align === 'center' ? x - w / 2 : x;
  ctx.fillRect(x0 - 4, y + size * 0.48, w + 8, Math.max(3, size / 12));
}

function drawStory(cv, w, path) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  bgNames(ctx, W, H, 34, .08);
  // шапка (под верхним интерфейсом сторис)
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.shadowColor = '#666'; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 4;
  ctx.font = '900 50px Impact, "Arial Black", sans-serif'; ctx.fillText('КЛАДБИЩЕ САЙТОВ РУНЕТА', W / 2, 292);
  ctx.font = '900 36px Impact, "Arial Black", sans-serif'; ctx.fillText('ОЛИМПИЙСКАЯ СЕТКА', W / 2, 356);
  ctx.shadowColor = 'transparent';
  // окно с победителем
  const X = 70, Y = 430, WW = W - 140, HH = 560;
  const inner = win98(ctx, X, Y, WW, HH, 'победитель.exe', 30);
  const pY = inner + 26, pH = HH - (inner - Y) - 130;
  ctx.fillStyle = '#fff'; ctx.fillRect(X + 26, pY, WW - 52, pH);
  ctx.fillStyle = '#808080'; ctx.fillRect(X + 26, pY, WW - 52, 4); ctx.fillRect(X + 26, pY, 4, pH);
  drawWordArt(ctx, w.name, W / 2, pY + pH / 2, WW - 140, 170);
  ctx.fillStyle = '#000'; ctx.fillRect(X + 26, Y + HH - 92, WW - 52, 62);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 32px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${w.cat.toUpperCase()} · ${w.years}`, W / 2, Y + HH - 60);
  // текстовая зона: считаем снизу вверх от подписи
  const urlY = 1560;
  ctx.textBaseline = 'top';
  let y = Y + HH + 64;
  ctx.fillStyle = '#fff'; ctx.font = '800 36px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('мой любимый сайт старого рунета, и вот его путь:', W / 2, y);
  y += 72;
  const rowH = (urlY - 60 - y) / path.length;
  path.forEach((p, i) => {
    const ry = y + i * rowH;
    ctx.fillStyle = '#888'; ctx.font = 'bold 26px Tahoma, Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(p.round.toUpperCase(), W / 2, ry);
    let fs = 50; ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
    while (ctx.measureText(p.beat.name).width > W - 220 && fs > 26) { fs -= 2; ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`; }
    ctx.fillStyle = '#ff00ff'; ctx.fillText(p.beat.name, W / 2 + 4, ry + 37);
    ctx.fillStyle = '#fff'; strike(ctx, p.beat.name, W / 2, ry + 34, fs, 'center');
  });
  ctx.fillStyle = '#fff'; ctx.font = '900 34px "Trebuchet MS", Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(SITE_URL, W / 2, urlY);
  ctx.textBaseline = 'alphabetic';
  glitchStrips(ctx, W, Y, Y + HH - 100, 5);
  scanlines(ctx, W, H);
}

function drawWide(cv, w, path) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  bgNames(ctx, W, H, 24, .07);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.shadowColor = '#666'; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3;
  ctx.font = '900 34px Impact, "Arial Black", sans-serif'; ctx.fillText('КЛАДБИЩЕ САЙТОВ РУНЕТА', 50, 38);
  ctx.font = '900 24px Impact, "Arial Black", sans-serif'; ctx.fillText('ОЛИМПИЙСКАЯ СЕТКА', 50, 80);
  ctx.shadowColor = 'transparent';
  // окно слева
  const X = 50, Y = 130, WW = 640, HH = 460;
  const inner = win98(ctx, X, Y, WW, HH, 'победитель.exe', 20);
  const pY = inner + 18, pH = HH - (inner - Y) - 92;
  ctx.fillStyle = '#fff'; ctx.fillRect(X + 18, pY, WW - 36, pH);
  ctx.fillStyle = '#808080'; ctx.fillRect(X + 18, pY, WW - 36, 3); ctx.fillRect(X + 18, pY, 3, pH);
  drawWordArt(ctx, w.name, X + WW / 2, pY + pH / 2, WW - 100, 120);
  ctx.fillStyle = '#000'; ctx.fillRect(X + 18, Y + HH - 66, WW - 36, 46);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${w.cat.toUpperCase()} · ${w.years}`, X + WW / 2, Y + HH - 43);
  // путь справа
  const RX = 740, RW = W - RX - 50;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.font = '800 24px "Trebuchet MS", Arial, sans-serif';
  wrap(ctx, 'мой любимый сайт старого рунета. путь к победе:', RW).forEach((l, i) => ctx.fillText(l, RX, 140 + i * 32));
  let y = 230;
  path.forEach(p => {
    ctx.fillStyle = '#888'; ctx.font = 'bold 17px Tahoma, Verdana, sans-serif'; ctx.fillText(p.round.toUpperCase(), RX, y);
    let fs = 36; ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
    while (ctx.measureText(p.beat.name).width > RW && fs > 18) { fs -= 2; ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`; }
    ctx.fillStyle = '#ff00ff'; ctx.fillText(p.beat.name, RX + 3, y + 25);
    ctx.fillStyle = '#fff'; strike(ctx, p.beat.name, RX, y + 22, fs);
    y += 88;
  });
  ctx.fillStyle = '#fff'; ctx.font = '900 24px "Trebuchet MS", Arial, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(SITE_URL, W - 50, H - 34);
  glitchStrips(ctx, W * 0.6, Y, Y + HH - 70, 4);
  scanlines(ctx, W, H);
}

const toBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
async function download(cv, name) {
  const b = await toBlob(cv), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function doShare() {
  window.track && track('share_story', { winner: B.champ && B.champ.name });
  const cv = $('#story-canvas'), b = await toBlob(cv), f = new File([b], 'runet-story.png', { type: 'image/png' });
  const text = `Мой любимый сайт старого рунета — ${B.champ.name}. А ваш?`;
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], text }); } catch (e) { /* отменено */ }
  } else download(cv, 'runet-story.png');
}
function bindDuel() {
  $('#duel-a').addEventListener('click', () => duelChoose('a'));
  $('#duel-b').addEventListener('click', () => duelChoose('b'));
  $('#duel-skip').addEventListener('click', duelSkip);
  $('#duel-reseed').addEventListener('click', bracketStart);
  $('#again-btn').addEventListener('click', () => { bracketStart(); $('#duel').scrollIntoView({ behavior: 'smooth' }); });
  $('#download-story').addEventListener('click', () => download($('#story-canvas'), 'runet-story.png'));
  $('#download-wide').addEventListener('click', () => download($('#wide-canvas'), 'runet.png'));
  $('#share-btn').addEventListener('click', doShare);
  bracketStart();
}

// ---------- плавающее меню ----------
function bindToc() {
  const btn = $('#toc-btn'), panel = $('#toc-panel');
  const set = open => { panel.hidden = !open; btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => set(panel.hidden));
  $('#toc-close').addEventListener('click', () => set(false));
  panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (!panel.hidden && !e.target.closest('#toc')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
  // подсветка текущего раздела
  const links = $$('a', panel), targets = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.classList.toggle('cur', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach(t => io.observe(t));
}

// ---------- старт ----------
// уведомление об обновлении и «поделиться сайтом»
(function () {
  const n = $('#updateNotice'), KEY = 'pamyat_notice_2026_12_06';
  try { if (!localStorage.getItem(KEY)) n.hidden = false; } catch (e) { n.hidden = false; }
  $('#updateNoticeClose').addEventListener('click', () => { n.hidden = true; try { localStorage.setItem(KEY, '1'); } catch (e) {} });
  $('#share-site').addEventListener('click', async e => {
    e.preventDefault();
    const data = { title: document.title, text: 'Кладбище сайтов старого рунета', url: location.href.split('#')[0] };
    if (navigator.share) { try { await navigator.share(data); } catch (err) {} return; }
    try { await navigator.clipboard.writeText(data.url); e.currentTarget.querySelector('span').textContent = 'Ссылка скопирована'; } catch (err) {}
  });
})();
buildHero(); buildTicker(); buildArchive(); buildGrid(); bindModal(); bindDuel(); bindToc(); randomGlitches();
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(renderGrid, 200); });
})();
