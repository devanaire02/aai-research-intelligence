/* The landscape: a money life from left to right, and a hill for each tool that rises where it matters */
(() => {
const { T, still } = HUB, m = document.querySelector('#life-view'), $ = s => m.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), axis = $('#axis'), bead = $('#bead');
const STAGE = ['Building savings', 'Owning a business<br>or a stock', 'Nearing<br>retirement', 'Living on savings', 'Passing it on'], S = STAGE.length;
/* back to front: the life, earliest first, then the markets as the ground everything stands on */
const life = T.filter(t => t.group !== 'market').sort((a, b) => a.from - b.from || a.to - b.to), ground = T.filter(t => t.group === 'market'), rows = [...life, ...ground], n = life.length;
$('nav').innerHTML = rows.map(t => `<a class="t" href="${t.url}"><strong>${t.name.replace(/&/g, '&amp;')}</strong><span>${t.ask}</span></a>`).join('');
STAGE.forEach((s, i) => axis.insertAdjacentHTML('beforeend', `<button data-s="${i}" aria-pressed="false">${s}</button>`));
const el = [...$('nav').children], btn = [...axis.querySelectorAll('button')];
let at = -1, pos = 0, W, H, rem, L, CW, raf = 0, last = 0, drag = false, born = still ? 1 : 0, seen = false; const grow = rows.map(() => 0), dim = rows.map(() => 0); let glow = 0;
const mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, X = v => L + v * CW;
/* ivory, through gold and bronze, to onyx */
const RAMP = [[243, 234, 214], [231, 214, 176], [214, 187, 130], [190, 151, 78], [140, 106, 46], [92, 71, 36]], GREY = [[240, 237, 230], [226, 222, 213], [208, 203, 193], [186, 181, 170], [122, 118, 110], [84, 81, 75]];
const tone = (set, t) => { const p = Math.min(.9999, t) * (set.length - 1), i = Math.floor(p); return set[i].map((v, k) => mix(v, set[i + 1][k], p - i)); };
const fill = i => i >= n ? [[44, 41, 36], [34, 32, 29], [26, 25, 23], [17, 17, 16]][Math.min(3, Math.floor((i - n) / Math.max(1, ground.length - 1) * 3))] : tone(RAMP, i / (n - 1)).map((v, k) => mix(v, tone(GREY, i / (n - 1))[k], dim[i]));
const lum = c => (c[0] * .3 + c[1] * .59 + c[2] * .11);
/* how high tool i's hill stands at life-point v: it rises where the tool starts to matter and falls where it stops */
const hill = (i, v) => { const t = rows[i]; if (i >= n) return .5 + .28 * Math.sin(v * 1.7 + i * 2.1) + .16 * Math.sin(v * 3.9 + i); const up = t.from <= 0 ? 1 : step(t.from - .55, t.from + .3, v), down = t.to >= S ? 1 : 1 - step(t.to - .35, t.to + .55, v); return up * down * (.9 + .1 * Math.sin(v * 2.3 + i * 1.7)); };
const near = v => Math.exp(-((v - pos - .5) ** 2) / .5);
let base = [], unit = 0; const crest = (i, v) => base[i] - unit * (i >= n ? .34 * hill(i, v) : hill(i, v) * (.98 - .45 * dim[i]) + near(v) * grow[i] * hill(i, v) * (.12 + 1.5 * (1 - i / n))) * mix(0, 1, step(i / rows.length * .5, i / rows.length * .5 + .5, born));
function size() { const r = m.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); rem = parseFloat(getComputedStyle(document.documentElement).fontSize); L = 3 * rem; CW = (W - 2 * L) / S;
  btn.forEach((b, i) => { b.style.left = X(i) + 'px'; b.style.width = CW - .8 * rem + 'px'; }); rows.forEach((t, i) => (t.w = el[i].firstChild.offsetWidth, t.q = el[i].lastChild.offsetWidth));
  life.forEach((t, i) => { const b = life[i - 1]; t.over = b && !b.over && t.from - b.from < .1 ? b.w * Math.max(1, 13.5 / (2 * rem)) + 1.2 * rem : 0; }); ask(); }   // two that start together: in a small window the second name steps aside
function draw() {
  g.clearRect(0, 0, W, H); const top = 10.2 * rem, floor = H - 5.4 * rem, gs = Math.min(3.9 * rem, (floor - top) * .068 * Math.min(1, 4 / ground.length) + 0), strip = gs * ground.length + .6 * rem, weight = life.map((_, i) => 1 + grow[i] * .95 - dim[i] * .18), room = floor - strip - top; unit = room / n; m.classList.toggle('tight', unit < 2.8 * rem); const u = room / (weight.reduce((a, b) => a + b));
  // once this stage has settled: how tall a raised hill is, and its name. Where hills sit close, a question goes beside its name if it fits there
  const on = life.filter(inside).length, tall = room / (on * 1.95 + (n - on) * .82) * 1.95, close = unit >= 2.8 * rem && tall < 3.6 * rem, big = Math.max(13.5 / (2 * rem), Math.min(1.5, tall * .5 / (2.2 * rem)));
  let y = top; base = rows.map((t, i) => { if (i < n) { y += u * weight[i]; return y + unit * .3; } return floor - strip + (i - n) * gs + gs * .55; });
  const N = Math.ceil(W / 7), boxes = [];   // where the names are, so a hill's edge breaks around them like a contour on a map
  rows.forEach((t, i) => {
    const c = fill(i), pts = []; for (let k = 0; k <= N; k++) { const x = k / N * W; pts.push([x, crest(i, (x - L) / CW)]); }
    const path = off => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y + off)); }, hi = Math.min(...pts.map(p => p[1]));
    path(0); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); const s = g.createLinearGradient(0, hi, 0, hi + unit * 2.6); s.addColorStop(0, `rgb(${c.map(v => Math.min(255, v + 9)).join()})`); s.addColorStop(1, `rgb(${c.map(v => v * .9).join()})`);
    g.save(); g.shadowColor = 'rgba(50,36,8,.2)'; g.shadowBlur = 1.3 * rem; g.shadowOffsetY = -.15 * rem; g.fillStyle = s; g.fill(); g.restore();
    const dark = lum(c) < 125, line = dark ? '220,188,124' : '128,89,26';
    g.save(); if (boxes.length) { g.beginPath(); g.rect(0, 0, W, H); boxes.forEach(q => g.rect(...q)); g.clip('evenodd'); }
    // engraved lines that follow the hill
    for (let l = 1; l < 9; l++) { path(l * unit * .085); g.lineWidth = .7; g.strokeStyle = `rgba(${line},${(dark ? .2 : .2) * (1 - l / 9) * (1 - .6 * dim[i])})`; g.stroke(); }
    path(0); g.lineWidth = 1; g.strokeStyle = `rgba(${line},${.62 - .3 * dim[i]})`; g.stroke();
    if (glow > .01) { const a = i < n ? grow[i] : .7 * glow; if (a > .01) { const q = g.createLinearGradient(X(pos - .55), 0, X(pos + 1.55), 0), b = dark ? '255,226,160' : '110,72,10'; q.addColorStop(0, `rgba(${b},0)`); q.addColorStop(.3, `rgba(${b},${a})`); q.addColorStop(.7, `rgba(${b},${a})`); q.addColorStop(1, `rgba(${b},0)`); path(0); g.lineWidth = 2.6; g.strokeStyle = q; g.stroke(); } }
    g.restore();
    // the name rides on its hill
    const e = el[i], gk = i >= n ? (i - n) / ground.length : 0; let v = i >= n ? .08 + gk * 4.75 : t.from <= 0 ? .02 : t.from + .3, x = X(v); let k = i >= n ? Math.min(.86, gs * .62 / (2.2 * rem)) * 1 : Math.min(mix(mix(1.06, 1.5, grow[i]), .8, dim[i]), u * weight[i] * mix(.74, .5, grow[i]) / (2.2 * rem)); k = Math.max(k, 13.5 / (2 * rem)); if (t.over && m.classList.contains('tight')) x += t.over; x = Math.min(x, W - 2 * rem - t.w * k); v = (x - L) / CW;
    let yy = -1e9; for (let z = 0; z <= 4; z++) yy = Math.max(yy, crest(i, (x + t.w * k * z / 4 - L) / CW)); yy += i >= n ? gs * .16 : u * weight[i] * .1 + 3; e.style.transform = `translate(${x.toFixed(1)}px,${yy.toFixed(1)}px)`; e.firstChild.style.transform = `scale(${k.toFixed(4)})`; e.style.width = t.w * k + 'px'; e.style.height = 2.2 * rem * k + 'px'; const under = x + t.w * Math.max(k, 1.5) + t.q + 2.6 * rem > W && !(i < n && close && x + t.w * big + t.q + 2.6 * rem < W); e.lastChild.style.left = under ? 0 : t.w * k + 1.1 * rem + 'px'; e.lastChild.style.top = (under ? 2.15 * rem * k : 1.62 * rem * k - 1.02 * rem) + 'px'; e.classList.toggle('dark', dark);
    boxes.push([x - .3 * rem, yy, t.w * k + .6 * rem, 2.1 * rem * k]); if (inside(t) && !m.classList.contains('tight')) boxes.push(under ? [x - .3 * rem, yy + 2.1 * rem * k, t.q + .6 * rem, 1.5 * rem] : [x + t.w * k + .3 * rem, yy + 1.62 * rem * k - 1.02 * rem, t.q + 1.1 * rem, 1.45 * rem]); });
  // the ground the stages stand on
  g.fillStyle = '#0d0d0d'; g.fillRect(0, floor, W, H - floor); g.fillStyle = 'rgba(220,188,124,.55)'; g.fillRect(L, floor + .8 * rem - 1, W - 2 * L, 1.5); for (let i = 0; i <= S; i++) g.fillRect(X(i) - .5, floor + .4 * rem, 1, .8 * rem);
  g.fillStyle = `rgba(236,205,142,${glow})`; g.fillRect(X(pos), floor + .8 * rem - 2, CW, 4); bead.style.left = X(at < 0 && !drag ? 0 : pos + .5) + 'px';
}
function frame(now) { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = false; const go = (v, to, s) => { const q = still ? to : v + (to - v) * (1 - Math.exp(-dt * s)); if (Math.abs(q - to) < .001) return to; busy = true; return q; };
  if (seen && born < 1) { born = Math.min(1, born + dt / 1.6); busy = true; } if (!drag && at >= 0) pos = go(pos, at, 5); glow = go(glow, at < 0 ? 0 : 1, 5); life.forEach((t, i) => { const on = inside(t); grow[i] = go(grow[i], on ? 1 : 0, 5); dim[i] = go(dim[i], at >= 0 && !on ? 1 : 0, 5); }); draw(); if (busy) ask(); }
const ask = () => { if (!raf) raf = requestAnimationFrame(frame); }, inside = t => at >= 0 && t.from < at + .95 && t.to > at + .05;
function pick(i) { i = Math.max(-1, Math.min(S - 1, i)); if (i === at) return; if (at < 0 && !drag) pos = i; at = i; m.classList.toggle('stage', at >= 0); btn.forEach((b, k) => b.setAttribute('aria-pressed', k === at)); bead.setAttribute('aria-valuenow', at + 1); bead.setAttribute('aria-valuetext', at < 0 ? 'The whole life' : STAGE[at].replace('<br>', ' ')); life.forEach((t, k) => el[k].classList.toggle('on', inside(t))); last = performance.now(); ask(); }
axis.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.s); });
bead.addEventListener('pointerdown', e => { drag = true; bead.setPointerCapture(e.pointerId); e.preventDefault(); });
bead.addEventListener('pointermove', e => { if (!drag) return; const v = Math.max(0, Math.min(S - 1, (e.clientX - m.getBoundingClientRect().left - L) / CW - .5)); pos = v; pick(Math.round(v)); ask(); });
const drop = () => { if (drag) { drag = false; last = performance.now(); ask(); } }; bead.addEventListener('pointerup', drop); bead.addEventListener('pointercancel', drop);
$('#all').addEventListener('click', () => pick(-1)); const home = () => pick(-1);
const key = e => { const k = e.key; if (['ArrowRight', 'PageDown'].includes(k)) { e.preventDefault(); pick(at + 1); } else if (['ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); pick(at - 1); } else if (k === 'Escape') pick(-1);
  else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); const list = el.filter((_, i) => at < 0 || i >= n || inside(rows[i])), now = list.indexOf(document.activeElement), q = now < 0 ? (k === 'ArrowDown' ? 0 : list.length - 1) : (now + (k === 'ArrowDown' ? 1 : -1) + list.length) % list.length; list[q].focus({ preventScroll: true }); } };
addEventListener('resize', size); Promise.all(['300 40px Newsreader', '500 16px Archivo'].map(f => document.fonts.load(f))).then(size, size); size();
// the land rises the first time this view opens
HUB.life = { view: m, key, home, show: () => { seen = true; last = performance.now(); ask(); }, tip: 'Pick a stage, drag the gold bead or press ← →. Click a name to open it.', get at() { return at; } };
})();
