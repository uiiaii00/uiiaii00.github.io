{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const C = CONTENT, rnd = (a, b) => a + Math.random() * (b - a);
const make = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e; };
const later = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));

/* ---------- 五個物件：x、y 是草地上的位置（電腦／手機），s 是大小 ---------- */
const ITEMS = [
  { id: 'about',    img: 'tooth',  x: 13, y: 67, mx: 20, my: 36, s: 1.0 },
  { id: 'music',    img: 'deck',   x: 51, y: 34, mx: 56, my: 34, s: .74 },
  { id: 'likes',    img: 'tomato', x: 55, y: 73, mx: 50, my: 75, s: .92 },
  { id: 'cat',      img: 'cat_open', x: 33, y: 62, mx: 25, my: 57, s: 1.0 },
  { id: 'dislikes', img: 'eye',    x: 74, y: 47, mx: 61, my: 54, s: .66 },
];
const pageIds = ITEMS.map(i => i.id), placed = new Set();

$$('[data-c]').forEach(e => C[e.dataset.c] ? e.textContent = C[e.dataset.c] : e.remove());
document.title = C.name;

/* ---------- 換場景 ---------- */
let now = 'hall', busy = false;
function show(id) {
  $$('.view').forEach(v => v.classList.toggle('on', v.id === id)); now = id;
  document.body.classList.toggle('inpage', pageIds.includes(id));
  $('#hall').classList.remove('go'); if (id !== 'music') stopTape(); if (id === 'likes') resetTomato(); $('#' + id).scrollTop = 0; seedAir();
  if (id === 'meadow') hint(placed.size === 5 ? '五個都放好了，點它們可以再進去' : C.meadowHint);
}
async function go(id, wait = 0) {
  if (busy || id === now) return; busy = true;
  await later(wait); $('#veil').classList.add('on'); await later(700);
  show(id); const h = id === 'hall' ? '' : '#' + id;
  if (location.hash !== h) location.hash = h;
  await later(120); $('#veil').classList.remove('on'); busy = false;
}
addEventListener('hashchange', () => { const id = location.hash.slice(1) || 'hall'; if (id !== now && $('#' + id + '.view')) { if (pageIds.includes(id)) fill(id); go(id); } });
$('#portal').onclick = $('#zoom').onclick = () => { $('#hall').classList.add('go'); go('meadow', 850); };
$('#back').onclick = () => go('meadow');

/* 紅框連到放大圖的線 */
function leash() { const z = $('#zoom'), S = $('#hallStage'), k = 1200 / S.clientWidth, x = z.offsetLeft * k, y = z.offsetTop * k, w = z.offsetWidth * k, m = narrow.matches; $('#leash').setAttribute('d', m ? `M510 380L${x} ${y}M690 380L${x + w} ${y}` : `M695 196L${x + w} ${y}M505 504L${x} ${y + z.offsetHeight * k}`); }

/* ---------- 草地與物品欄 ---------- */
const hint = t => $('#hint').textContent = t;
const narrow = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
let held = null;
ITEMS.forEach((it, i) => {
  const src = `images/${it.img}.webp`, name = C[it.id].title;
  const s = it.slot = make('button', 'slot', $('#slots'));
  s.innerHTML = `<span class="in"><img class="hole" src="images/${it.img}_hole.webp" alt=""><img class="real" src="${src}" alt=""><b></b></span>`;
  $('b', s).textContent = name; s.setAttribute('aria-label', name + '，空的');
  const st = s.style; st.setProperty('--ar', PLACES.ar[it.img]); st.setProperty('--s', it.s); st.setProperty('--d', -i * 1.7 + 's');
  s.onclick = () => placed.has(it.id) ? go(it.id) : held ? tryPlace(held, it) : hint(`「${name}」還是空的，到右邊找找看`);
  const b = it.item = make('button', 'item', $('#bagIn')); b.setAttribute('aria-label', '拿起' + name);
  make('img', '', b).src = src; b.firstChild.alt = '';
  b.addEventListener('pointerdown', e => grab(e, it));
  b.addEventListener('click', e => { if (e.detail === 0) hold(it); });   // 鍵盤操作
});
function layout() { ITEMS.forEach(it => { it.slot.style.setProperty('--x', (narrow.matches ? it.mx : it.x) + '%'); it.slot.style.setProperty('--y', (narrow.matches ? it.my : it.y) + '%'); }); }
narrow.addEventListener('change', layout); layout(); addEventListener('resize', leash); leash();

function hold(it) {
  held = it; ITEMS.forEach(o => o.item.classList.toggle('held', o === it)); $('#meadow').classList.toggle('picking', !!it);
  if (it) hint('拿起來了，再點一下它的輪廓');
}
function fill(id) {
  const it = ITEMS.find(o => o.id === id); if (placed.has(id)) return; placed.add(id);
  it.slot.classList.add('full'); it.slot.setAttribute('aria-label', '打開' + C[id].title); it.item.disabled = true; it.item.classList.remove('out');
}
function tryPlace(it, target) {
  hold(null);
  if (it !== target) { target.slot.classList.remove('no'); void target.slot.offsetWidth; target.slot.classList.add('no'); hint('形狀不太一樣，換一個輪廓試試'); return false; }
  fill(it.id); const r = it.slot.getBoundingClientRect();
  for (let k = 0; k < 3; k++) setTimeout(() => wave(r.left + r.width / 2, r.top + r.height * .8), k * 220);
  chime([523, 659, 988]); hint(`${C[it.id].title}，打開了`); go(it.id, 1150); return true;
}
function slotAt(x, y) {   // 靠近就算，不用放得很準
  return ITEMS.filter(o => !placed.has(o.id)).map(o => { const r = o.slot.getBoundingClientRect(); return [o, Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / (Math.max(r.width, r.height) * .62)]; }).filter(a => a[1] < 1).sort((a, b) => a[1] - b[1])[0]?.[0];
}
function grab(e, it) {
  if (e.button || busy || it.item.disabled) return; e.preventDefault(); it.item.focus({ preventScroll: true });
  const home = it.item.getBoundingClientRect(), w = it.slot.getBoundingClientRect().width, x0 = e.clientX, y0 = e.clientY; let g, last;
  const mv = ev => {
    if (ev.pointerId !== e.pointerId) return;
    if (!g) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; hold(null); g = make('img', '', document.body); g.id = 'ghost'; g.src = it.item.firstChild.src; g.style.width = w + 'px'; it.item.classList.add('out'); }
    g.style.transform = `translate(${ev.clientX}px,${ev.clientY}px) translate(-50%,-50%) rotate(${Math.max(-14, Math.min(14, ev.movementX || 0))}deg)`;
    const n = slotAt(ev.clientX, ev.clientY); if (n !== last) { last?.slot.classList.remove('near'); n?.slot.classList.add('near'); last = n; }
  };
  const up = ev => {
    if (ev.pointerId !== e.pointerId) return;
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); last?.slot.classList.remove('near');
    if (!g) { if (ev.type === 'pointerup') hold(held === it ? null : it); return; }
    const t = ev.type === 'pointerup' && slotAt(ev.clientX, ev.clientY);
    if (t && tryPlace(it, t)) return g.remove();
    if (!t) hint(C.meadowHint);
    g.style.transition = 'transform .5s cubic-bezier(.5,0,.3,1),opacity .5s'; g.style.opacity = .3;
    g.style.transform = `translate(${home.left + home.width / 2}px,${home.top + home.height / 2}px) translate(-50%,-50%) scale(.35)`;
    setTimeout(() => { g.remove(); it.item.classList.remove('out'); }, 480);
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function wave(x, y) { const w = make('i', 'wave', document.body); w.style.left = x + 'px'; w.style.top = y + 'px'; setTimeout(() => w.remove(), 1500); }
$('#meadowStage').addEventListener('pointerdown', e => { wave(e.clientX, e.clientY); setTimeout(() => wave(e.clientX, e.clientY), 260); if (held) { hold(null); hint(C.meadowHint); } });

/* ---------- 頁面共用：橢圓文字、金屬牌、紙條、可拖曳貼紙 ---------- */
pageIds.filter(id => id !== 'music').forEach(id => {
  const d = C[id], box = make('div', '', $(`#${id} .oval`)); box.tabIndex = 0;
  make('h2', '', box, d.title); d.text.forEach(t => make('p', '', box, t));
});
function sticker(el, parent, x, y, w, r = 0) { el.classList.add('stick'); const s = el.style; s.setProperty('--x', x + '%'); s.setProperty('--y', y + '%'); if (w) s.setProperty('--w', w); s.setProperty('--r', r + 'deg'); parent.append(el); return el; }
const PLATE_AT = { cat: [[-5, 0, -4]], dislikes: [[-8, 86, 4]] };
for (const id in PLATE_AT) C[id].plates.forEach((words, i) => {
  const at = PLATE_AT[id][i] || [rnd(0, 60), rnd(10, 80), rnd(-5, 5)], p = make('div', 'chrome plate' + ((i + pageIds.indexOf(id)) % 2 ? ' b' : '')), b = make('button', '', p, words[0]); let n = 0;
  b.onclick = () => { if (p.moved) return; b.textContent = words[++n % words.length]; chime([740]); };
  sticker(p, $(`#${id} .play`), at[0], at[1], 0, at[2]);
});
let top = 10;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('.stick'); if (!el || e.button) return;
  const x0 = e.clientX - (el.dx || 0), y0 = e.clientY - (el.dy || 0), sx = e.clientX, sy = e.clientY; el.moved = false; el.style.zIndex = ++top;
  const mv = ev => { if (!el.moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; el.moved = true; el.dx = ev.clientX - x0; el.dy = ev.clientY - y0; el.style.setProperty('--dx', el.dx + 'px'); el.style.setProperty('--dy', el.dy + 'px'); };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
document.addEventListener('dragstart', e => e.preventDefault());

/* ---------- 關於我：牙套橡皮筋 ---------- */
const COLORS = ['#ccaeb9', '#9ca9c8', '#8a4f55', '#fdfbf9', '#767887', '#c23a32', '#545664'];
const bands = PLACES.bands.map(([x, y], i) => {
  const b = make('button', 'band', $('#smile')); make('i', '', b); b.style.left = x + '%'; b.style.top = y + '%'; b.k = i % 4; b.setAttribute('aria-label', '換橡皮筋顏色');
  const paint = () => b.firstChild.style.setProperty('--k', `linear-gradient(${COLORS[b.k]},${COLORS[b.k]})`);
  b.next = () => { b.k = (b.k + 1) % COLORS.length; paint(); }; paint(); b.onclick = () => { b.next(); chime([660 + i * 90]); }; return b;
});
$('#recolor').onclick = () => bands.forEach((b, i) => setTimeout(() => { b.next(); chime([560 + i * 80]); }, i * 90));

/* ---------- 聲音（全部即時合成，不需要音檔） ---------- */
let ac, out;
function audio() {
  if (!ac) try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5;
    const rv = ac.createConvolver(), n = ac.sampleRate * 3.2, buf = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    rv.buffer = buf; const wet = ac.createGain(); wet.gain.value = .55; out.connect(ac.destination); out.connect(rv).connect(wet).connect(ac.destination);
  } catch { return null; }
  ac.resume?.().catch?.(() => {}); return ac;
}
function note(f, v = .16, when = 0, len = 1.8) {
  if (!audio()) return; const t = ac.currentTime + when, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(out);
  [[1, 1], [2.76, .18]].forEach(([m, a]) => { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = f * m; h.gain.value = a; o.connect(h).connect(g); o.start(t); o.stop(t + len); });
}
function hiss(freq, len, v, type = 'lowpass') {   // 果汁、碎玻璃的聲音
  if (!audio()) return; const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = v; s.connect(f).connect(g).connect(out); s.start();
}
const chime = fs => fs.forEach((f, i) => note(f, .07, i * .09, 1));

/* ---------- 歌單：八捲卡帶＋卡帶機 ---------- */
// 每捲卡帶的樣子：p 是底色，ink 是字色，fw 粗細，ls 字距；k 是小旋律的調，bpm 是速度
const TAPES = [
  { p: 'linear-gradient(95deg,#ccaeb9,#9ca9c8)', ink: '#1e2423', fw: 400, ls: '.12em', k: 0, bpm: 72 },
  { p: 'repeating-linear-gradient(90deg,#fdfbf9 0 10px,#e6e2e6 10px 20px)', ink: '#352827', fw: 900, ls: '0', k: 5, bpm: 96 },
  { p: 'linear-gradient(90deg,#9ca9c8 0 2%,#624746 2% 4%,#ccaeb9 4% 6%,#624746 6% 94%,#ccaeb9 94% 96%,#624746 96% 98%,#9ca9c8 98%)', ink: '#fdfbf9', fw: 900, ls: '.3em', k: -2, bpm: 60 },
  { p: 'radial-gradient(circle,#9ca9c84d 1.5px,transparent 2px) 0 0/11px 11px,#23272c', ink: '#c3cde8', fw: 400, ls: '.22em', k: 3, bpm: 84 },
  { p: 'linear-gradient(115deg,#9ca9c8 0 30%,#8794ba 30% 62%,#9ca9c8 62%)', ink: '#141716', fw: 600, ls: '.04em', k: 7, bpm: 108 },
  { p: 'linear-gradient(90deg,#0d0e0d,#4a3638 60%,#624746)', ink: '#ccaeb9', fw: 400, ls: '.34em', k: -5, bpm: 54 },
  { p: 'repeating-linear-gradient(135deg,#ccaeb9 0 15px,#c19ca9 15px 30px)', ink: '#352827', fw: 900, ls: '.08em', k: 2, bpm: 120 },
  { p: 'linear-gradient(#545664 50%,#433f46 50%)', ink: '#fdfbf9', fw: 600, ls: '.16em', k: -7, bpm: 66 },
];
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880], pond = $('#pond'), pc = pond.getContext('2d'); let drops = [];
const ripple = (x, y, s = 1) => drops.push({ x, y, s, t: 0 });
pond.addEventListener('pointerdown', e => { ripple(e.clientX, e.clientY, 1.2); note(SCALE[Math.min(9, Math.floor(e.clientX / innerWidth * 10))]); });

const rack = $('#rack'), SONGS = C.music.songs, N = SONGS.length; $('.mtitle').textContent = C.music.title;
const tapes = SONGS.map((s, i) => {
  const look = TAPES[i % TAPES.length], dress = el => { el.style.cssText = `--p:${look.p};--ink:${look.ink};--fw:${look.fw};--ls:${look.ls}`; return el; };
  const spine = dress(make('div', 'spine', rack)), sp = make('div', '', spine); make('small', '', sp, String(i + 1)); make('b', '', sp, s.name); make('small', '', sp, s.by);
  const front = dress(make('div', 'tape', rack)), sh = make('div', 'shell', make('div', '', front)), lb = make('div', 'label', sh);
  const hd = make('header', '', lb); make('b', '', hd, s.name); make('span', '', hd, s.by);
  const re = make('div', 'reels', lb); make('i', 'hub', re); make('i', 'hub', re);
  const ft = make('footer', '', lb); make('span', '', ft, `第 ${i + 1} 捲，共 ${N} 捲`);
  if (s.link) { const a = make('a', '', ft, '去聽這首'); a.href = s.link; a.target = '_blank'; a.rel = 'noopener'; }
  make('i', '', sh); return { i, spine, front, inner: front.firstChild, look };
});
let pos = 0, want = 0, loaded = -1, playing = false, timer = 0, secs = 0, clock = 0, song = null, rackH = 0;
const mod = n => ((n % N) + N) % N, topTape = () => mod(Math.round(want));
function rackDraw() {   // pos 往前一格，下一捲就翻到最上面露出正面
  const w = rack.clientWidth, h = rack.clientHeight; if (!w) return; rackH = h;
  const fh = Math.min(w * .64, h * .5), sh = (h - fh) / (N - 1), a = Math.floor(pos + 1e-6), t = Math.max(0, pos - a);
  rack.style.setProperty('--fh', fh + 'px'); rack.style.setProperty('--sh', sh + 'px');
  for (const o of tapes) {
    const k = mod(o.i - a), f = o.front.style, q = o.spine.style; let fy = 0, fhh = 0, sy, sa = 1;
    if (k === 0) { fhh = fh * (1 - t); o.inner.style.top = (fhh - fh) + 'px'; sy = h - sh * t; sa = t ? 1 : 0; }
    else if (k === 1) { fy = fh * (1 - t); fhh = t ? sh + (fh - sh) * t : 0; o.inner.style.top = 0; sy = fy; sa = 1 - Math.min(1, t * 2.2); }
    else sy = fh + sh - sh * t + (k - 2) * sh;
    f.visibility = fhh > 1 ? '' : 'hidden'; f.height = fhh + 'px'; f.transform = `translateY(${fy}px)`; f.opacity = k === 1 ? Math.min(1, t * 2) : 1;
    q.transform = `translateY(${sy}px)`; q.opacity = sa; q.visibility = sa ? '' : 'hidden';
  }
}
const slide = d => { want = Math.round(want) + d; };
let wheelIdle; rack.addEventListener('wheel', e => { e.preventDefault(); want += Math.max(-1, Math.min(1, e.deltaY * .006)); clearTimeout(wheelIdle); wheelIdle = setTimeout(() => want = Math.round(want), 140); }, { passive: false });
rack.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('a')) return; const y0 = e.clientY, w0 = want, r = rack.getBoundingClientRect(); let moved = false; rack.setPointerCapture(e.pointerId);
  const mv = ev => { const d = ev.clientY - y0; if (Math.abs(d) > 6) moved = true; if (moved) want = w0 - d / (r.height * .16); };
  const up = ev => {
    rack.removeEventListener('pointermove', mv); rack.removeEventListener('pointerup', up); rack.removeEventListener('pointercancel', up); want = Math.round(want); if (moved || ev.type !== 'pointerup') return;
    const y = ev.clientY - r.top, fh = Math.min(rack.clientWidth * .64, r.height * .5); if (y < fh) insert(topTape()); else { slide(1 + Math.floor((y - fh) / ((r.height - fh) / (N - 1)))); chime([523]); }
  };
  rack.addEventListener('pointermove', mv); rack.addEventListener('pointerup', up); rack.addEventListener('pointercancel', up);
});
rack.addEventListener('keydown', e => { if (e.key === 'ArrowDown') slide(1); else if (e.key === 'ArrowUp') slide(-1); else if (e.key === 'Enter' || e.key === ' ') insert(topTape()); else return; e.preventDefault(); });

const win = $('#win'), dk = PLACES.deck, count = $('#count'), nowText = $('#nowPlaying'); $('#deck').style.setProperty('--dar', PLACES.ar.deck_front);
[[win, dk.win], [count, dk.count]].forEach(([el, r]) => ['left', 'top', 'width', 'height'].forEach((k, i) => el.style[k] = r[i] + '%'));
let inserting = 0;
function insert(i) {
  stopTape(); audio(); clearTimeout(inserting); const o = tapes[i], a = rack.getBoundingClientRect(), b = win.getBoundingClientRect(), g = o.front.cloneNode(true), fh = parseFloat(rack.style.getPropertyValue('--fh')); win.classList.remove('has');
  Object.assign(g.style, { position: 'fixed', zIndex: 44, left: a.left + 'px', top: a.top + 'px', right: 'auto', width: a.width + 'px', height: fh + 'px', visibility: 'visible', opacity: 1, transform: 'none', transformOrigin: '0 0', transition: 'transform .6s cubic-bezier(.5,0,.3,1),opacity .2s .45s', pointerEvents: 'none' }); g.style.setProperty('--fh', fh + 'px'); g.firstChild.style.top = 0;
  document.body.append(g); void g.offsetWidth; g.style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / fh})`; g.style.opacity = 0; setTimeout(() => g.remove(), 700);
  inserting = setTimeout(() => { if (now !== 'music') return; loaded = i; win.classList.add('has'); win.style.setProperty('--p', o.look.p); win.style.setProperty('--ink', o.look.ink); $('b', win).textContent = SONGS[i].name; secs = 0; hiss(900, .07, .5); playTape(); }, calm ? 0 : 640);
}
let step = 4;
function tick() {   // 沒有音檔時的小旋律
  const L = tapes[loaded].look, f = 2 ** (L.k / 12), beat = 60000 / L.bpm; step = Math.max(0, Math.min(9, step + Math.round(rnd(-2.6, 2.6)))); note(SCALE[step] * f, rnd(.07, .13)); if (Math.random() < .35) note(SCALE[step % 5] / 2 * f, .08, 0, 3);
  ripple(innerWidth * (.4 + step * .058), innerHeight * rnd(.25, .95), rnd(.6, 1.2)); timer = setTimeout(tick, beat * [.5, .5, 1, 1.5][Math.floor(rnd(0, 4))]);
}
const showCount = () => count.textContent = String(secs % 1000).padStart(3, '0');
function playTape() {
  if (loaded < 0) return insert(topTape()); playing = true; const s = SONGS[loaded];
  $('#music').classList.add('on-air'); $('#playBtn').textContent = '停止'; nowText.textContent = `正在播放：${s.name}，${s.by}`; showCount(); clock = setInterval(() => { secs++; showCount(); }, 1000);
  if (s.file) { const au = song = new Audio(s.file); au.onended = stopTape; au.play().catch(() => { if (song !== au) return; stopTape(); nowText.textContent = '找不到這個音檔：' + s.file; }); } else tick();
}
function stopTape() { clearTimeout(timer); clearTimeout(inserting); clearInterval(clock); song?.pause(); song = null; playing = false; $('#music').classList.remove('on-air'); $('#playBtn').textContent = '播放'; nowText.textContent = loaded < 0 ? '點最上面的卡帶，放進去聽' : '停下來了'; }
stopTape();
const toggle = () => { if (playing) { hiss(700, .06, .5); stopTape(); } else if (loaded !== topTape()) insert(topTape()); else playTape(); };
$('#playBtn').onclick = toggle; $('#deck').onclick = toggle;
const skip = d => { const was = playing; slide(d); chime([523]); if (was) { stopTape(); inserting = setTimeout(() => insert(topTape()), 420); } }; $('#prev').onclick = () => skip(-1); $('#next').onclick = () => skip(1);

/* ---------- 喜歡的事：溫室丟番茄 ---------- */
const spin = new Image(); spin.src = 'images/spin.webp'; const catPic = new Image(); catPic.src = 'images/cat_open.webp';
const house = $('#house'), hc = house.getContext('2d'), said = $('#said'), WORDS = C.likes.panes.slice(0, 9);
let panes = WORDS.map(() => ({ out: false, at: 0, edge: [] })), flying = [], bits = [], splats = [], puss = { i: -1, t: 0, wait: 1500, angry: 0 }, hw = 0, hh = 0, doneAt = 0;
const REDS = ['#7d1f22', '#a72f2c', '#c23a32', '#d8553f'], FONT = '"Noto Serif TC",serif';
function box() { const w = Math.min(hw * .74, hh * .80), h = w * .84; return { x: hw * .57 - w / 2 + (calm ? 0 : Math.sin(performance.now() / 2600) * hw * .03), y: hh * .29, w, h, c: w / 3, r: h / 3 }; }
const paneAt = (x, y) => { const b = box(), c = Math.floor((x - b.x) / b.c), r = Math.floor((y - b.y) / b.r); return c < 0 || c > 2 || r < 0 || r > 2 || !panes[r * 3 + c] ? -1 : r * 3 + c; };
const blob = (R, n = 11) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = R * (i % 2 ? rnd(.42, .7) : rnd(.8, 1.25)); return [Math.cos(a) * q, Math.sin(a) * q]; });
function toss(x, y) { flying.push({ x0: hw * .5, y0: hh + 40, x, y, t: 0, back: false, r: rnd(0, 30) }); hiss(420, .12, .12); }
house.addEventListener('pointerdown', e => { const r = house.getBoundingClientRect(); toss(e.clientX - r.left, e.clientY - r.top); });
house.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); const left = panes.map((p, i) => p.out ? -1 : i).filter(i => i >= 0), i = left.length ? left[Math.floor(rnd(0, left.length))] : 4, b = box(); toss(b.x + (i % 3 + .5) * b.c, b.y + (Math.floor(i / 3) + .5) * b.r); });
function land(f) {   // 回傳 true 表示番茄還要繼續飛（被公主拍回來）
  const i = paneAt(f.x, f.y), b = box();
  if (i >= 0 && i === puss.i && puss.t > .3 && puss.t < 1.85) { puss.angry = 1; puss.t = Math.min(puss.t, 1.1); f.back = true; f.t = 0; hiss(1500, .08, .5); return true; }
  hiss(600, .22, .7);
  if (i >= 0 && !panes[i].out) {
    Object.assign(panes[i], { out: true, at: performance.now(), edge: Array.from({ length: 16 }, () => rnd(.03, .17)) }); said.textContent = WORDS[i]; hiss(4200, .35, .5, 'highpass'); [2093, 2637, 3136].forEach((q, k) => note(q * rnd(.95, 1.05), .035, k * .04, .5));
    for (let k = 0; k < 20; k++) { const s = rnd(6, b.c * .2); bits.push({ x: f.x + rnd(-.4, .4) * b.c, y: f.y + rnd(-.4, .4) * b.r, vx: rnd(-4, 4), vy: rnd(-6, 1), a: rnd(0, 6), va: rnd(-.2, .2), p: [[-s, -s * rnd(.2, 1)], [s * rnd(.4, 1), -s * .3], [rnd(-.3, .3) * s, s]], c: ['#9ca9c8aa', '#fdfbf999', '#767887aa'][k % 3] }); }
    if (panes.every(p => p.out)) doneAt = performance.now() + 900;
  } else splats.push({ x: f.x - b.x, y: f.y - b.y, p: blob(b.c * .17), t: 0 });
  for (let k = 0; k < 14; k++) { const s = rnd(3, 11); bits.push({ x: f.x, y: f.y, vx: rnd(-5, 5), vy: rnd(-7, 2), a: 0, va: rnd(-.3, .3), p: [[-s, 0], [0, -s], [s, s * .5]], c: REDS[k % 4] }); }
  return false;
}
let wipe = 0;
function screenSplat(text) {
  const el = $('#splat'), w = innerWidth, h = innerHeight, m = Math.min(w, h), P = (x, y, r, c) => { const n = r > 90 ? 20 : 9, b = blob(r, n).map(q => [x + q[0], y + q[1]]), mid = i => { const u = b[i % n], v = b[(i + 1) % n]; return ((u[0] + v[0]) / 2).toFixed() + ' ' + ((u[1] + v[1]) / 2).toFixed(); }; return `<path fill="${c}" d="M${mid(n - 1)}${b.map((q, i) => `Q${q[0].toFixed()} ${q[1].toFixed()} ${mid(i)}`).join('')}Z"/>`; };
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${P(w / 2, h / 2, m * .44, '#8f2625')}${P(w / 2 + 10, h / 2 - 10, m * .34, '#b5342e')}${Array.from({ length: 9 }, () => P(rnd(0, w), rnd(0, h), rnd(.03, .1) * m, REDS[Math.floor(rnd(0, 4))])).join('')}${Array.from({ length: 8 }, () => `<ellipse cx="${w / 2 + rnd(-.3, .3) * m}" cy="${h / 2 + rnd(-.26, .26) * m}" rx="7" ry="11" fill="#e3b877"/>`).join('')}</svg>`;
  if (text) make('b', '', el, text); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); hiss(380, .45, 1); clearTimeout(wipe); wipe = setTimeout(() => el.classList.remove('on'), 2550);
}
function drawTomato(g, x, y, s, f) { if (!spin.naturalWidth) return; const c = spin.naturalWidth / 6, i = Math.floor(f) % 30; g.drawImage(spin, i % 6 * c, Math.floor(i / 6) * c, c, c, x - s / 2, y - s / 2, s, s); }
const path = (g, p, x, y) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(x + q[0], y + q[1]) : g.moveTo(x + q[0], y + q[1])); g.closePath(); };
function moveBits(list, g, dt, floor) { for (const q of list) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += .34 * dt; q.a += q.va * dt; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = q.c; path(g, q.p, 0, 0); g.fill(); g.restore(); } return list.filter(q => q.y < floor + 60); }
function drawHouse(t, dt) {
  const g = hc, { x, y, w, h, c, r } = box(), bar = Math.max(6, w * .02), roof = h * .27; g.clearRect(0, 0, hw, hh); if (!w) return;
  const ins = g.createLinearGradient(0, y, 0, y + h); ins.addColorStop(0, '#23292a'); ins.addColorStop(1, '#0d0e0d'); g.fillStyle = ins; g.fillRect(x, y, w, h);
  g.fillStyle = '#383b42cc'; path(g, [[0, 0], [w / 2, -roof], [w, 0]], x, y); g.fill(); g.fillStyle = '#9ca9c833'; path(g, [[w * .12, -4], [w * .47, -roof * .88], [w * .36, -4]], x, y); g.fill();
  // 公主從隨機一格探頭
  puss.t += dt / 60; if (puss.i < 0) { puss.wait -= dt * 16.7; if (puss.wait < 0 && panes.some(p => !p.out)) { puss.i = Math.floor(rnd(0, panes.length)); puss.t = 0; puss.angry = 0; } } else if (puss.t > 2.1) { puss.i = -1; puss.wait = rnd(700, 2200); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  panes.forEach((p, i) => {
    const X = x + (i % 3) * c, Y = y + Math.floor(i / 3) * r; g.save(); g.beginPath(); g.rect(X, Y, c, r); g.clip();
    if (p.out) { let fs = Math.min(r * .24, 30); g.font = `600 ${fs}px ${FONT}`; const tw = g.measureText(WORDS[i]).width; if (tw > c * .8) g.font = `600 ${fs * c * .8 / tw}px ${FONT}`; g.globalAlpha = Math.max(0, Math.min(1, (t - p.at) / 500)); g.fillStyle = '#ccaeb9'; g.fillText(WORDS[i], X + c / 2, Y + r / 2); g.globalAlpha = 1; }
    if (i === puss.i && catPic.naturalWidth) { const q = Math.max(0, Math.min(1, puss.t / .3, (2.1 - puss.t) / .3)), sw = catPic.naturalWidth * PLACES.head[0], sh = catPic.naturalHeight * PLACES.head[1], W = r * sw / sh, sk = puss.angry ? Math.sin(t / 28) * 5 : 0; g.drawImage(catPic, 0, 0, sw, sh, X + c / 2 - W / 2 + sk, Y + r - r * .97 * q, W, r); }
    if (!p.out) { const f = g.createLinearGradient(X, Y, X + c, Y + r); f.addColorStop(0, '#9ca9c88c'); f.addColorStop(.5, '#5456647a'); f.addColorStop(1, '#ccaeb970'); g.fillStyle = f; g.fillRect(X, Y, c, r); g.fillStyle = '#fdfbf92b'; path(g, [[c * .15, 0], [c * .38, 0], [c * .08, r], [-c * .15, r]], X, Y); g.fill(); path(g, [[c * .5, 0], [c * .57, 0], [c * .27, r], [c * .2, r]], X, Y); g.fill(); }
    else { g.fillStyle = '#9ca9c88c'; const E = p.edge; for (let k = 0; k < 4; k++) { const u = k / 4; for (const tri of [[[c * u, 0], [c * (u + .25), 0], [c * (u + .12), r * E[k]]], [[c * u, r], [c * (u + .25), r], [c * (u + .1), r * (1 - E[k + 4])]], [[0, r * u], [0, r * (u + .25)], [c * E[k + 8], r * (u + .12)]], [[c, r * u], [c, r * (u + .25)], [c * (1 - E[k + 12]), r * (u + .12)]]]) { path(g, tri, X, Y); g.fill(); } } }
    g.restore();
  });
  g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(x + k * c, y); g.lineTo(x + k * c, y + h); g.moveTo(x, y + k * r); g.lineTo(x + w, y + k * r); } g.moveTo(x - bar, y); g.lineTo(x + w / 2, y - roof); g.lineTo(x + w + bar, y); g.moveTo(x + w / 2, y - roof); g.lineTo(x + w / 2, y);
  g.strokeStyle = '#767887'; g.lineWidth = bar; g.stroke(); g.strokeStyle = '#c9cbd6'; g.lineWidth = bar * .22; g.stroke();
  for (const q of splats) { q.t += dt / 60; g.globalAlpha = Math.max(0, Math.min(1, 3.2 - q.t)); g.fillStyle = REDS[1]; path(g, q.p, x + q.x, y + q.y + q.t * 9); g.fill(); g.globalAlpha = 1; } splats = splats.filter(q => q.t < 3.2);
  flying = flying.filter(f => {
    f.t += dt * 16.7 / (f.back ? 420 : 460); f.r += .8 * dt; const k = Math.min(1, f.t);
    if (f.back) { drawTomato(g, f.x + (hw / 2 - f.x) * k, f.y + (hh / 2 - f.y) * k, 50 + k * k * hh * 1.1, f.r); if (k < 1) return true; screenSplat(C.likes.catHit); said.textContent = C.likes.catHit; return false; }
    drawTomato(g, f.x0 + (f.x - f.x0) * k, f.y0 + (f.y - f.y0) * k - Math.sin(k * 3.14) * hh * .16, Math.min(150, hw * .24) * (1 - .68 * k), f.r); return k < 1 || land(f);
  });
  bits = moveBits(bits, g, dt, hh);
  if (doneAt && t > doneAt) { g.fillStyle = '#fdfbf9'; g.font = `600 ${Math.min(26, hw * .05)}px ${FONT}`; g.fillText(C.likes.done, x + w / 2, y + h + bar + 26); }
}
$('#reglaze').onclick = () => { panes.forEach(p => p.out = false); doneAt = 0; said.textContent = ''; chime([784, 988, 1175]); };

/* 一直轉的番茄：連點 9 下會爆炸，然後回到草地 */
const tom = $('#tomato'); let hits = 0, turn = 0, boom = [], cool = 0;
function resetTomato() { hits = 0; tom.style.visibility = ''; }
tom.onclick = () => {
  if (busy) return; hits++; cool = 0; chime([200 + hits * 60]); hiss(300 + hits * 60, .1, .4); if (hits < 9) return;
  const r = tom.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2; tom.style.visibility = 'hidden'; note(55, .5, 0, 1.2); hiss(900, .9, 1.2);
  for (let k = 0; k < 90; k++) { const a = rnd(0, 6.283), v = rnd(4, 24), s = rnd(8, r.width * .16); boom.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, a, va: rnd(-.25, .25), p: [[-s, rnd(-.3, .3) * s], [rnd(-.2, .3) * s, -s], [s, rnd(-.2, .4) * s], [0, s * .8]], c: k % 9 === 0 ? '#e3b877' : k % 13 === 0 ? '#56704f' : REDS[k % 4] }); }
  setTimeout(() => screenSplat(''), 130); go('meadow', 1150);
};

/* ---------- 貓 ---------- */
const kitty = $('#kitty'); let rub = 0, wake, lastPurr = 0;
function pet(x, y) {
  kitty.classList.add('nap'); clearTimeout(wake); wake = setTimeout(() => { kitty.classList.remove('nap'); rub = 0; }, 1500);
  if (performance.now() - lastPurr < 420) return; lastPurr = performance.now();
  const p = make('i', 'purr', document.body, ['呼嚕', '呼嚕嚕', '♡'][Math.floor(rnd(0, 3))]); p.style.left = x + 'px'; p.style.top = y - 30 + 'px'; p.style.setProperty('--fx', rnd(-60, 60) + 'px'); setTimeout(() => p.remove(), 1800);
  if (ac && ac.state === 'running') { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'triangle'; o.frequency.value = 74; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.14, t + .15); g.gain.linearRampToValueAtTime(0, t + .5); l.frequency.value = 24; lg.gain.value = .1; l.connect(lg).connect(g.gain); o.connect(g).connect(ac.destination); o.start(t); l.start(t); o.stop(t + .52); l.stop(t + .52); }
}
kitty.addEventListener('pointerdown', e => { audio(); pet(e.clientX, e.clientY); });
kitty.addEventListener('pointermove', e => { rub += Math.hypot(e.movementX, e.movementY); if (rub > 160) pet(e.clientX, e.clientY); });
kitty.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const r = kitty.getBoundingClientRect(); pet(r.left + r.width * .35, r.top + 60); } });
C.cat.photos.forEach((p, i) => {
  const f = document.createElement('div'); f.className = 'chrome photo'; const g = make('figure', '', f), pic = make('div', 'pic', g);
  if (p.photo) { const im = make('img', '', pic); im.src = p.photo; im.alt = p.caption; }
  make('figcaption', '', g, p.caption); sticker(f, $('#cat .play'), [66, 71, -7][i] ?? rnd(0, 60), [0, 40, 17][i] ?? rnd(0, 30), ['34%', '29%', '27%'][i] ?? '28%', [4, -5, -6][i] ?? rnd(-8, 8));
});

/* ---------- 討厭的事：盯著你看的眼睛＋紙條 ---------- */
const eyes = [[35, 9, 31], [3, 0, 15], [82, 2, 16], [12, 43, 18], [78, 47, 20]].map(([x, y, w]) => {
  const b = make('button', 'eye', $('#eyes')); b.setAttribute('aria-label', '戳一下眼睛'); b.style.cssText = `--x:${x}%;--y:${y}%;--w:${w}%`;
  b.innerHTML = '<img src="images/glass.webp" alt=""><span class="ball"><img src="images/iris.webp" alt=""></span><svg class="lash" viewBox="0 0 100 50" preserveAspectRatio="none"><path d="M0 26L12 15L28 5.5L50 1.5L72 5.5L88 15L100 26L86 37L68 45.5L50 48.5L32 45.5L14 37ZM12 15L4 4M28 5.5L23 -8M50 1.5V-13M72 5.5L77 -8M88 15L96 4"/></svg>';
  b.ball = $('.ball', b); b.blink = (ms = 150) => { b.classList.add('shut'); setTimeout(() => b.classList.remove('shut'), ms); };
  b.onclick = () => { b.blink(1400); chime([330]); }; return b;
});
setInterval(() => { if (now === 'dislikes' && !calm) eyes[Math.floor(rnd(0, eyes.length))].blink(); }, 1300);
const STRIP = [[30, 60, -4], [56, 73, 3], [8, 36, 5], [70, 40, -6], [33, 82, 2]];
const strips = C.dislikes.papers.map((t, i) => {
  const [x, y, r] = STRIP[i] || [rnd(0, 75), rnd(40, 85), rnd(-6, 6)], b = make('button', 'paper strip', $('#strips'), t); b.style.cssText = `--x:${x}%;--y:${y}%;--r:${r}deg`;
  b.onclick = () => { const q = b.getBoundingClientRect(); b.classList.add('sunk'); b.tabIndex = -1; for (let k = 0; k < 3; k++) setTimeout(() => wave(q.left + q.width / 2, Math.min(innerHeight - 30, q.top + innerHeight * .3)), 900 + k * 230); chime([392, 330, 262]); };
  return b;
});
$('#fish').onclick = () => strips.forEach((b, i) => setTimeout(() => { b.classList.remove('sunk'); b.tabIndex = 0; }, i * 90));

/* ---------- 空氣：雪與花瓣，還有每一幀的小動作 ---------- */
const air = $('#air'), ax = air.getContext('2d'); let flakes = [], W, H, mx = innerWidth / 2, my = innerHeight / 2, px = 0, py = 0;
const flake = new Image(); flake.src = 'images/petal.webp';
function size() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; for (const [c, x] of [[air, ax], [pond, pc]]) { c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); } hw = house.clientWidth; hh = house.clientHeight; house.width = hw * d; house.height = hh * d; hc.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', size); size();
function seedAir() {
  const snow = ['hall', 'dislikes', 'cat'].includes(now), n = calm ? 0 : { hall: 34, dislikes: 70, cat: 34, meadow: 26, likes: 12, about: 12, music: 6 }[now] * (narrow.matches ? .45 : 1);
  flakes = Array.from({ length: n }, () => ({ snow, x: rnd(0, W), y: rnd(-20, H), z: rnd(.3, 1), a: rnd(0, 6.3), v: rnd(.4, 1) }));
}
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
let last = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(50, t - last) / 16.7; last = t;
  ax.clearRect(0, 0, W, H);
  for (const b of flakes) {
    b.y += b.v * b.z * (b.snow ? .8 : 1) * dt; b.x += (Math.sin(t / 1600 + b.a) * .5 + .25) * b.z * dt; b.a += .012 * b.v * dt;
    if (b.y > H + 20) { b.y = -20; b.x = rnd(-40, W); } if (b.x > W + 30) b.x = -20;
    if (b.snow) { const r = 1 + b.z * 4.2; const g = ax.createRadialGradient(b.x, b.y, 0, b.x, b.y, r); g.addColorStop(0, `rgba(255,255,255,${.35 + b.z * .5})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ax.fillStyle = g; ax.fillRect(b.x - r, b.y - r, 2 * r, 2 * r); }
    else if (flake.complete && flake.naturalWidth) { const s = 9 + b.z * 17; ax.save(); ax.globalAlpha = .45 + b.z * .45; ax.translate(b.x, b.y); ax.rotate(b.a * 1.7); ax.scale(1, .35 + .65 * Math.abs(Math.cos(b.a * 1.3))); ax.drawImage(flake, -s / 2, -s / 2, s, s * 1.1); ax.restore(); }
  }
  if (!calm) { px += ((mx / W - .5) - px) * .05 * dt; py += ((my / H - .5) - py) * .05 * dt; }
  if (now === 'hall' || now === 'meadow') $(`#${now}Stage .bg`).style.transform = `translate(${-px * 1.6}%,${-py * 1.4}%)`;
  if (boom.length) boom = moveBits(boom, ax, dt, H);
  if (now === 'music') {
    if (Math.abs(want - pos) > .0005 || rackH !== rack.clientHeight) { pos += (want - pos) * (calm ? 1 : Math.min(1, .16 * dt)); if (Math.abs(want - pos) < .001) pos = want; rackDraw(); }
    pc.clearRect(0, 0, W, H); drops = drops.filter(d => (d.t += .0085 * dt) < 1);
    for (const d of drops) for (let k = 0; k < 4; k++) { const q = d.t * 1.25 - k * .11; if (q <= 0) continue; const r = q * 260 * d.s; pc.strokeStyle = `rgba(200,212,240,${Math.max(0, (1 - d.t) * 1.1 * (1 - k * .18))})`; pc.lineWidth = 3.4 * (1 - d.t) + .5; pc.beginPath(); pc.ellipse(d.x, d.y, r, r * .42, 0, 0, 7); pc.stroke(); }
  }
  if (now === 'likes') {
    if (hw !== house.clientWidth || hh !== house.clientHeight) size();
    drawHouse(t, dt); cool += dt; if (cool > 150 && hits) { hits--; cool = 0; }
    turn = (turn + (calm ? 0 : (.32 + hits * .16) * dt)) % 30; const f = Math.floor(turn); tom.style.backgroundPosition = `${f % 6 * 20}% ${Math.floor(f / 6) * 25}%`;
    tom.style.setProperty('--sw', 1 + hits * .045); tom.style.setProperty('--sh', hits > 2 ? Math.sin(t / 22) * hits * .7 + 'deg' : '0deg');
  }
  if (now === 'dislikes') for (const e of eyes) { const r = e.ball.getBoundingClientRect(), dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / 260); e.ball.style.setProperty('--ix', dx / l * m * r.width * .19 + 'px'); e.ball.style.setProperty('--iy', dy / l * m * r.height * .13 + 'px'); }
}
/* 網址後面加 #cat 之類的，可以直接打開那一頁 */
const start = location.hash.slice(1); if (start && $('#' + CSS.escape(start) + '.view')) { if (pageIds.includes(start)) fill(start); show(start); } else show('hall');
requestAnimationFrame(frame);
}
