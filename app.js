/* Кладбище рунета */
(() => {
'use strict';
const SITES = window.SITES || [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SITE_URL = (location.protocol.startsWith('http') && location.host) ? location.host : 'кладбище рунета';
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
  'Vampire Freaks':'vampirefreaks.com','Glasnet':'glasnet.ru','ICQ':'icq.com','Hotmail':'hotmail.com','Active Worlds':'activeworlds.com',
  'ВКонтакте':'vkontakte.ru','DC++':'dcplusplus.sourceforge.net','BeHigh':'behigh.org','NME':'nme.ru','NotAlone':'notalone.tv','Twitter':'twitter.com','YouTube':'youtube.com','Лебедев':'artlebedev.ru','Восточное полушарие':'polusharie.com','Маски.ру':'maski.ru','Новопосадск':'novoposadsk.ru','Подводная лодка':'podlodka.ru','Русская эбола':'rusebola.com','Тетрисарена':'tetrisarena.ru','Cosmo':'forum.cosmo.ru','DeviantArt':'deviantart.com','Google Buzz':'google.com/buzz','LEMnews':'lemnews.com','LoveHate':'lovehate.ru','Miranda':'miranda-im.org','mIRC':'mirc.com','NoNoMe':'nonome.ru','phpBB':'phpbb.com','Privet':'privet.com','Ragnarok Online':'ragnarok.ru','Secret':'secret.ly','WebMoney':'webmoney.ru'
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
    const lg = logoImg(s, 'hb-logo');                       // логотип, как на кладбище; нет логотипа — WordArt
    if (lg) { c.classList.add('hb-has-logo'); c.appendChild(lg); } else c.appendChild(wordArt(s));
    frag.appendChild(c);
  }
  bg.appendChild(frag);
  requestAnimationFrame(() => $$('.wa-cell:not(.hb-has-logo)', bg).forEach(c => fit(c.firstChild, c, 30, 9)));
  $('#count-sites').textContent = SITES.length;
}

// ---------- бегущая строка ----------
function buildTicker() {
  const items = [
    ['Imgur удаляет старые картинки и анонимные загрузки — 2023', 'https://www.pcgamer.com/more-of-the-internet-could-disappear-as-load-bearing-image-host-imgur-announces-deletion-of-old-content-and-nsfw-images'],
    ['Gfycat закрылся — 2023', 'https://techcrunch.com/2023/07/05/gfycat-shuts-down-on-september-1'],
    ['ICQ отключили — 2024', 'https://www.comnews.ru/content/233964/2024-06-26/2024-w26/1010/icq-prekratila-rabotu'],
    ['Udaff.com ушёл в офлайн — 2026', 'https://www.kommersant.ru/doc/8624222'],
    ['Крупные медиа закрывают доступ Wayback Machine — 2026', 'https://www.niemanlab.org/2026/01/news-publishers-limit-internet-archive-access-due-to-ai-scraping-concerns/'],
    ['Vine закрыли, он живёт только в нарезках на YouTube — 2017', 'https://www.engadget.com/2017-01-04-vine-closes-january-17.html'],
    ['Ссылки Gawker работают только через архивы', 'https://wiki.archiveteam.org/index.php/Gawker'],
    ['Pocket закрыт — 2025', 'https://support.mozilla.org/en-US/kb/future-of-pocket'],
    ['TJ закрылся — 2022', 'https://meduza.io/news/2022/09/10/izdanie-tjournal-zakrylos-posle-11-let-raboty'],
    ['Google Reader — 2013, всё ещё больно', 'https://googleblog.blogspot.com/2013/03/a-second-spring-of-cleaning.html'],
    ['Яндекс отдал Народ.ру в uCoz — 2013', 'https://www.comnews.ru/content/70033/2013-02-01/yandeks-peredaet-servis-hostinga-saytov-yandeksnarod-storonney-kompanii'],
    ['Flash Player — всё, 2020', 'https://www.adobe.com/products/flashplayer/end-of-life.html']
  ];
  const html = items.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('');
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
  for (let k = 0; k < Math.round((3322 + 172) / 10); k++) {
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
    t.insertAdjacentHTML('beforeend', `<span class="cap"><span>${esc(s.cat)}</span></span>`);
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
  $('#m-text').textContent = s.text;
  $('#m-years').textContent = s.years;
  $('#m-aka').textContent = s.aka || s.full;
  const dom = DOMAINS[s.name];
  $('#m-arch').innerHTML = dom ? `<a href="https://web.archive.org/web/2010*/${esc(dom)}" target="_blank" rel="noopener">${esc(dom)} в Wayback Machine</a>` : '';
  $('#m-arch').hidden = $('#m-arch-dt').hidden = !dom;          // адреса нет — блок со ссылкой не показываем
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

// ---------- сетка из всех явлений ----------
// все SITES в одной сетке на выбывание; лишние места — «проход без пары» для самых популярных
const SHOTS = window.SHOTS || {};
const BKEY = 'pamyat_bracket_v3';
// два режима: короткий случайный набор (16 сайтов, 15 пар) и полная игра (все сайты)
const QUICK = 16;
let MODE = 'quick', POOL = [], N = 0, SLOTS = 2, NR = 1, TOTAL_PAIRS = 0;
function setPool(mode, pool) {
  MODE = mode;
  POOL = pool || (mode === 'full' ? SITES.map(s => s.id)
    // быстрая игра: случайные 16, но с перевесом в пользу известных, чтобы пары были узнаваемыми
    : SITES.map(s => ({ id: s.id, k: Math.random() * (1 + s.n / 3) })).sort((x, y) => y.k - x.k).slice(0, QUICK).map(x => x.id));
  N = POOL.length; SLOTS = 1 << Math.ceil(Math.log2(Math.max(2, N))); NR = Math.log2(SLOTS); TOTAL_PAIRS = N - 1;
  $$('.mode-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === MODE));
}
const roundName = r => { const m = SLOTS >> (r + 1); return m === 1 ? 'Финал' : m === 2 ? 'Полуфинал' : m === 4 ? 'Четвертьфинал' : `1/${m} финала`; };
const byId = id => (id === null || id === undefined) ? null : SITES[id];
const B = { rounds: [], champ: null };   // rounds[r] = [{a,b,w}] (id или null)
const isReal = m => m.a !== null && m.b !== null;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function save() { try { localStorage.setItem(BKEY, JSON.stringify({ mode: MODE, pool: POOL, rounds: B.rounds.map(r => r.map(m => [m.a, m.b, m.w])) })); } catch (e) {} }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(BKEY) || 'null');
    if (!d || !Array.isArray(d.pool) || !d.pool.every(id => SITES[id]) || !Array.isArray(d.rounds) || !d.rounds.length) return false;
    setPool(d.mode === 'full' ? 'full' : 'quick', d.pool);
    B.rounds = d.rounds.map(r => r.map(([a, b, w]) => ({ a, b, w })));
    return true;
  } catch (e) { return false; }
}
function bracketStart(fresh, mode) {
  B.champ = null;
  if (fresh || !load()) {
    setPool(mode || MODE);
    const byes = SLOTS - N;
    const ranked = POOL.map(id => ({ id, k: SITES[id].n + Math.random() * 1.5 })).sort((x, y) => y.k - x.k).map(x => x.id);
    const seeded = ranked.slice(0, byes), rest = shuffle(ranked.slice(byes));
    const r0 = seeded.map(id => ({ a: id, b: null, w: id }));
    for (let i = 0; i < rest.length; i += 2) r0.push({ a: rest[i], b: rest[i + 1], w: null });
    B.rounds = [shuffle(r0)];
    advanceRounds(); save();
  }
  const last = B.rounds[B.rounds.length - 1];
  if (last.length === 1 && last[0].w !== null) { B.champ = byId(last[0].w); duelFinish(true); return; }
  $('#duel-stage').hidden = false; $('#duel-result').hidden = true;
  duelRender();
}
// если раунд сыгран — собрать следующий
function advanceRounds() {
  for (;;) {
    const last = B.rounds[B.rounds.length - 1];
    if (last.some(m => m.w === null) || last.length === 1) return;
    const nx = [];
    for (let i = 0; i < last.length; i += 2) nx.push({ a: last[i].w, b: last[i + 1].w, w: null });
    B.rounds.push(nx);
  }
}
function currentMatch() {
  for (let r = 0; r < B.rounds.length; r++) { const i = B.rounds[r].findIndex(m => m.w === null); if (i >= 0) return { r, i, m: B.rounds[r][i] }; }
  return null;
}
const pairsDone = () => B.rounds.reduce((a, r) => a + r.filter(m => isReal(m) && m.w !== null).length, 0);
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
  const c = currentMatch(); if (!c) return;
  const round = B.rounds[c.r], real = round.filter(isReal), k = real.indexOf(c.m) + 1, done = pairsDone();
  $('#duel-title').textContent = `сетка.exe — ${roundName(c.r).toLowerCase()}`;
  $('#round-name').innerHTML = `<b>${roundName(c.r)}</b> · пара ${k} из ${real.length}`;
  $('#duel-count').textContent = `пара ${done + 1} из ${TOTAL_PAIRS}`;
  $('#duel-left').textContent = `осталось в игре: ${N - done}`;
  $('#duel-progress').style.width = (done / TOTAL_PAIRS * 100) + '%';
  duelCard($('#duel-a'), byId(c.m.a)); duelCard($('#duel-b'), byId(c.m.b));
  $('#duel-reseed').hidden = done === 0;
  renderBracket();
}
// двусторонняя сетка: левая половина идёт слева направо, правая — справа налево, финал в центре
function renderBracket() {
  const c = currentMatch();
  const nm = id => { const s = byId(id); return s ? esc(s.name) : ''; };
  const cell = (m, r, i) => {
    const cur = c && c.r === r && c.i === i;
    if (!m) return `<div class="bk-m"><span class="bk-n bk-e">&nbsp;</span><span class="bk-n bk-e">&nbsp;</span></div>`;
    if (r === 0 && m.b === null) return `<div class="bk-m bk-bye"><span class="bk-n bk-w" title="${nm(m.a)}">${nm(m.a)}</span></div>`;
    const row = id => id === null ? '<span class="bk-n bk-e">&nbsp;</span>' :
      `<span class="bk-n${m.w !== null ? (m.w === id ? ' bk-w' : ' bk-l') : ''}" title="${nm(id)}">${nm(id)}</span>`;
    return `<div class="bk-m${cur ? ' bk-cur' : ''}">${row(m.a)}${row(m.b)}</div>`;
  };
  const col = (r, half, side) => {
    const total = SLOTS >> (r + 1), per = total / 2, from = half * per;
    const round = B.rounds[r] || [];
    let cells = '';
    for (let i = from; i < from + per; i++) cells += cell(round[i], r, i);
    return `<div class="bk-c bk-s${side}"><div class="bk-h">${r === 0 ? 'старт' : roundName(r)}</div><div class="bk-cells">${cells}</div></div>`;
  };
  const cols = [];
  for (let r = 0; r < NR - 1; r++) cols.push(col(r, 0, 'l'));
  const fin = (B.rounds[NR - 1] || [])[0];
  cols.push(`<div class="bk-c bk-mid"><div class="bk-h">Финал</div><div class="bk-cells">${cell(fin, NR - 1, 0)}<div class="bk-champ">${B.champ ? esc(B.champ.name) : '?'}</div></div></div>`);
  for (let r = NR - 2; r >= 0; r--) cols.push(col(r, 1, 'r'));
  const el = $('#bracket'); el.innerHTML = cols.join('');
  el.style.setProperty('--cols', cols.length); el.classList.toggle('bk-small', SLOTS <= 16);
  const cur = $('.bk-cur', el), sc = el.parentElement;
  if (cur && sc.scrollWidth > sc.clientWidth) {
    const cr = cur.getBoundingClientRect(), sr = sc.getBoundingClientRect();
    sc.scrollLeft += (cr.left + cr.width / 2) - (sr.left + sr.width / 2);
    sc.scrollTop += (cr.top + cr.height / 2) - (sr.top + sr.height / 2);
  }
}
function choose(side, quiet) {
  const c = currentMatch(); if (!c) return;
  c.m.w = side === 'a' ? c.m.a : c.m.b;
  advanceRounds();
  const last = B.rounds[B.rounds.length - 1];
  if (last.length === 1 && last[0].w !== null) B.champ = byId(last[0].w);
  if (quiet) return;
  save();
  const btn = side === 'a' ? $('#duel-a') : $('#duel-b');
  btn.classList.add('picked'); setTimeout(() => btn.classList.remove('picked'), 400);
  if (B.champ) return setTimeout(() => duelFinish(), 350);
  setTimeout(duelRender, 220);
}
// жребий с перевесом в сторону более популярного
const lot = m => { const a = Math.sqrt(byId(m.a).n) + .6, b = Math.sqrt(byId(m.b).n) + .6; return Math.random() * (a + b) < a ? 'a' : 'b'; };
function duelSkip() { const c = currentMatch(); if (c) choose(lot(c.m)); }
function duelAuto() {
  if (!confirm('Оставшиеся пары решит жребий (популярные сайты получают небольшой перевес). Продолжить?')) return;
  let c; while (!B.champ && (c = currentMatch())) choose(lot(c.m), true);
  save(); duelFinish();
}
// кого победитель обыграл (без проходов без пары)
function champPath() {
  const out = [];
  B.rounds.forEach((round, r) => {
    const m = round.find(x => x.w === B.champ.id);
    if (m && isReal(m)) out.push({ round: roundName(r), beat: byId(m.a === B.champ.id ? m.b : m.a) });
  });
  return out;
}
const imgCache = {};
function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!imgCache[src]) imgCache[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  return imgCache[src];
}
async function duelFinish(silent) {
  $('#duel-progress').style.width = '100%';
  $('#duel-count').textContent = `все пары сыграны: ${TOTAL_PAIRS}`; $('#duel-left').textContent = '';
  $('#duel-stage').hidden = true; $('#duel-result').hidden = false;
  renderBracket();
  const w = B.champ, path = champPath();
  if (!silent) window.track && track('bracket_finish', { winner: w.name });
  $('#result-text').innerHTML = `<b>${esc(w.name)}</b><br>${esc(w.years)}<br><br>По пути обыграл:<br>` +
    path.map(p => `${esc(p.round)} — <s>${esc(p.beat.name)}</s>`).join('<br>');
  const L = logoOf(w), sh = SHOTS[w.name];
  const [logo, shot] = await Promise.all([loadImg(L && L.src), loadImg(sh && sh.src)]);
  const art = { logo, px: !!(L && L.px), shot, shotNote: sh ? `фон: ${sh.host}, ${sh.ts.slice(0, 4)} · Wayback Machine` : '' };
  try { await Promise.race([document.fonts.load(`40px ${SCRIPT}`, 'АБВабвAbc'), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  drawStory($('#story-canvas'), w, path, art);
  drawWide($('#wide-canvas'), w, path, art);
  showGate(!leadDone());
  if (!silent) $('#duel-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- email перед картинкой ----------
// Адреса уходят в отдельную Google Форму, её ответы — в Google Таблицу «Кладбище рунета — подписки».
// Отправляем только после явной галочки согласия; в браузере храним лишь пометку, что форма заполнена.
const LEAD_FORM = window.LEAD_FORM_TEST || {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSd2R0gE2lv5ZrTvMZSeRnLR2pWXYZ9wO0xjMupLWSsvo11QoQ/formResponse',
  email: 'entry.1588541506', consent: 'entry.1112790476', winner: 'entry.1610063249', mode: 'entry.88235468',
};
const LEAD_KEY = 'pamyat_lead', CONSENT_VERSION = 'runet_lead_v1';
const leadDone = () => { if (!LEAD_FORM.action) return true; try { return !!localStorage.getItem(LEAD_KEY); } catch (e) { return false; } };
function showGate(on) {
  $('#result-gate').hidden = !on;
  $('.result-wrap').hidden = on;
  $('#duel-result .label').hidden = on;
}
function sendLead(email) {
  const fd = new FormData();
  fd.append(LEAD_FORM.email, email);
  fd.append(LEAD_FORM.consent, `${CONSENT_VERSION} · ${new Date().toISOString()} · ${location.host}`);
  fd.append(LEAD_FORM.winner, B.champ ? B.champ.name : '');
  fd.append(LEAD_FORM.mode, MODE || '');
  return fetch(LEAD_FORM.action, { method: 'POST', mode: 'no-cors', body: fd });
}
function bindGate() {
  $('#result-gate').addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('#gate-email').value.trim(), err = $('#gate-err');
    const fail = t => { err.textContent = t; err.hidden = false; };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Проверьте email.');
    if (!$('#gate-agree').checked) return fail('Отметьте согласие, чтобы продолжить.');
    err.hidden = true;
    const btn = e.currentTarget.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Секунду…';
    try { await sendLead(email); } catch (x) { btn.disabled = false; btn.textContent = 'Подписаться и показать картинку'; return fail('Не получилось отправить. Проверьте интернет и попробуйте ещё раз.'); }
    try { localStorage.setItem(LEAD_KEY, JSON.stringify({ v: CONSENT_VERSION, ts: Date.now() })); } catch (x) {}
    window.track && track('lead_submit', { winner: B.champ && B.champ.name });
    showGate(false);
    $('#duel-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // Почта необязательна: картинку можно получить и без неё.
  $('#gate-skip').addEventListener('click', () => {
    window.track && track('lead_skip', { winner: B.champ && B.champ.name });
    showGate(false);
    $('#duel-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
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

// фон — скрин первого дизайна сайта: ч/б, затемнённый, с полосами развёртки
function bgShot(ctx, img, x, y, W, H, dark) {
  const k = Math.max(W / img.width, H / img.height), dw = img.width * k, dh = img.height * k;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, W, H); ctx.clip();
  ctx.filter = 'blur(2px)';                                   // размываем, чтобы текст сайта не спорил с нашим
  ctx.drawImage(img, x + (W - dw) / 2, y, dw, dh);           // прижимаем к верху — там шапка сайта
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#888'; ctx.fillRect(x, y, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fillRect(x, y, W, H);
  ctx.restore();
}
// логотип (или WordArt, если логотипа нет) на белой «бумаге» окна
function drawEmblem(ctx, w, art, x, y, W, H, nameFs) {
  if (!art.logo) { drawWordArt(ctx, w.name, x + W / 2, y + H / 2, W - 80, nameFs * 1.5); return; }
  const nameH = nameFs * 1.5, boxH = H - nameH - 30, boxW = W - 80;
  const iw = art.logo.naturalWidth || art.logo.width, ih = art.logo.naturalHeight || art.logo.height;
  let k = Math.min(boxW / iw, boxH / ih);
  if (art.px) k = Math.max(1, Math.floor(Math.min(k, (boxH * 0.9) / ih)));  // пиксельные иконки — целым масштабом
  const dw = iw * k, dh = ih * k, dx = x + (W - dw) / 2, dy = y + 20 + (boxH - dh) / 2;
  ctx.save(); ctx.imageSmoothingEnabled = !art.px;
  ctx.globalAlpha = .55; ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(art.logo, dx - nameFs / 10, dy, dw, dh);                     // лёгкий сдвиг-призрак
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(art.logo, dx, dy, dw, dh);
  ctx.restore();
  let fs = nameFs; ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
  while (ctx.measureText(w.name).width > W - 60 && fs > 16) { fs -= 2; ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const ny = y + H - 22;
  ctx.fillStyle = '#ff00ff'; ctx.fillText(w.name, x + W / 2 - 3, ny);
  ctx.fillStyle = '#00ffff'; ctx.fillText(w.name, x + W / 2 + 3, ny);
  ctx.fillStyle = '#000'; ctx.fillText(w.name, x + W / 2, ny);
}
// зачёркнутые имена побеждённых, перенос по строкам
function flowStrike(ctx, names, x, y, maxW, maxH, fs0, align) {
  let fs = fs0, lines;
  const layout = () => {
    ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
    const gap = fs * 0.7; lines = [[]]; let lw = 0;
    names.forEach(n => {
      const w = ctx.measureText(n).width;
      if (lw && lw + gap + w > maxW) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push(n); lw += (lw ? gap : 0) + w;
    });
    return lines.length * fs * 1.35;
  };
  const widest = () => { ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`; return Math.max(...names.map(n => ctx.measureText(n).width)); };
  while (widest() > maxW && fs > 18) fs -= 2;          // длинное имя не должно вылезать за край
  while (layout() > maxH && fs > 18) fs -= 2;
  const gap = fs * 0.7;
  lines.forEach((ln, li) => {
    const ws = ln.map(n => ctx.measureText(n).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1);
    let cx = align === 'center' ? x + (maxW - tot) / 2 : x;
    const ly = y + li * fs * 1.35;
    ln.forEach((n, i) => {
      ctx.fillStyle = '#ff00ff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(n, cx + 3, ly + 3);
      ctx.fillStyle = '#fff'; strike(ctx, n, cx, ly, fs, 'left');
      cx += ws[i] + gap;
    });
  });
  return y + lines.length * fs * 1.35;
}

// ---------- надгробие: гранитная плита с гравировкой ----------
const SCRIPT = '"Marck Script", "Segoe Script", cursive';
// силуэт плиты: волна сверху (слева ниже, справа горб), как у памятника на фото
function tombPath(ctx, x, y, w, h, wave) {
  ctx.beginPath();
  ctx.moveTo(x, y + wave * 0.55);
  ctx.bezierCurveTo(x + w * 0.28, y + wave * 0.75, x + w * 0.42, y - wave * 0.05, x + w * 0.66, y + wave * 0.02);
  ctx.bezierCurveTo(x + w * 0.86, y + wave * 0.06, x + w * 0.97, y + wave * 0.25, x + w, y + wave * 0.6);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
}
// полированный чёрный гранит: крапинки + блики
function granite(ctx, x, y, w, h, seed) {
  let t = seed || 7; const r = () => ((t = (t * 9301 + 49297) % 233280) / 233280);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#2a2c2f'); g.addColorStop(.45, '#151618'); g.addColorStop(1, '#202224');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const n = Math.round(w * h / 90);
  for (let i = 0; i < n; i++) {
    const v = 60 + r() * 120;
    ctx.fillStyle = `rgba(${v},${v},${v + 6},${.25 + r() * .45})`;
    ctx.fillRect(x + r() * w, y + r() * h, r() < .85 ? 1.4 : 2.4, r() < .85 ? 1.4 : 2.4);
  }
  // отражения неба в полировке
  const s1 = ctx.createLinearGradient(x, y, x + w, y);
  s1.addColorStop(0, 'rgba(255,255,255,0)'); s1.addColorStop(.62, 'rgba(255,255,255,0)');
  s1.addColorStop(.74, 'rgba(255,255,255,.07)'); s1.addColorStop(.9, 'rgba(255,255,255,0)');
  ctx.fillStyle = s1; ctx.fillRect(x, y, w, h);
  const s2 = ctx.createLinearGradient(x, y, x, y + h);
  s2.addColorStop(0, 'rgba(255,255,255,.10)'); s2.addColorStop(.25, 'rgba(255,255,255,0)');
  ctx.fillStyle = s2; ctx.fillRect(x, y, w, h);
}
// гравировка: светло-серая заливка с тенью «в камень»
function engrave(ctx, draw) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.translate(-1.5, -1.5); draw('rgba(0,0,0,.85)');
  ctx.translate(1.5, 1.5); draw('#d6d8da');
  ctx.restore();
}
// логотип как гравировка: тёмные части логотипа становятся светлыми бороздками
const engravedCache = new Map();
function engravedLogo(img, w, h, px) {
  const key = img.src + '|' + w + 'x' + h;
  if (engravedCache.has(key)) return engravedCache.get(key);
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d'); x.imageSmoothingEnabled = !px; x.drawImage(img, 0, 0, c.width, c.height);
  let d; try { d = x.getImageData(0, 0, c.width, c.height); } catch (e) { engravedCache.set(key, img); return img; }
  const a = d.data; let dark = 0, op = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 40) { op++; if ((a[i] + a[i + 1] + a[i + 2]) / 3 < 140) dark++; }
  const invert = op && dark / op < 0.12;      // логотип светлый на прозрачном — гравируем светлое
  for (let i = 0; i < a.length; i += 4) {
    const L = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255, al = a[i + 3] / 255;
    const k = Math.min(1, Math.max(0, (invert ? L : 1 - L) * 1.25)) * al;
    a[i] = 214; a[i + 1] = 216; a[i + 2] = 219; a[i + 3] = Math.round(k * 255);
  }
  x.putImageData(d, 0, 0);
  engravedCache.set(key, c); return c;
}
function lampada(ctx, x, y, s) {               // красная лампадка у подножия, как на фото
  ctx.save();
  const g = ctx.createLinearGradient(x - s, 0, x + s, 0);
  g.addColorStop(0, '#7a0c0c'); g.addColorStop(.45, '#e0301e'); g.addColorStop(1, '#8c1010');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x - s, y - s * 1.2); ctx.lineTo(x + s, y - s * 1.2); ctx.lineTo(x + s * .8, y); ctx.lineTo(x - s * .8, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a0707'; ctx.beginPath(); ctx.ellipse(x, y - s * 1.2, s, s * .22, 0, 0, Math.PI * 2); ctx.fill();
  const f = ctx.createRadialGradient(x, y - s * 1.7, 1, x, y - s * 1.6, s * 1.1);
  f.addColorStop(0, 'rgba(255,240,170,.95)'); f.addColorStop(.35, 'rgba(255,170,60,.55)'); f.addColorStop(1, 'rgba(255,120,0,0)');
  ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y - s * 1.6, s * 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// плита целиком: x,y — левый верх, w,h — сама плита (без цоколя)
function drawTomb(ctx, site, art, x, y, w, h, sc) {
  const wave = h * 0.13, baseH = h * 0.085, baseX = x - w * 0.08, baseW = w * 1.16;
  // тень и цоколь
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 40 * sc; ctx.shadowOffsetY = 12 * sc;
  ctx.fillStyle = '#111'; tombPath(ctx, x, y, w, h, wave); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(baseX, y + h - 2, baseW, baseH); ctx.clip();
  granite(ctx, baseX, y + h - 2, baseW, baseH, 3);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(baseX, y + h - 2, baseW, 2 * sc);
  ctx.restore();
  // плита
  ctx.save(); tombPath(ctx, x, y, w, h, wave); ctx.clip();
  granite(ctx, x, y, w, h, 11);
  ctx.restore();
  ctx.save(); tombPath(ctx, x, y, w, h, wave); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2 * sc; ctx.stroke(); ctx.restore();
  // содержимое: логотип, имя, годы, эпитафия
  const cx = x + w / 2, top = y + wave * 0.9, usable = h - wave * 0.9;
  let ny;
  if (art.logo) {
    const iw = art.logo.naturalWidth || art.logo.width, ih = art.logo.naturalHeight || art.logo.height;
    const bw = w * 0.66, bh = usable * 0.36;
    let k = Math.min(bw / iw, bh / ih); if (art.px) k = Math.max(1, Math.floor(k));
    const dw = iw * k, dh = ih * k, dx = cx - dw / 2, dy = top + usable * 0.06 + (bh - dh) / 2;
    const e = engravedLogo(art.logo, dw, dh, art.px);
    ctx.save(); ctx.imageSmoothingEnabled = !art.px;
    ctx.globalAlpha = .9; ctx.drawImage(e, dx - 1.5, dy - 1.5, dw, dh);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .5; ctx.drawImage(e, dx + 1, dy + 1, dw, dh);
    ctx.restore();
    ny = top + usable * 0.58;
  } else ny = top + usable * 0.42;
  const fs0 = Math.round(usable * (art.logo ? 0.15 : 0.2)), maxW = w * 0.84;
  let fs = fs0, lines = [site.name];
  ctx.font = `${fs}px ${SCRIPT}`;
  while (ctx.measureText(site.name).width > maxW && fs > fs0 * 0.7) { fs -= 2; ctx.font = `${fs}px ${SCRIPT}`; }
  if (ctx.measureText(site.name).width > maxW && site.name.includes(' ')) {   // длинное имя — в две строки
    const ws = site.name.split(' '), half = Math.ceil(ws.length / 2);
    lines = [ws.slice(0, half).join(' '), ws.slice(half).join(' ')];
    fs = fs0;
  }
  ctx.font = `${fs}px ${SCRIPT}`;
  while (lines.some(l => ctx.measureText(l).width > maxW) && fs > 14) { fs -= 2; ctx.font = `${fs}px ${SCRIPT}`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (lines.length > 1) ny -= fs * 0.55;
  lines.forEach((l, i) => engrave(ctx, c => { ctx.fillStyle = c; ctx.fillText(l, cx, ny + i * fs * 1.05); }));
  ny += (lines.length - 1) * fs * 1.05;
  let yfs = Math.round(usable * 0.065);
  let years = /\d/.test(site.years) ? site.years.replace(/–/g, ' — ') : '';      // «?» не пишем
  ctx.font = `${yfs}px Georgia, "Times New Roman", serif`;
  if (ctx.measureText(years).width > maxW) years = years.replace(/\s*\(.*\)\s*/, '');  // уточнение в скобках — только если влезает
  while (ctx.measureText(years).width > maxW && yfs > 10) { yfs -= 1; ctx.font = `${yfs}px Georgia, "Times New Roman", serif`; }
  if (years) engrave(ctx, c => { ctx.fillStyle = c; ctx.fillText(years, cx, ny + yfs * 1.9); });
  const efs = Math.round(usable * 0.058);
  ctx.font = `${efs}px ${SCRIPT}`;
  engrave(ctx, c => { ctx.fillStyle = c; ctx.fillText('Помним. Любим. Скорбим.', cx + w * 0.12, ny + Math.round(usable * 0.065) * 1.9 + efs * 2.6); });
  lampada(ctx, x + w * 0.1, y + h + baseH * 0.55, 16 * sc);
}

const pairsWord = n => { const a = n % 10, b = n % 100; return n + (a === 1 && b !== 11 ? ' пару' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? ' пары' : ' пар'); };
function drawStory(cv, w, path, art) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (art.shot) bgShot(ctx, art.shot, 0, 0, W, H, .8); else bgNames(ctx, W, H, 34, .06);
  // шапка (под верхним интерфейсом сторис)
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.shadowColor = '#000'; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 4;
  ctx.font = '900 54px Impact, "Arial Black", sans-serif'; ctx.fillText('КЛАДБИЩЕ РУНЕТА', W / 2, 292);
  ctx.font = '900 34px Impact, "Arial Black", sans-serif'; ctx.fillText(`МОЙ ЛЮБИМЫЙ УГОЛОК ИЗ ${N}`, W / 2, 358);
  ctx.shadowColor = 'transparent';
  // надгробие победителя
  const X = 230, Y = 430, WW = W - 460, HH = 740;
  drawTomb(ctx, w, art, X, Y, WW, HH, 1.6);
  // кого обыграл
  const urlY = 1560;
  let y = Y + HH + 110;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.font = '800 36px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`прошёл ${pairsWord(path.length)} и обыграл:`, W / 2, y);
  y += 70;
  flowStrike(ctx, path.map(p => p.beat.name), 90, y, W - 180, urlY - 50 - y, 58, 'center');
  ctx.fillStyle = '#fff'; ctx.font = '900 34px "Trebuchet MS", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(SITE_URL, W / 2, urlY);
  if (art.shotNote) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '22px "Courier New", monospace'; ctx.fillText(art.shotNote, W / 2, urlY + 50); }
  ctx.textBaseline = 'alphabetic';
  scanlines(ctx, W, H);
}

function drawWide(cv, w, path, art) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (art.shot) bgShot(ctx, art.shot, 0, 0, W, H, .8); else bgNames(ctx, W, H, 24, .055);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.shadowColor = '#000'; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3;
  ctx.font = '900 36px Impact, "Arial Black", sans-serif'; ctx.fillText('КЛАДБИЩЕ РУНЕТА', 50, 38);
  ctx.font = '900 22px Impact, "Arial Black", sans-serif'; ctx.fillText(`МОЙ ЛЮБИМЫЙ УГОЛОК ИЗ ${N}`, 50, 82);
  ctx.shadowColor = 'transparent';
  drawTomb(ctx, w, art, 150, 130, 420, 445, 1);
  const RX = 740, RW = W - RX - 50;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  ctx.font = '800 24px "Trebuchet MS", Arial, sans-serif';
  wrap(ctx, `прошёл ${pairsWord(path.length)} и обыграл:`, RW).forEach((l, i) => ctx.fillText(l, RX, 140 + i * 32));
  flowStrike(ctx, path.map(p => p.beat.name), RX, 200, RW, 360, 40, 'left');
  ctx.fillStyle = '#fff'; ctx.font = '900 24px "Trebuchet MS", Arial, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(SITE_URL, W - 50, H - 34);
  if (art.shotNote) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '14px "Courier New", monospace'; ctx.textAlign = 'left'; ctx.fillText(art.shotNote, 50, H - 34); }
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
  const text = `Мой любимый уголок старого рунета — ${B.champ.name}. А ваш?`;
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], text }); } catch (e) { /* отменено */ }
  } else download(cv, 'runet-story.png');
}
function bindDuel() {
  $('#duel-a').addEventListener('click', () => choose('a'));
  $('#duel-b').addEventListener('click', () => choose('b'));
  $('#duel-skip').addEventListener('click', duelSkip);
  $('#duel-auto').addEventListener('click', duelAuto);
  $('#duel-reseed').addEventListener('click', () => { if (confirm('Сбросить все выборы и начать сетку заново?')) bracketStart(true, MODE); });
  $('#again-btn').addEventListener('click', () => { bracketStart(true, MODE); $('#duel').scrollIntoView({ behavior: 'smooth' }); });
  $$('.mode-btn').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.mode === MODE) return;
    if (pairsDone() > 0 && !B.champ && !confirm('Начать другую игру? Текущие выборы сбросятся.')) return;
    window.track && track('bracket_mode', { mode: b.dataset.mode });
    bracketStart(true, b.dataset.mode);
  }));
  $('#mode-full-n').textContent = SITES.length; $('#mode-full-pairs').textContent = SITES.length - 1;
  $('#download-story').addEventListener('click', () => download($('#story-canvas'), 'runet-story.png'));
  $('#download-wide').addEventListener('click', () => download($('#wide-canvas'), 'runet.png'));
  $('#share-btn').addEventListener('click', doShare);
  bindGate();
  bracketStart(false);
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
// «поделиться сайтом»
(function () {
  $('#share-site').addEventListener('click', async e => {
    e.preventDefault();
    const data = { title: document.title, text: 'Кладбище старого рунета', url: location.href.split('#')[0] };
    if (navigator.share) { try { await navigator.share(data); } catch (err) {} return; }
    try { await navigator.clipboard.writeText(data.url); e.currentTarget.querySelector('span').textContent = 'Ссылка скопирована'; } catch (err) {}
  });
})();
buildHero(); buildTicker(); buildArchive(); buildGrid(); bindModal(); bindDuel(); bindToc(); randomGlitches();
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(renderGrid, 200); });
})();
