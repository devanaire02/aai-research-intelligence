/* The seal: one petal for each tool, and gold lines to the tools it works with */
(() => {
const { T, GROUPS, LINKS, related, still } = HUB, view = document.querySelector('#seal-view'), N = T.length, TAU = Math.PI * 2, $ = s => view.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), mid = $('#mid'), names = $('nav');
const at = i => (i + .5) / N * TAU - Math.PI / 2, idx = id => T.findIndex(t => t.id === id);   // the middle of each petal
let W, H, R, cx, cy, rem, sel = -1, raf = 0, born = still ? 1 : 0, last = 0;
const lift = T.map(() => 0), tie = LINKS.map(() => 0); let turn = 0, want = 0;                  // how far each petal has opened, each line has drawn, the ring has turned
names.innerHTML = T.map((t, i) => `<a class="name" href="${t.url}" data-i="${i}"><span>${t.name.replace(/&/g, '&amp;')}</span><i></i></a>`).join('');
const els = [...names.children];

function size() {
  const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = b.width; H = b.height; rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); cx = W / 2; cy = H / 2; R = Math.min(H / 2 - 1.1 * rem, (W / 2 - 16.6 * rem) / 1.02);
  mid.style.cssText = `left:${cx}px;top:${cy}px;width:${R * .98}px;height:${R * 1.02}px;--r:${R}px`;
  mid.classList.toggle('tight', R < 19.5 * rem); place(); ask();
}
/* names run down each side, clear of the rim and of each other, with a fine line back to the petal.
   Where a side has no room for a note of two lines, the note may run on toward the edge of the window instead */
let pins = [];
function place() {
  pins = []; for (const left of [true, false]) {
    const side = els.map((e, i) => ({ e, a: at(i), i })).filter(o => (Math.cos(o.a) < 0) === left).sort((p, q) => Math.sin(p.a) - Math.sin(q.a)), pad = .5 * rem, gap = Math.max(.3 * rem, Math.min(1.2 * rem, H * .02));
    side.forEach(o => { o.h = o.e.firstChild.offsetHeight || 1.8 * rem; o.y = cy + Math.sin(o.a) * R * .985 - o.h / 2; });
    const spare = (H - 2 * pad - side.reduce((s, o) => s + o.h + gap, 0)) / side.length, note = Math.max(1.35 * rem, Math.min(2.6 * rem, spare)); side.forEach(o => { o.h += note; o.y -= note / 2; });
    side.forEach((o, k) => { o.y = Math.max(o.y, k ? side[k - 1].y + side[k - 1].h + gap : pad); });
    for (let k = side.length - 1; k >= 0; k--) side[k].y = Math.min(side[k].y, k < side.length - 1 ? side[k + 1].y - side[k].h - gap : H - pad - side[k].h);
    side.forEach(o => { const near = o.y > cy ? o.y - cy : o.y + o.h < cy ? cy - o.y - o.h : 0, dx = Math.sqrt(Math.max(0, R * R - near * near)), off = Math.max(dx + 1.5 * rem, Math.abs(Math.cos(o.a)) * R + 1.1 * rem), x = cx + (left ? -off : off);
      o.e.classList.toggle('l', left); o.e.classList.toggle('wide', note < 2.6 * rem); o.e.style.setProperty('--w', Math.max(14.5 * rem, (left ? x : W - x) - .8 * rem) + 'px'); o.e.style.top = o.y + 'px'; o.e.style.left = left ? '' : x + 'px'; o.e.style.right = left ? W - x + 'px' : '';
      pins[o.i] = [cx + Math.cos(o.a) * R * 1.005, cy + Math.sin(o.a) * R * 1.005, x + (left ? 1 : -1) * .35 * rem, o.y + .95 * rem]; });
  }
}
const mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3;
const GOLD = [185, 143, 66], BRIGHT = [246, 219, 158], rgba = (k, a) => `rgba(${GOLD.map((v, i) => Math.round(mix(v, BRIGHT[i], k))).join()},${a})`;

function draw() {
  g.clearRect(0, 0, W, H); const b = ease(born), any = sel >= 0;
  // the onyx medallion
  const s = g.createRadialGradient(cx - R * .3, cy - R * .4, R * .1, cx, cy, R); s.addColorStop(0, '#33312e'); s.addColorStop(.55, '#1b1a19'); s.addColorStop(1, '#0d0d0d');
  g.save(); g.shadowColor = 'rgba(60,44,12,.34)'; g.shadowBlur = R * .07; g.shadowOffsetY = R * .022; g.fillStyle = s; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.restore();
  g.lineWidth = 1; for (const q of [.992, .982, .925]) { g.strokeStyle = rgba(.2, .75); g.beginPath(); g.arc(cx, cy, R * q, -Math.PI / 2, -Math.PI / 2 + TAU * b); g.stroke(); }
  legend(b);
  pins.forEach(([x, y, u, v], i) => { const k = lift[i]; g.strokeStyle = `rgba(150,112,45,${mix(any && !tied(i) ? .3 : .6, 1, k) * b})`; g.lineWidth = mix(1, 1.6, k); g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); });
  // the petals: one per tool, nested the way the seal is. The one you point to opens and brightens
  const J = 24, P = 30;
  for (let i = 0; i < N; i++) { const k = lift[i], c = at(i), rel = any && !k ? tied(i) : 0; for (let j = 0; j <= J; j++) { const t = j / J, amp = R * (.012 + .062 * t), base = R * (.735 + .105 * t); if (t > b * 1.2) break;
      g.beginPath(); for (let p = 0; p <= P; p++) { const u = p / P - .5, w = Math.cos(u * TAU), a = c + u * TAU / N * 1.0, r = base + amp * w * (1 + k * .16) + k * R * .012 * (w + 1) * t; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; p ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.lineWidth = mix(.8, 1.35, k); g.strokeStyle = rgba(k * (.35 + .65 * t), mix(any ? .34 + rel * .3 : .62, 1, k) * (.55 + .45 * t)); g.stroke(); } }
  // the seal's second set of petals, between the first, held faint
  g.lineWidth = .7; for (let j = 0; j < 5; j++) { g.strokeStyle = rgba(0, .22 * b); g.beginPath(); for (let k = 0; k <= 480; k++) { const a = k / 480 * TAU, r = R * (.76 + j * .018) + R * .045 * Math.cos(N * (a + Math.PI / 2)); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.stroke(); }
  // two engraved rings that turn against each other, like the wheels of a lock, until the mark meets the petal
  for (const [r0, n, am, dir, al] of [[.703, 96, .0085, 1, .8], [.703, 72, .0085, -1, .55]]) for (let j = 0; j < 3; j++) { g.strokeStyle = rgba(.25, al * b); g.lineWidth = .8; g.beginPath(); for (let k = 0; k <= 1440; k++) { const a = k / 1440 * TAU, r = R * (r0 + am * Math.cos(n * (a - turn * dir) + j * 2.09)); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.stroke(); }
  g.strokeStyle = rgba(.3, .8 * b); for (const q of [.718, .688]) { g.beginPath(); g.arc(cx, cy, R * q, 0, TAU); g.stroke(); }
  if (any) { g.save(); g.translate(cx, cy); g.rotate(turn); g.fillStyle = '#f3d79a'; g.beginPath(); g.moveTo(R * .733, 0); g.lineTo(R * .69, -R * .02); g.lineTo(R * .69, R * .02); g.fill(); g.restore(); }
  // what ties one tool to another: a run of fine lines inside the ring
  LINKS.forEach(([x, y], q) => { const v = tie[q], i = idx(x), j = idx(y), from = i === sel ? i : j === sel ? j : i, to = from === i ? j : i; const lit = i === sel || j === sel, base = any ? 0 : .3 * b, al = lit ? v : Math.max(base, 0); if (al < .01) return;
    let a0 = at(from), da = at(to) - a0; da = ((da + Math.PI * 3) % TAU) - Math.PI; const deep = .025 + .085 * Math.min(1, Math.abs(da) / Math.PI * 1.35), end = lit ? v : 1;
    for (let l = -2; l <= 2; l++) { g.beginPath(); for (let p = 0; p <= 60 * end; p++) { const t = p / 60, a = a0 + da * t + l * .006 * Math.sign(da) * (1 - 2 * t), r = R * (.685 - (deep + l * .0052) * Math.sin(Math.PI * t) ** .7); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.lineWidth = lit ? 1.25 : .8; g.strokeStyle = rgba(lit ? .8 : .1, lit ? .95 : al); g.stroke(); } });
}
const tied = i => related(T[sel].id).some(([id]) => id === T[i].id) ? 1 : 0;
/* the group names, set around the rim like the lettering on a coin */
function legend(b) {
  g.font = `500 ${R * .0305}px Archivo`; g.fillStyle = rgba(.55, b); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [id, label] of GROUPS) { const mine = T.map((t, i) => t.group === id ? i : -1).filter(i => i >= 0), a0 = at(mine[0]) - TAU / N / 2, a1 = at(mine.at(-1)) + TAU / N / 2, m = (a0 + a1) / 2, flip = Math.sin(m) > .25, rr = R * .9535, txt = label.toUpperCase(), sp = R * .0072, ws = [...txt].map(c => g.measureText(c).width + sp), total = ws.reduce((x, y) => x + y) / rr;
    g.strokeStyle = rgba(.2, .8 * b); g.lineWidth = 1; g.beginPath(); g.moveTo(cx + Math.cos(a0) * R * .925, cy + Math.sin(a0) * R * .925); g.lineTo(cx + Math.cos(a0) * R * .982, cy + Math.sin(a0) * R * .982); g.stroke();
    let a = m + (flip ? 1 : -1) * total / 2; [...txt].forEach((c, k) => { const w = ws[k] / rr, q = a + (flip ? -1 : 1) * w / 2; g.save(); g.translate(cx + Math.cos(q) * rr, cy + Math.sin(q) * rr); g.rotate(q + (flip ? -Math.PI / 2 : Math.PI / 2)); g.fillText(c, 0, 0); g.restore(); a += (flip ? -1 : 1) * w; }); }
}
/* it only draws while something is moving */
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = false; const go = (v, to, s) => { const n = still ? to : v + (to - v) * (1 - Math.exp(-dt * s)); if (Math.abs(n - to) < .002) return to; busy = true; return n; };
  if (born < 1) { born = Math.min(1, born + dt / 1.5); busy = true; } lift.forEach((v, i) => lift[i] = go(v, i === sel ? 1 : 0, 9)); turn = go(turn, want, 6);
  LINKS.forEach(([a, b], q) => { const lit = sel >= 0 && (T[sel].id === a || T[sel].id === b); tie[q] = lit ? go(tie[q], 1, 5) : 0; }); draw(); if (busy) ask();
}
const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
let swap;
function pick(i) {
  if (i === sel) return; sel = i; view.classList.toggle('any', i >= 0); const r = i < 0 ? [] : related(T[i].id);
  els.forEach((e, k) => { const hit = r.find(([id]) => id === T[k].id); e.classList.toggle('on', k === i); e.classList.toggle('rel', !!hit); if (hit) e.lastChild.textContent = hit[1]; });
  if (i >= 0) { let d = at(i) - want; d = ((d + Math.PI * 3) % TAU + TAU) % TAU - Math.PI; want += d; }
  LINKS.forEach((_, q) => tie[q] = 0); mid.classList.add('swap'); clearTimeout(swap); swap = setTimeout(text, still ? 0 : 150); last = performance.now(); ask();
}
function text() { const t = T[sel]; mid.innerHTML = t ? `<p class="kicker">${t.name.replace(/&/g, '&amp;')}</p><h1>${t.ask}</h1><p class="say">${t.say}</p><a class="solid" href="${t.url}" tabindex="-1">Open</a>` : `<p class="kicker">Every tool, one place</p><h1>What’s on your mind?</h1><p class="say">Each petal is a tool. The lines show which ones work together.</p>`; mid.classList.remove('swap'); }
const over = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left - cx, y = e.clientY - b.top - cy, r = Math.hypot(x, y); return r > R * .7 && r < R ? Math.floor((((Math.atan2(y, x) + Math.PI / 2) % TAU + TAU) % TAU) / TAU * N) : -1; };
view.addEventListener('pointermove', e => { const n = e.target.closest('.name'), i = n ? +n.dataset.i : e.target === cv ? over(e) : -1; cv.style.cursor = i >= 0 ? 'pointer' : ''; if (i >= 0) pick(i); });
cv.addEventListener('click', e => { const i = over(e); if (i >= 0) location.href = T[i].url; });
names.addEventListener('focusin', e => pick(+e.target.closest('.name').dataset.i));
const key = e => { const k = e.key, d = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k) ? -1 : 0;
  if (d) { e.preventDefault(); els[sel < 0 ? (d > 0 ? 0 : N - 1) : (sel + d + N) % N].focus({ preventScroll: true }); } else if (k === 'Escape') home(); else if (k === 'Enter' && sel >= 0 && document.activeElement === document.body) location.href = T[sel].url; };
const home = () => { document.activeElement.blur(); pick(-1); };
addEventListener('resize', size); text(); size(); document.fonts.ready.then(() => { size(); }); Promise.all(['300 40px Newsreader', '500 16px Archivo'].map(f => document.fonts.load(f))).then(size);
HUB.seal = { view, key, home, show: () => { last = performance.now(); ask(); }, tip: 'Point to a petal or press ← →. Click or press Enter to open it.', get sel() { return sel; }, get R() { return R; } };
})();
