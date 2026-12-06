/* «Мартовский кот» — реконструкция флэш-игры с VKids.ru (2002).
   По заявке «Мяукалки» (Gaid, 14.12.2001): «полно кошек мешают вам спать. Обычный чел обливает их из ведра.
   Каждую котяру надо поразить 3 раза. Одно попадание парализует кошку. От уровня к уровню кошек больше, времени меньше».
   Сцена — по сохранившемуся скриншоту: дом с балконом-колоннадой, забор, пауза слева, кошки и уровень справа. */
(() => {
'use strict';
const root = document.getElementById('cat-game');
if (!root) return;
const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
const W = 640, H = 480;
const ORIGINAL_RECORDS = [ // книга рекордов VKids, апрель 2002 (web.archive.org)
  ['lynx', 3143], ['kykysya', 2542], ['Shanti', 2418], ['Nastusha2002', 2392], ['chicane', 2312],
  ['snowflake', 2308], ['EatFromMyAss', 2296], ['rudex', 2266], ['cain', 2234], ['Koodookat', 2208]
];
const RKEY = 'pamyat_cat_records';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

// места, где сидят коты (x, y — точка лап)
let SPOTS = [
  { x: 60, y: 392 }, { x: 150, y: 392 }, { x: 500, y: 392 }, { x: 585, y: 392 },   // забор
  { x: 205, y: 252 }, { x: 440, y: 252 },                                           // перила балкона
  { x: 250, y: 118 }, { x: 395, y: 118 }, { x: 322, y: 96 },                        // крыша
  { x: 520, y: 150 }, { x: 110, y: 170 },                                           // труба, соседняя крыша
  { x: 590, y: 300 }                                                                // мусорный бак
];
// места на перерисованном фоне по скриншоту (img/cat-bg.jpg)
const SPOTS_ART = [
  { x: 245, y: 197 }, { x: 330, y: 196 }, { x: 430, y: 196 },                       // крыша (левый край занят героем)
  { x: 179, y: 364 }, { x: 246, y: 350 }, { x: 310, y: 357 }, { x: 377, y: 350 }, { x: 444, y: 341 }, // подоконники
  { x: 112, y: 238 }, { x: 538, y: 202 },                                           // обломки труб
  { x: 46, y: 304 }, { x: 88, y: 295 }, { x: 566, y: 317 },                         // забор и калитка
  { x: 488, y: 426 }, { x: 300, y: 470 }                                            // ведро, цоколь
];
// картинки: фон и коты (обычный и мокрый) — по 4 расцветки
const ART = { bg: null, cats: [], wet: [], hero: [] };
// герой в красном колпаке на левом краю крыши: позы «стоит», «замах», «выплеск»
const HERO = { x: 168, y: 201, h: 96, foot: [100, 84, 71] };
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
Promise.all([0, 1, 2].map(i => loadImg(`img/hero-${i}.png`))).then(h => { if (h.every(Boolean)) { ART.hero = h; if (!S || mode !== 'play') draw(); } });
Promise.all([loadImg('img/cat-bg.jpg'), ...[0, 1, 2, 3].map(i => loadImg(`img/cat-${i}.png`)), ...[0, 1, 2, 3].map(i => loadImg(`img/cat-${i}-wet.png`))])
  .then(([bg, ...c]) => {
    if (!bg || c.some(x => !x)) return;
    ART.bg = bg; ART.cats = c.slice(0, 4); ART.wet = c.slice(4); SPOTS = SPOTS_ART;
    if (!S || mode !== 'play') draw();
  });
const COLORS = [['#8a8a8a', '#5c5c5c'], ['#e08a2e', '#a85d14'], ['#2b2b2b', '#111'], ['#f2efe6', '#c9c3b4'], ['#b07a4a', '#6e4826']];

let S = null, raf = 0, last = 0, mouse = { x: W / 2, y: H / 2 }, paused = false, mode = 'title';
const stars = Array.from({ length: 60 }, () => [Math.random() * W, Math.random() * 90, Math.random() * 1.5 + .5]);

function newGame() { S = { level: 1, score: 0, sleep: 100 }; startLevel(); }
function startLevel() {
  const L = S.level;
  Object.assign(S, {
    toSpawn: 2 + L * 2, cats: [], drops: [], splashes: [], texts: [],
    time: Math.max(22, 62 - L * 6), maxOnScreen: Math.min(2 + Math.ceil(L / 2), 6),
    spawnIn: 0.6, catSpeed: 1 + L * 0.12, sleep: Math.min(100, S.sleep + 30)
  });
  S.total = S.toSpawn; S.gone = 0;
  mode = 'play'; paused = false;
}
function freeSpot() {
  const taken = new Set(S.cats.filter(c => !c.leaving).map(c => c.spot));
  const free = SPOTS.map((_, i) => i).filter(i => !taken.has(i));
  return free.length ? pick(free) : null;
}
function spawnCat() {
  const i = freeSpot(); if (i === null) return;
  const sp = SPOTS[i], col = pick(COLORS);
  S.cats.push({ spot: i, x: sp.x, y: sp.y + 30, ty: sp.y, hits: 0, frozen: 0, meow: rnd(.3, 1.2), say: 0,
    t: 0, leaving: false, vx: 0, dir: Math.random() < .5 ? -1 : 1, col, kind: Math.floor(Math.random() * 4), hopIn: rnd(4, 8) / S.catSpeed, appear: 0 });
  S.toSpawn--;
}
function throwWater(x, y) {
  if (mode !== 'play' || paused) return;
  if (ART.bg && ART.hero.length) {
    S.heroDir = x < HERO.x ? -1 : 1; S.throwT = .38;
    S.drops.push({ sx: HERO.x + 60 * S.heroDir, sy: HERO.y - 50, x, y, t: -.35 });   // вода вылетает, когда ведро опрокинуто
  } else S.drops.push(ART.bg ? { sx: x < W / 2 ? 120 : 520, sy: H + 20, x, y, t: 0 } : { sx: 322, sy: 230, x, y, t: 0 });
}
function hitAt(x, y) {
  let hit = null;
  for (const c of S.cats) {
    if (c.leaving || c.appear < 1) continue;
    const hw = ART.bg ? 28 : 30, hh = ART.bg ? 72 : 50;
    if (Math.abs(x - c.x) < hw && y > c.y - hh && y < c.y + 6) { hit = c; break; }
  }
  S.splashes.push({ x, y, t: 0 });
  if (!hit) return;
  hit.hits++; hit.frozen = 1.6; hit.say = 0;
  S.score += 5; addText(hit.x, hit.y - 60, '+5', '#fff');
  if (hit.hits >= 3) {
    hit.leaving = true; hit.vx = (hit.x < W / 2 ? -1 : 1) * 260; hit.frozen = 0;
    S.score += 30; S.gone++; addText(hit.x, hit.y - 80, 'брысь! +30', '#ff0');
  }
}
function addText(x, y, t, c) { S.texts.push({ x, y, t, c, life: 1 }); }

function update(dt) {
  if (mode !== 'play' || paused) return;
  S.time -= dt;
  S.spawnIn -= dt;
  const active = S.cats.filter(c => !c.leaving).length;
  if (S.toSpawn > 0 && S.spawnIn <= 0 && active < S.maxOnScreen) { spawnCat(); S.spawnIn = rnd(.8, 2.2) / S.catSpeed; }
  let meowing = 0;
  for (const c of S.cats) {
    c.t += dt; c.appear = Math.min(1, c.appear + dt * 3);
    if (c.leaving) { c.x += c.vx * dt; c.y -= 40 * dt; continue; }
    c.y += (c.ty - c.y) * Math.min(1, dt * 10);
    if (c.frozen > 0) { c.frozen -= dt; continue; }
    meowing++;
    c.meow -= dt; if (c.meow <= 0) { c.say = .9; c.word = pick(['МЯУ!', 'МЯУУ', 'МРРАУ']); c.meow = rnd(.8, 2) / S.catSpeed; }
    c.say = Math.max(0, c.say - dt);
    c.hopIn -= dt;
    if (c.hopIn <= 0) {             // перепрыгнуть на другое место
      const i = freeSpot();
      if (i !== null) { c.spot = i; c.x = SPOTS[i].x; c.ty = SPOTS[i].y; c.y = SPOTS[i].y + 20; c.appear = .3; }
      c.hopIn = rnd(4, 8) / S.catSpeed;
    }
  }
  S.cats = S.cats.filter(c => c.x > -80 && c.x < W + 80);
  S.sleep = Math.max(0, S.sleep - meowing * dt * (2.2 + S.level * .35));
  S.throwT = Math.max(0, (S.throwT || 0) - dt);
  for (const d of S.drops) { d.t += dt / .28; if (d.t >= 1 && !d.done) { d.done = true; hitAt(d.x, d.y); } }
  S.drops = S.drops.filter(d => !d.done);
  S.splashes.forEach(s => s.t += dt * 2.5); S.splashes = S.splashes.filter(s => s.t < 1);
  S.texts.forEach(t => { t.life -= dt; t.y -= 30 * dt; }); S.texts = S.texts.filter(t => t.life > 0);
  if (S.gone >= S.total) { S.score += Math.round(S.time) * 4 + Math.round(S.sleep); mode = 'clear'; return; }
  if (S.time <= 0 || S.sleep <= 0) { mode = 'over'; S.reason = S.sleep <= 0 ? 'Вы так и не уснули.' : 'Наступило утро.'; showRecordForm(); }
}

// ---------- рисование ----------
function sky() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1240'); g.addColorStop(1, '#3a3f7a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; stars.forEach(([x, y, r]) => { ctx.globalAlpha = .5 + Math.random() * .5; ctx.fillRect(x, y, r, r); }); ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(560, 60, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b1240'; ctx.beginPath(); ctx.arc(572, 52, 24, 0, Math.PI * 2); ctx.fill();
  // соседние дома
  ctx.fillStyle = '#20264f';
  ctx.fillRect(0, 190, 150, 220); ctx.beginPath(); ctx.moveTo(-10, 190); ctx.lineTo(75, 150); ctx.lineTo(160, 190); ctx.fill();
  ctx.fillRect(500, 170, 140, 240); ctx.fillRect(505, 120, 30, 50);
  ctx.fillStyle = '#e8c24a'; [[30, 230], [95, 230], [30, 300], [560, 210], [600, 260]].forEach(([x, y]) => ctx.fillRect(x, y, 22, 28));
}
function house() {
  // крыша
  ctx.fillStyle = '#7a3b22'; ctx.beginPath(); ctx.moveTo(175, 140); ctx.lineTo(322, 100); ctx.lineTo(470, 140); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3d1a0c'; ctx.lineWidth = 3; ctx.stroke();
  // фасад
  ctx.fillStyle = '#d9c48f'; ctx.fillRect(185, 140, 275, 250);
  ctx.strokeStyle = '#6b5a30'; ctx.lineWidth = 3; ctx.strokeRect(185, 140, 275, 250);
  ctx.strokeStyle = 'rgba(107,90,48,.35)'; ctx.lineWidth = 1;
  for (let y = 160; y < 390; y += 22) { ctx.beginPath(); ctx.moveTo(186, y); ctx.lineTo(459, y); ctx.stroke(); }
  // окна
  [[215, 160], [395, 160]].forEach(([x, y]) => {
    ctx.fillStyle = '#1b1f3d'; ctx.fillRect(x, y, 36, 46); ctx.strokeStyle = '#6b5a30'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 36, 46);
    ctx.beginPath(); ctx.moveTo(x + 18, y); ctx.lineTo(x + 18, y + 46); ctx.moveTo(x, y + 23); ctx.lineTo(x + 36, y + 23); ctx.stroke();
  });
  // балконная дверь, откуда светит
  ctx.fillStyle = '#ffe9a0'; ctx.fillRect(292, 168, 60, 84);
  ctx.strokeStyle = '#6b5a30'; ctx.strokeRect(292, 168, 60, 84);
  // балкон с колоннадой — как на скриншоте
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(190, 252, 265, 14); ctx.fillRect(190, 318, 265, 16);
  ctx.strokeStyle = '#6b5a30'; ctx.lineWidth = 2; ctx.strokeRect(190, 252, 265, 14); ctx.strokeRect(190, 318, 265, 16);
  for (let x = 205; x < 450; x += 40) {
    ctx.fillStyle = '#efe6cf'; ctx.beginPath(); ctx.ellipse(x + 10, 292, 9, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b5a30'; ctx.stroke();
  }
  // дверь подъезда
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(300, 340, 44, 50);
}
function player() {
  const bob = Math.sin(performance.now() / 300) * 1.5;
  ctx.save(); ctx.translate(322, 232 + bob);
  // ведро
  const ang = Math.atan2(mouse.y - 232, mouse.x - 322);
  ctx.save(); ctx.rotate(Math.max(-2.6, Math.min(-.5, ang)) + Math.PI / 2);
  ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(-10, -34); ctx.lineTo(10, -34); ctx.lineTo(7, -16); ctx.lineTo(-7, -16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a525a'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  // чел в пижаме и красном колпаке
  ctx.fillStyle = '#c8323a'; ctx.fillRect(-13, -6, 26, 26);
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -16, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8323a'; ctx.beginPath(); ctx.moveTo(-13, -20); ctx.lineTo(13, -20); ctx.lineTo(16, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(16, -40, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-2, -16); ctx.moveTo(3, -16); ctx.lineTo(7, -16); ctx.stroke(); // сонные глаза
  ctx.restore();
}
function fence() {
  for (let x = 0; x < W; x += 28) {
    const h = 88 + (x * 7 % 13);
    ctx.fillStyle = (x / 28) % 2 ? '#8b6a43' : '#7c5c38';
    ctx.beginPath(); ctx.moveTo(x + 2, H); ctx.lineTo(x + 2, H - h + 8); ctx.lineTo(x + 14, H - h); ctx.lineTo(x + 26, H - h + 8); ctx.lineTo(x + 26, H); ctx.fill();
    ctx.strokeStyle = '#3d2a14'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = '#5e4326'; ctx.fillRect(0, 410, W, 10); ctx.fillRect(0, 450, W, 10);
  // мусорный бак
  ctx.fillStyle = '#4c6b4f'; ctx.fillRect(565, 300, 52, 60); ctx.fillStyle = '#3b553e'; ctx.fillRect(560, 296, 62, 8);
}
function cat(c) {
  if (ART.bg) return catSprite(c);
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.leaving ? (c.vx > 0 ? -1 : 1) : c.dir, 1);
  const s = .75 + .25 * c.appear, wet = c.frozen > 0;
  ctx.scale(s, s);
  const [body, dark] = c.col;
  // хвост
  ctx.strokeStyle = dark; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
  const tw = wet ? 0 : Math.sin(c.t * 4) * 8;
  ctx.moveTo(14, -10); ctx.quadraticCurveTo(34, -18, 28 + tw, -44); ctx.stroke();
  // тело
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -16, 18, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
  // голова
  ctx.beginPath(); ctx.arc(-6, -38, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, -44); ctx.lineTo(-16, -58); ctx.lineTo(-8, -49); ctx.moveTo(-3, -50); ctx.lineTo(4, -58); ctx.lineTo(6, -44); ctx.fill(); ctx.stroke();
  // глаза
  if (wet) {
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath();
    [[-12, -40], [-2, -40]].forEach(([x, y]) => { ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); }); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffe14a'; [[-12, -40], [-2, -40]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#000'; [[-12, -40], [-2, -40]].forEach(([x, y]) => ctx.fillRect(x - .8, y - 3.5, 1.6, 7));
  }
  if (c.say > 0) { ctx.fillStyle = '#e44'; ctx.beginPath(); ctx.ellipse(-7, -31, 3, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // капли и счётчик попаданий
  if (wet) {
    ctx.fillStyle = '#7fd0ff';
    for (let i = 0; i < 4; i++) { const k = (c.t * 2 + i / 4) % 1; ctx.fillRect(c.x - 18 + i * 11, c.y - 50 + k * 40, 2, 5); }
  }
  if (!c.leaving) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < c.hits ? '#4fb7ff' : 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(c.x - 10 + i * 10, c.y - 66, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (c.say > 0 && !c.leaving) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    const bx = c.x + (c.x > W / 2 ? -70 : 18), by = c.y - 92;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, 56, 22, 8) : ctx.rect(bx, by, 56, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.font = 'bold 13px "Comic Sans MS", Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(c.word || 'МЯУ!', bx + 28, by + 11);
  }
}
function catSprite(c) {
  const wet = c.frozen > 0 || c.leaving, img = (wet ? ART.wet : ART.cats)[c.kind];
  const h = 74 * (.7 + .3 * c.appear), w = img.width * h / img.height;
  const yowl = !wet && c.say > 0 ? 1 + Math.sin(c.t * 30) * .04 : 1;       // трясётся, когда орёт
  ctx.save(); ctx.translate(c.x, c.y);
  if (c.leaving) { ctx.rotate((c.vx > 0 ? 1 : -1) * .5); ctx.globalAlpha = Math.max(0, 1 - Math.abs(c.x - SPOTS[c.spot].x) / 260); }
  ctx.scale(c.dir, yowl);
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
  if (!c.leaving) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < c.hits ? '#4fb7ff' : 'rgba(255,255,255,.55)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(c.x - 10 + i * 10, c.y - h - 8, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  if (c.say > 0 && !c.leaving) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    const bx = c.x + (c.x > W / 2 ? -86 : 22), by = c.y - h - 4;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, 60, 22, 8) : ctx.rect(bx, by, 60, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.font = 'bold 13px "Comic Sans MS", Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(c.word || 'МЯУ!', bx + 30, by + 11);
  }
}
function hero() {
  if (!ART.hero.length) return;
  const T = S ? S.throwT || 0 : 0, k = T > .22 ? 1 : T > 0 ? 2 : 0, img = ART.hero[k];
  const sc = HERO.h / img.height, dir = S && S.heroDir || 1;
  const bob = k === 0 ? Math.sin(performance.now() / 400) * 1 : 0;
  ctx.save(); ctx.translate(HERO.x, HERO.y + bob); ctx.scale(dir * sc, sc);
  ctx.drawImage(img, -HERO.foot[k], -img.height);
  ctx.restore();
}
function water() {
  for (const d of S.drops) {
    if (d.t < 0) continue;
    const t = Math.min(1, d.t), x = d.sx + (d.x - d.sx) * t, y = d.sy + (d.y - d.sy) * t - Math.sin(t * Math.PI) * 40;
    ctx.fillStyle = 'rgba(120,200,255,.9)'; ctx.beginPath(); ctx.arc(x, y, 8 - t * 3, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of S.splashes) {
    ctx.strokeStyle = `rgba(150,215,255,${1 - s.t})`; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 6 + s.t * 26; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * r * .5, s.y + Math.sin(a) * r * .5); ctx.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); ctx.stroke(); }
  }
}
function hud() {
  // пауза как в оригинале — бежевый круг с двумя полосками
  ctx.fillStyle = '#efe3b8'; ctx.beginPath(); ctx.arc(32, 32, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b5a30'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#6b5a30'; if (paused) { ctx.beginPath(); ctx.moveTo(26, 21); ctx.lineTo(42, 32); ctx.lineTo(26, 43); ctx.fill(); } else { ctx.fillRect(23, 21, 6, 22); ctx.fillRect(35, 21, 6, 22); }
  // оставшиеся коты — иконки
  const left = S.total - S.gone;
  for (let i = 0; i < Math.min(left, 12); i++) {
    const x = W - 22 - i * 18, y = 20;
    ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.arc(x, y + 4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 6, y + 1); ctx.lineTo(x - 5, y - 7); ctx.lineTo(x - 1, y - 1); ctx.moveTo(x + 1, y - 1); ctx.lineTo(x + 5, y - 7); ctx.lineTo(x + 6, y + 1); ctx.fill();
  }
  ctx.font = 'bold 16px Tahoma, Verdana, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#000'; ctx.fillText(`УРОВЕНЬ: ${S.level}`, W - 13, 39); ctx.fillStyle = '#ffd34a'; ctx.fillText(`УРОВЕНЬ: ${S.level}`, W - 14, 38);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(`ОЧКИ: ${S.score}`, 64, 14);
  ctx.fillText(`ДО УТРА: ${Math.max(0, Math.ceil(S.time))}`, 64, 34);
  // шкала сна
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(170, 14, 150, 14);
  ctx.fillStyle = S.sleep > 35 ? '#7fd0ff' : '#ff5a5a'; ctx.fillRect(170, 14, 150 * S.sleep / 100, 14);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(170.5, 14.5, 150, 14);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Tahoma'; ctx.fillText('СОН', 330, 16);
  // прицел
  if (mode === 'play' && !paused) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 12, 0, Math.PI * 2);
    ctx.moveTo(mouse.x - 18, mouse.y); ctx.lineTo(mouse.x - 6, mouse.y); ctx.moveTo(mouse.x + 6, mouse.y); ctx.lineTo(mouse.x + 18, mouse.y);
    ctx.moveTo(mouse.x, mouse.y - 18); ctx.lineTo(mouse.x, mouse.y - 6); ctx.moveTo(mouse.x, mouse.y + 6); ctx.lineTo(mouse.x, mouse.y + 18); ctx.stroke();
  }
}
function panel(title, lines, btn) {
  ctx.fillStyle = 'rgba(0,0,30,.72)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3366ff'; ctx.fillRect(110, 110, 420, 260); ctx.strokeStyle = '#ffd34a'; ctx.lineWidth = 4; ctx.strokeRect(110, 110, 420, 260);
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.font = '900 34px "Arial Black", Impact, sans-serif'; ctx.fillStyle = '#1a2a80'; ctx.fillText(title, W / 2 + 3, 133); ctx.fillStyle = '#ffd34a'; ctx.fillText(title, W / 2, 130);
  ctx.font = 'bold 15px Tahoma, Verdana, sans-serif'; ctx.fillStyle = '#fff';
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 190 + i * 24));
  if (btn) {
    ctx.fillStyle = '#ffd34a'; ctx.fillRect(W / 2 - 90, 318, 180, 36); ctx.fillStyle = '#1a2a80'; ctx.font = 'bold 16px Tahoma';
    ctx.fillText(btn, W / 2, 328);
  }
}
function draw() {
  ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  if (ART.bg) {
    ctx.drawImage(ART.bg, 0, 0, W, H);
    if (S) [...S.cats].sort((a, b) => a.y - b.y).forEach(cat);
    hero();
  } else {
    sky(); house();
    if (S) S.cats.filter(c => SPOTS[c.spot].y < 300 && !c.leaving).forEach(cat);
    player();
    fence();
    if (S) S.cats.filter(c => SPOTS[c.spot].y >= 300 || c.leaving).forEach(cat);
  }
  if (S) { water(); hud();
    S.texts.forEach(t => { ctx.globalAlpha = Math.max(0, t.life); ctx.fillStyle = t.c; ctx.font = 'bold 16px Tahoma'; ctx.textAlign = 'center'; ctx.fillText(t.t, t.x, t.y); ctx.globalAlpha = 1; });
  }
  if (mode === 'title') panel('МАРТОВСКИЙ КОТ', ['Полно кошек мешают вам спать.', 'Облейте каждую котяру водой три раза —', 'одно попадание её парализует.', 'С каждым уровнем котов больше, а ночь короче.'], 'НАЧАТЬ');
  else if (mode === 'clear') panel(`УРОВЕНЬ ${S.level} ПРОЙДЕН`, [`Очки: ${S.score}`, `Сон восстановлен на 30%`, `Дальше котов будет больше.`], 'ДАЛЬШЕ');
  else if (mode === 'over') panel('ИГРА ОКОНЧЕНА', [S.reason, `Ваш результат: ${S.score}`, `Уровень: ${S.level}`, rankText()], 'ЕЩЁ РАЗ');
  else if (paused) panel('ПАУЗА', ['Коты ждут.'], 'ПРОДОЛЖИТЬ');
}
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  update(dt); draw();
  raf = requestAnimationFrame(loop);
}

// ---------- ввод ----------
function pos(e) { const r = cv.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return { x: (p.clientX - r.left) * W / r.width, y: (p.clientY - r.top) * H / r.height }; }
cv.addEventListener('pointermove', e => { mouse = pos(e); });
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  const p = pos(e); mouse = p;
  if (mode === 'title' || mode === 'over') { if (mode === 'over') hideRecordForm(); newGame(); return; }
  if (mode === 'clear') { S.level++; startLevel(); return; }
  if (Math.hypot(p.x - 32, p.y - 32) < 26 || paused) { paused = !paused; return; }
  throwWater(p.x, p.y);
});
document.addEventListener('keydown', e => { if ((e.key === 'p' || e.key === 'з') && mode === 'play') paused = !paused; });
// пауза, когда игра ушла с экрана
new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) { cancelAnimationFrame(raf); raf = 0; if (mode === 'play') paused = true; }
  else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
})).observe(cv);

// ---------- книга рекордов ----------
function myRecords() { try { return JSON.parse(localStorage.getItem(RKEY) || '[]'); } catch (e) { return []; } }
function allRecords() {
  return ORIGINAL_RECORDS.map(([n, s]) => ({ n, s, old: true })).concat(myRecords().map(r => ({ n: r.n, s: r.s, me: true })))
    .sort((a, b) => b.s - a.s);
}
function rankText() {
  const place = ORIGINAL_RECORDS.filter(([, s]) => s > S.score).length + 1;
  return place <= 10 ? `Это ${place}-е место в книге рекордов 2002 года!` : `До 10-го места в 2002-м: ${ORIGINAL_RECORDS[9][1] - S.score} очков`;
}
function renderRecords() {
  const t = root.querySelector('.cat-records tbody'); if (!t) return;
  t.innerHTML = allRecords().slice(0, 12).map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td>${i + 1}.</td><td>${r.n.replace(/[<>&]/g, '')}${r.old ? '' : ' <small>(2026)</small>'}</td><td>${r.s}</td></tr>`).join('');
}
const form = root.querySelector('.cat-form');
function showRecordForm() { if (!form || S.score <= 0) return; form.hidden = false; form.querySelector('input').value = ''; }
function hideRecordForm() { if (form) form.hidden = true; }
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const n = (form.querySelector('input').value || 'Аноним').trim().slice(0, 16);
  const r = myRecords(); r.push({ n, s: S.score }); r.sort((a, b) => b.s - a.s);
  try { localStorage.setItem(RKEY, JSON.stringify(r.slice(0, 10))); } catch (err) {}
  hideRecordForm(); renderRecords();
  window.track && track('cat_game_record', { score: S.score, level: S.level });
});
renderRecords();
draw();
})();
