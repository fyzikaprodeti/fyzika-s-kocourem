/* Kreslicí pomůcky. Plátno má vždy logickou velikost 800 × 480. */
let c; // aktuální 2D kontext
const W = 800, H = 480, TAU = Math.PI * 2;
const INK = '#22223b', RED = '#e8384f', BLU = '#2f6fed', YEL = '#ffcf33', GRN = '#3fa34d',
  ORA = '#f58a1f', GRY = '#9aa0ad', WAT = '#4bb3e6', WHI = '#ffffff', BRO = '#a5683a';
const { sin, cos, abs, min, max, PI, sqrt, floor, round } = Math;
const TEMATA = [];
// po: id dílu, za který se nový díl zařadí (jinak na konec)
const tema = o => { const k = o.po ? TEMATA.findIndex(x => x.id === o.po) : -1; k < 0 ? TEMATA.push(o) : TEMATA.splice(k + 1, 0, o); };
const krizek = (x, y, r = 30) => { L(x - r, y - r, x + r, y + r, RED, 11); L(x + r, y - r, x - r, y + r, RED, 11); };
const fajfka = (x, y, r = 30) => Z([[x - r, y], [x - r * .3, y + r * .7], [x + r, y - r * .8]], GRN, 12);
const lim = (x, a = 0, b = 1) => min(b, max(a, x));
const rnd = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
const mod = (a, b) => ((a % b) + b) % b;
const cis = (x, d = 0) => (abs(x) < 0.5 * 10 ** -d ? 0 : x).toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');

function R(x, y, w, h, f, r = 0) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, max(0, h), r); c.fill(); }
function C(x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); }
function E(x, y, a, b, f, rot = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU); c.fill(); }
function O(x, y, r, s, w = 4, a = 0, b = TAU) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(x, y, max(0, r), a, b); c.stroke(); }
function L(x1, y1, x2, y2, s = INK, w = 4, d) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.setLineDash(d || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); }
function G(p, f) { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); }
function Z(p, s = INK, w = 4) { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
function A(x1, y1, x2, y2, s = RED, w = 9) {
  const d = Math.hypot(x2 - x1, y2 - y1); if (d < 6) return;
  const u = (x2 - x1) / d, v = (y2 - y1) / d, h = min(26, d * .7);
  L(x1, y1, x2 - u * h, y2 - v * h, s, w);
  G([[x2, y2], [x2 - u * h - v * h * .6, y2 - v * h + u * h * .6], [x2 - u * h + v * h * .6, y2 - v * h - u * h * .6]], s);
}
function T(s, x, y, z = 28, f = INK, al = 'center') { c.font = `700 ${z}px "Baloo 2", "Trebuchet MS", sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, x, y); }
// štítek s hodnotou; vždy zůstane uvnitř plátna
function tag(s, x, y, f = WHI, k = INK, z = 28) {
  c.font = `700 ${z}px "Baloo 2", "Trebuchet MS", sans-serif`; const w = c.measureText(s).width + 28;
  x = lim(x, w / 2 + 8, W - w / 2 - 8); R(x - w / 2, y - z * .75, w, z * 1.5, f, z * .5); T(s, x, y + 2, z, k);
}
function at(x, y, r, s, fn) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); }
function bg(a, b = a) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function sun(x, y, r = 45, t = 0) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .2; L(x + cos(a) * r * 1.25, y + sin(a) * r * 1.25, x + cos(a) * r * 1.55, y + sin(a) * r * 1.55, YEL, 7); } C(x, y, r, YEL); C(x - r * .2, y - r * .2, r * .65, '#ffe07a'); }
function cloud(x, y, s = 1, f = WHI) { C(x - 38 * s, y, 26 * s, f); C(x, y - 14 * s, 36 * s, f); C(x + 40 * s, y, 28 * s, f); R(x - 40 * s, y, 82 * s, 27 * s, f, 13 * s); }
function louka(t = 0) { bg('#8fd6f5', '#dff4fb'); cloud(mod(t * 8 + 120, 960) - 80, 80, .9); cloud(mod(t * 5 + 560, 960) - 80, 130, .6); E(180, 430, 330, 110, '#a4d98a'); E(640, 440, 380, 130, '#8ccc74'); R(0, 400, W, 80, '#5fb35a'); }
function lab(a = '#ffe9b8') { bg(a); R(0, 392, W, 88, BRO); R(0, 392, W, 12, '#c48850'); }
function vesmir(t = 0) { bg('#12122b', '#242458'); for (let i = 0; i < 70; i++) { c.globalAlpha = .4 + .6 * abs(sin(t * .8 + i)); C(rnd(i) * W, rnd(i + 99) * H, 1 + rnd(i + 7) * 2, WHI); } c.globalAlpha = 1; }
function fire(x, y, s = 1, t = 0) { const k = 1 + .12 * sin(t * 13); for (const [r, h, f] of [[24, 74, RED], [17, 52, ORA], [9, 30, YEL]]) { c.fillStyle = f; c.beginPath(); c.moveTo(x - r * s, y); c.quadraticCurveTo(x - r * s, y - h * .5 * s, x + sin(t * 9) * 6 * s, y - h * s * k); c.quadraticCurveTo(x + r * s, y - h * .5 * s, x + r * s, y); c.quadraticCurveTo(x, y + 12 * s, x - r * s, y); c.fill(); } }
function bulb(x, y, on = 1, s = 1) { if (on > .02) { c.globalAlpha = .4 * lim(on); C(x, y, 62 * s, YEL); c.globalAlpha = 1; } C(x, y, 34 * s, '#e6e8ee'); c.globalAlpha = lim(on); C(x, y, 34 * s, YEL); c.globalAlpha = 1; Z([[x - 12 * s, y + 24 * s], [x - 8 * s, y], [x, y + 10 * s], [x + 8 * s, y], [x + 12 * s, y + 24 * s]], INK, 3 * s); R(x - 15 * s, y + 30 * s, 30 * s, 24 * s, GRY, 4 * s); }
function batt(x, y, s = 1) { R(x - 55 * s, y - 24 * s, 104 * s, 48 * s, INK, 8 * s); R(x + 8 * s, y - 24 * s, 41 * s, 48 * s, ORA, 8 * s); R(x + 49 * s, y - 10 * s, 10 * s, 20 * s, GRY); T('–', x - 32 * s, y, 32 * s, WHI); T('+', x + 28 * s, y + 1, 32 * s, INK); }
function naboj(x, y, k, r = 16) { C(x, y, r, k > 0 ? RED : k < 0 ? BLU : GRY); if (k) T(k > 0 ? '+' : '–', x, y + 1, r * 1.7, WHI); }
function magnet(x, y, w = 200, h = 56, flip) { R(x - w / 2, y - h / 2, w / 2, h, flip ? BLU : RED); R(x, y - h / 2, w / 2, h, flip ? RED : BLU); T(flip ? 'J' : 'S', x - w / 4, y + 2, 32, WHI); T(flip ? 'S' : 'J', x + w / 4, y + 2, 32, WHI); }
function teplomer(x, y, h, k, f = RED) { R(x - 15, y - h, 30, h + 10, WHI, 15); C(x, y + 14, 27, WHI); C(x, y + 14, 19, f); R(x - 7, y - h * lim(k) * .92, 14, h * lim(k) * .92 + 14, f, 5); for (let i = 1; i < 8; i++) L(x + 6, y - i * h / 8, x + 14, y - i * h / 8, INK, 2); }
function vlna(x1, x2, y, amp, len, ph, s = BLU, w = 5) { const p = []; for (let x = x1; x <= x2; x += min(4, len / 12)) p.push([x, y + amp * sin((x - x1) / len * TAU - ph)]); Z(p, s, w); }
// drát s běžícími elektrony; p = lomená čára (uzavřená), ph = posun
function obvod(p, ph, n = 14, on = 1) {
  Z([...p, p[0]], INK, 7); if (!on) return;
  const q = [...p, p[0]], d = []; let s = 0; for (let i = 1; i < q.length; i++) { d.push(Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); s += d[i - 1]; }
  for (let i = 0; i < n; i++) { let u = mod(i / n * s + ph, s), j = 0; while (j < d.length - 1 && u > d[j]) u -= d[j++]; const k = u / d[j]; naboj(q[j][0] + (q[j + 1][0] - q[j][0]) * k, q[j][1] + (q[j + 1][1] - q[j][1]) * k, -1, 9); }
}
function auto(x, y, s = 1, f = RED, ph = 0) { at(x, y, 0, s, () => { R(-75, -52, 150, 36, f, 12); G([[-45, -50], [-28, -84], [28, -84], [50, -50]], f); G([[-34, -52], [-22, -76], [-2, -76], [-2, -52]], '#cfeaf7'); G([[5, -52], [5, -76], [24, -76], [38, -52]], '#cfeaf7'); for (const k of [-42, 42]) { C(k, -15, 17, INK); C(k, -15, 8, GRY); L(k, -15, k + cos(ph) * 14, -15 + sin(ph) * 14, WHI, 3); } }); }
function zeme(x, y, r, t = 0) { C(x, y, r, '#3d8fe0'); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); for (let i = 0; i < 4; i++) { const k = mod(i * .9 + t * .25, 3.6) / 3.6 * 4 - 2; E(x + k * r, y - r * .25 + rnd(i) * r * .5, r * .42, r * .35, GRN, i); } E(x, y - r, r * .5, r * .16, WHI); E(x, y + r, r * .5, r * .16, WHI); c.restore(); }

/* Kocour Ampér: x,y = střed dole. o: m nálada ('' | 'o' úlek | 's' spí), k otevření pusy 0–1, r náklon, t čas */
function cat(x, y, s = 1, o = {}) {
  at(x, y, o.r || 0, s, () => {
    const f = o.f || ORA, d = '#cf6a0c', t = o.t || 0;
    c.strokeStyle = f; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(26, -12); c.quadraticCurveTo(66, -14 + sin(t * 3) * 6, 56 + sin(t * 3) * 8, -56); c.stroke();
    E(0, -28, 33, 31, f); E(0, -22, 18, 21, '#ffe3bd'); E(-15, -4, 13, 7, f); E(15, -4, 13, 7, f);
    G([[-35, -80], [-33, -122], [-8, -103]], f); G([[35, -80], [33, -122], [8, -103]], f); G([[-29, -92], [-28, -110], [-15, -101]], '#ffb3a7'); G([[29, -92], [28, -110], [15, -101]], '#ffb3a7');
    E(0, -77, 39, 32, f); for (const k of [-10, 0, 10]) L(k, -107, k * .8, -96, d, 5);
    E(0, -64, 17, 12, '#ffe3bd');
    if (o.m === 's') { O(-15, -82, 7, INK, 3, 0, PI); O(15, -82, 7, INK, 3, 0, PI); }
    else { const e = o.m === 'o' ? 12 : 9, b = mod(t, 3.7) < .12 ? .15 : 1; for (const k of [-15, 15]) { E(k, -82, e, e * b, WHI); E(k + 1, -81, e * .5, e * .6 * b, INK); } }
    G([[-5, -71], [5, -71], [0, -66]], '#d8455b');
    const k = o.m === 'o' ? .9 : o.k || 0; if (k > .08) E(0, -58, 6, 8 * k, '#7c2230'); else { O(-5, -65, 5, INK, 2.5, .2, PI - .2); O(5, -65, 5, INK, 2.5, .2, PI - .2); }
    for (const q of [-1, 1]) { L(q * 20, -66, q * 44, -70, INK, 2); L(q * 20, -62, q * 43, -60, INK, 2); }
  });
}
/* Jablko Izák: x,y = střed */
function apple(x, y, s = 1, o = {}) {
  at(x, y, o.r || 0, s, () => {
    const t = o.t || 0; L(0, -28, 5, -48, BRO, 6); E(20, -46, 16, 8, GRN, -.4);
    C(-13, 0, 30, RED); C(13, 0, 30, RED); E(0, 8, 32, 28, RED); E(-22, -12, 7, 12, '#ff8791', .5);
    const b = mod(t + 1.3, 4.1) < .12 ? .15 : 1; for (const k of [-12, 12]) { E(k, -5, 9, 9 * b, WHI); E(k + 1, -4, 4, 5 * b, INK); O(k, -5, 12, INK, 3); } L(-1, -5, 1, -5, INK, 3);
    const k = o.k || 0; if (k > .08) E(0, 15, 8, 8 * k, '#6b0f1c'); else O(0, 9, 9, INK, 3, .3, PI - .3);
  });
}
