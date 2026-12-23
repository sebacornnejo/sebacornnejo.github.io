(async () => {
'use strict';
const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent, text) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  if (parent) parent.append(n);
  return n;
};
const html = (tag, attrs = {}, parent, text) => {
  const n = document.createElement(tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  if (parent) parent.append(n);
  return n;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let D;
try {
  const r = await fetch('datos/atlas.json');
  if (!r.ok) throw new Error(r.status);
  D = await r.json();
} catch (e) {
  document.querySelectorAll('.ask,.paths,.timebar,.orderbar,.swarmfig,.kin,.weights,#huella,#orbitas').forEach((n) => { n.hidden = true; });
  $('mapscroll').textContent = 'No se pudieron cargar los datos del atlas. Recarga la página para intentarlo de nuevo.';
  return;
}

/* ---------- vocabulary ---------- */
const VARS = [
  {n: 'Temperatura', u: '°C', d: 1, up: 'más cálida', dn: 'más fría', lo: 'fría', hi: 'cálida', amp: 'térmica'},
  {n: 'Salinidad', u: '', d: 1, up: 'más salada', dn: 'menos salada', lo: 'poco salada', hi: 'salada', amp: 'de salinidad'},
  {n: 'Corriente media', u: 'm/s', d: 2, up: 'corriente más rápida', dn: 'corriente más lenta', lo: 'corriente lenta', hi: 'corriente rápida', amp: 'de la corriente'},
  {n: 'Oleaje', u: 'm', d: 1, up: 'olas más altas', dn: 'olas más bajas', lo: 'olas bajas', hi: 'olas altas', amp: 'del oleaje'},
  {n: 'Clorofila', u: 'mg/m³', d: 2, up: 'más clorofila', dn: 'menos clorofila', lo: 'poca clorofila', hi: 'mucha clorofila', amp: 'de la clorofila'},
  {n: 'Capa de mezcla', u: 'm', d: 0, up: 'mezcla más profunda', dn: 'mezcla más somera', lo: 'mezcla somera', hi: 'mezcla profunda', amp: 'de la mezcla'}];
const NV = VARS.length;
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CAT = {margen: 'Márgenes y plataformas', surgencia: 'Regiones de surgencia', mar: 'Mares marginales', isla: 'Islas y archipiélagos', amp: 'Áreas marinas protegidas', polar: 'Regiones polares', abierto: 'Océano abierto'};
const CAT1 = {margen: 'Margen o plataforma', surgencia: 'Región de surgencia', mar: 'Mar marginal', isla: 'Isla o archipiélago', amp: 'Área marina protegida', polar: 'Región polar', abierto: 'Océano abierto'};
const DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const num = (x, d = 0) => {
  const s = Math.abs(x).toFixed(d).split('.');
  if (s[0].length > 4) s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, '\u202f');
  return (x < 0 && +Math.abs(x).toFixed(d) !== 0 ? '−' : '') + s.join(',');
};
/** Region name inside a sentence, with its article: "el mar del Norte", "las Azores". */
const EL = /^(Mar|Golfo|Canal|Estrecho|Río|Margen|Giro|Archipiélago|Océano|Banco|Atolón|Frente|Parque)\b/, LA = /^(Plataforma|Corriente|Isla|Contracorriente|Divergencia|Piscina|Deriva|Zona|Convergencia|Surgencia|Bahía|Costa|Esquina|Fosa|Fractura)\b/;
function the(i) {
  const n = R[i].n, low = n[0].toLowerCase() + n.slice(1);
  if (EL.test(n)) return 'el ' + low;
  if (LA.test(n)) return 'la ' + low;
  if (/^Islas\b/.test(n)) return 'las ' + low;
  if (/^(Giros|Cañones|Cayos)\b/.test(n)) return 'los ' + low;
  if (/^(Azores|Bermudas|Georgias)/.test(n)) return 'las ' + n;
  if (/^(Gran|Patagonia|Polinesia)\b/.test(n)) return 'la ' + n;
  if (/^(Ártico|Alto|Atlántico)/.test(n)) return 'el ' + n;
  return n;
}
const a_ = (i) => ('a ' + the(i)).replace(/^a el /, 'al '), de_ = (i) => ('de ' + the(i)).replace(/^de el /, 'del '), cap = (s) => s[0].toUpperCase() + s.slice(1);
const val = (v, x) => x == null || !isFinite(x) ? 'sin datos' : num(x, VARS[v].d === 0 && x < 10 ? 1 : VARS[v].d) + (VARS[v].u ? '\u00a0' + VARS[v].u : '');

/* ---------- environmental space ---------- */
const R = D.regions, N = R.length;
const ID = Object.fromEntries(R.map((r, i) => [r.id, i]));
const t = (v, x) => D.log[v] ? Math.log10(Math.max(x, 1e-3)) : x;
const inv = (v, x) => D.log[v] ? 10 ** x : x;
/** Linear up to 2 robust deviations, logarithmic beyond: brackish seas should not decide everything. */
const soften = (z) => Math.abs(z) <= 2 ? z : Math.sign(z) * (2 + Math.log1p(Math.abs(z) - 2));
const Z = R.map((r) => r.m.map((s, v) => s.map((x) => x == null ? NaN : soften((t(v, x) - D.med[v]) / D.scl[v]))));
/** Day-weighted annual mean. With fewer than nine months it would describe a season, not a year. */
const wmean = (s) => { let a = 0, w = 0, n = 0; s.forEach((x, m) => { if (x === x && x != null) { a += x * DAYS[m]; w += DAYS[m]; n++; } }); return n >= 9 ? a / w : NaN; };
const A = Z.map((r) => r.map(wmean));                          // annual state
const Q = Z.map((r, i) => r.map((s, v) => s.map((x) => x - A[i][v]))); // seasonal cycle
const YEAR = R.map((r) => r.m.map((s) => wmean(s.map((x) => x == null ? NaN : x))));
const annual = (i, v) => YEAR[i][v];                          // in physical units
const at = (i, v, m) => m < 0 ? annual(i, v) : R[i].m[v][m];
const km = (a, b) => { // shortest distance between the two footprints, steps of 250 km
  if (a === b) return 0;
  if (a > b) [a, b] = [b, a];
  let c = D.dist.charCodeAt(a * N - a * (a + 1) / 2 + b - a - 1);
  if (c > 92) c--;
  return (c - 35) * 250;
};
const S = {r: ID['m-juanfernandez'] ?? 0, cmp: 'estado', t: -1, far: 3000, ord: 'par', k: 5, on: VARS.map(() => true), vs: -1, pin: false, lens: null};

/** Active variables that region i has for the current question. */
const usable = (i) => VARS.map((_, v) => v).filter((v) => S.on[v] && (S.cmp !== 'estado' ? Q[i][v].filter((x) => x === x).length >= 9 : S.t < 0 ? A[i][v] === A[i][v] : Z[i][v][S.t] === Z[i][v][S.t]));
/** Difference between two regions: total, share of each variable, and lag. */
function compare(a, b) {
  // Every candidate is compared on the same variables: the active ones that region a has.
  // Dropping a missing variable pair by pair would make icy seas look alike by default.
  const use = usable(a), need = Math.min(4, S.on.filter(Boolean).length);
  const total = (part) => {
    if (use.length < need || use.some((v) => part[v] !== part[v])) return NaN;
    return Math.sqrt(use.reduce((s, v) => s + part[v], 0) / use.length);
  };
  if (S.cmp === 'estado') {
    const p = VARS.map((_, v) => { const d = S.t < 0 ? A[a][v] - A[b][v] : Z[a][v][S.t] - Z[b][v][S.t]; return S.on[v] ? d * d : NaN; });
    return {d: total(p), p, lag: 0};
  }
  let best = {d: NaN, p: [], lag: 0};
  for (let lag = 0; lag < (S.cmp === 'fase' ? 12 : 1); lag++) {
    const p = [NaN, NaN, NaN, NaN, NaN, NaN];
    for (const v of use) {
      const x = Q[a][v], y = Q[b][v]; let s = 0, n = 0;
      for (let m = 0; m < 12; m++) { const d = x[m] - y[(m + lag) % 12]; if (d === d) { s += d * d; n++; } }
      if (n < 9) break;
      p[v] = s / n;
    }
    const d = total(p);
    if (d === d && !(d >= best.d)) best = {d, p, lag};
  }
  return best;
}
const swing = (i) => { // strength of the seasonal cycle over the active variables
  const p = []; Q[i].forEach((s, v) => { if (S.on[v]) s.forEach((x) => x === x && p.push(x * x)); });
  return p.length ? Math.sqrt(p.reduce((a, b) => a + b, 0) / p.length) : 0;
};
let C = [], K = [];
function solve() {
  C = R.map((_, i) => i === S.r ? {d: 0, p: [], lag: 0} : compare(S.r, i));
  K = R.map((_, i) => i).filter((i) => i !== S.r && C[i].d === C[i].d && km(S.r, i) >= S.far).sort((a, b) => C[a].d - C[b].d).slice(0, 5);
  if (S.vs === S.r) S.pin = false;
  if (!S.pin) S.vs = K.length ? K[0] : -1; // a comparison chosen by hand stays
}

/* ---------- plane of the orbits (PCA) ---------- */
const plane = (z) => z.some((x) => x !== x) ? null : D.pca.v.map((w) => w.reduce((s, c, v) => s + c * (z[v] - D.pca.mu[v]), 0));
const ORB = R.map((_, i) => DAYS.map((_, m) => plane(Z[i].map((s) => s[m]))));
const MID = R.map((_, i) => plane(A[i]));
/** Closed smooth line through the months; it stays open where a month has no data. */
function loop(pts, close = true) {
  const n = pts.length, P = (i) => pts[(i + n) % n];
  let d = '', pen = false;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p1 = P(i), p2 = P(i + 1);
    if (!p1 || !p2) { pen = false; continue; }
    const p0 = (close || i > 0) && P(i - 1) || p1, p3 = (close || i < n - 2) && P(i + 2) || p2;
    if (!pen) { d += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; pen = true; }
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ---------- colour ---------- */
const RAMP = [[250, 236, 178], [207, 222, 172], [130, 192, 180], [58, 137, 143], [27, 72, 98]];
const ramp = (x) => {
  x = Math.max(0, Math.min(1, x)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x)), f = x - i;
  return `rgb(${RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * f)).join()})`;
};
const RANGE = VARS.map((_, v) => { const a = R.flatMap((r) => r.m[v]).filter((x) => x != null).map((x) => t(v, x)); return [Math.min(...a), Math.max(...a)]; });
const unit = (v, x) => (t(v, x) - RANGE[v][0]) / (RANGE[v][1] - RANGE[v][0]);

/* ---------- families ---------- */
const near = (z, k) => {
  if (z.filter((x) => x === x).length < 4) return -1;
  let b = -1, bd = 1e9;
  D.fam[k].c.forEach((c, f) => { let s = 0, n = 0; c.forEach((x, v) => { if (z[v] === z[v]) { s += (z[v] - x) ** 2; n++; } }); if (s / n < bd) { bd = s / n; b = f; } });
  return b;
};
const state = (i) => S.t < 0 ? A[i] : Z[i].map((s) => s[S.t]);
const family = (i) => near(state(i), S.k);
const traits = (f) => D.fam[S.k].c[f].map((x, v) => [x, v]).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 2).map(([x, v]) => x > 0 ? VARS[v].hi : VARS[v].lo).join(', ');

/* ---------- map ---------- */
const MW = D.map.w, MH = D.map.h;
$('land').setAttribute('viewBox', `0 0 ${MW} ${MH}`);
$('map').setAttribute('viewBox', `0 0 ${MW} ${MH}`);
el('path', {d: D.map.land, class: 'landfill', transform: 'translate(3.2 3.4)'}, $('land'));
el('path', {d: D.map.outline, class: 'globe'}, $('land'));
el('path', {d: D.map.land, class: 'landline'}, $('land'));
const gFoot = el('g', {}, $('map')), gThread = el('g', {}, $('map')), gDots = el('g', {}, $('map')), gNames = el('g', {'aria-hidden': 'true'}, $('map'));
const small = matchMedia('(max-width: 800px)');
function dot(parent, r) {
  const g = el('g', {class: 'dot'}, parent);
  el('circle', {class: 'c', r, cx: 1, cy: 1.1}, g);
  el('circle', {class: 'o', r}, g);
  el('text', {y: 2.8}, g);
  return g;
}
const mapDots = R.map((r) => { const g = dot(gDots, 5); g.setAttribute('transform', `translate(${r.x} ${r.y})`); return g; });
const swarm = $('swarm');
const gBand = el('g', {}, swarm), gAxis = el('g', {}, swarm), gSwarm = el('g', {}, swarm), gSwarmNames = el('g', {'aria-hidden': 'true'}, swarm);
const swarmDots = R.map(() => dot(gSwarm, 4.6));

const EE = [1.340264, -.081106, .000893, .003796], HM = Math.sqrt(3) / 2;
function project(rel, lat) {
  const th = Math.asin(HM * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 ** 3;
  const x = rel * Math.PI / 180 * Math.cos(th) / (HM * (EE[0] + 3 * EE[1] * t2 + t6 * (7 * EE[2] + 9 * EE[3] * t2)));
  const y = th * (EE[0] + EE[1] * t2 + t6 * (EE[2] + EE[3] * t2));
  const xm = Math.PI / (HM * EE[0]), k = MW / (2 * xm);
  return [(x + xm) * k, MH / 2 - y * k];
}
let CELLS = null;
const footprint = (i) => {
  const runs = CELLS && CELLS[R[i].id]; if (!runs) return '';
  const cut = D.map.cut + 180; let d = '';
  const box = (row, a, b) => { // columns a to b of a one-degree row
    const rel = (c) => c - cut + (a >= cut ? -180 : 180), up = [], dn = [];
    for (let c = a; ; c = Math.min(b, c + 5)) { up.push(project(rel(c), row - 89)); dn.unshift(project(rel(c), row - 90)); if (c === b) break; }
    d += 'M' + up.concat(dn).map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  };
  for (let q = 0; q < runs.length; q += 2) {
    const row = Math.floor(runs[q] / 360), a = runs[q] % 360, b = a + runs[q + 1];
    if (a < cut && b > cut) { box(row, a, cut); box(row, cut, b); } else box(row, a, b);
  }
  return d;
};
/** A rope between two places: exact ends, a loose bend and one loop near the middle. */
function rope(a, b, side) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], n = [-u[1] * side, u[0] * side];
  const h = Math.min(58, L * .15), k = L < 80 ? 0 : 6.5, w = Math.min(.2, 30 / L), pts = [];
  for (let q = 0; q <= 72; q++) {
    // samples are denser inside the loop
    const z = q / 72, s = z < .25 ? z / .25 * (.52 - w / 2) : z > .75 ? .52 + w / 2 + (z - .75) / .25 * (.48 - w / 2) : .52 - w / 2 + (z - .25) / .5 * w;
    const f = Math.max(0, Math.min(1, (s - .52) / w + .5)), th = 2 * Math.PI * f * f * (3 - 2 * f), al = L * s + k * Math.sin(th), up = 4 * h * s * (1 - s) + k * (1 - Math.cos(th));
    pts.push([a.x + u[0] * al + n[0] * up, a.y + u[1] * al + n[1] * up]);
  }
  return loop(pts, false);
}

const widths = new Map(), pen = document.createElement('canvas').getContext('2d');
/** Text width from a canvas: asking the SVG for it forces a layout on every label. */
function width(text, big) {
  const k = text + big; let w = widths.get(k);
  if (w === undefined) { pen.font = big ? 'italic 17px Georgia, serif' : '12.5px Arial, sans-serif'; w = pen.measureText(text).width; widths.set(k, w); }
  return w;
}
function label(parent, x, y, text, big, W, taken, bottom = 1e9) {
  const n = el('text', {class: 'name' + (big ? ' big' : '')}, parent, text), w = width(text, big), h = big ? 17 : 13;
  const tries = parent === gSwarmNames ? [6, 20, 34, 48, 62, 76].flatMap((q) => [[-6, -q - 4], [-w + 6, -q - 4], [-6, q + 12], [-w + 6, q + 12]]) : [[10, 4], [-10 - w, 4], [-w / 2, -12], [-w / 2, 20], [10, -9], [10, 17], [-10 - w, -9], [-10 - w, 17], [10, 30], [-10 - w, 30], [10, -22], [-10 - w, -22]];
  let best = tries[0], bs = 1e9;
  for (const q of tries) {
    const b = [x + q[0], y + q[1] - h * .8, x + q[0] + w, y + q[1] + h * .25];
    let s = tries.indexOf(q) * .5;
    if (b[0] < 0 || b[2] > W || b[1] < -6 || b[3] > bottom) s += 500;
    for (const o of taken) { const ox = Math.min(b[2], o[2]) - Math.max(b[0], o[0]), oy = Math.min(b[3], o[3]) - Math.max(b[1], o[1]); if (ox > 0 && oy > 0) s += 5 + ox * oy; }
    if (s < bs) { bs = s; best = q; }
  }
  const X = x + best[0], Y = y + best[1];
  n.setAttribute('x', X); n.setAttribute('y', Y);
  if (bottom < 1e9) { // swarm: a short line ties the name to its mark
    const end = Y > y ? Y - h * .8 : Y + 3;
    if (Math.abs(end - y) > 12) parent.prepend(el('path', {class: 'lead', d: `M${x} ${y + Math.sign(end - y) * 5}V${end}`}));
  }
  taken.push([X, Y - h * .8, X + w, Y + h * .25]);
  return n;
}

/* ---------- order: the swarm ---------- */
let SW = 900, SH = 190, pos = [], scaleX = null, order = [];
function metric(i) {
  if (S.ord === 'par') return C[i].d;
  if (S.ord === 'fam') { const p = plane(state(i)); return p ? p[0] : NaN; }
  const x = at(i, +S.ord, S.t); return x == null ? NaN : t(+S.ord, x);
}
const near1 = (d) => 1 - d / 1.7; // colour runs out at 1.7: beyond that everything is simply different
function paint(i) {
  if (S.ord === 'par') return ramp(near1(C[i].d));
  if (S.ord === 'fam') return ramp(family(i) / (S.k - 1));
  return ramp(unit(+S.ord, at(i, +S.ord, S.t)));
}
function ticks(lo, hi, log) {
  if (log) {
    const o = [];
    for (let e = Math.floor(lo); e <= hi; e++) for (const k of [1, 2, 5]) { const x = Math.log10(k) + e; if (x >= lo && x <= hi) o.push([x, 10 ** e * k]); }
    return o.length > 8 ? o.filter((_, i) => o.length < 14 ? i % 2 === 0 : i % 3 === 0) : o;
  }
  const raw = (hi - lo) / 7, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].find((k) => k * p >= raw) * p, o = [];
  for (let x = Math.ceil(lo / st) * st; x <= hi + 1e-9; x += st) o.push([x, x]);
  return o;
}
let swarmBox = null; // measured once per size: asking on every month forces a layout
function drawSwarm() {
  const box = swarmBox || (swarmBox = swarm.getBoundingClientRect()); SW = Math.max(280, box.width); SH = box.height || 190;
  swarm.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
  const M = R.map((_, i) => metric(i)), good = M.filter((x) => x === x);
  let lo = Math.min(...good), hi = Math.max(...good);
  if (S.ord === 'par') lo = 0;
  else if (S.ord !== 'fam') [lo, hi] = RANGE[+S.ord]; // same axis all year, so months can be compared
  if (!good.length || hi === lo) { hi = lo + 1; }
  const pad = 14, base = SH - 26, mid = base / 2, rad = SW < 520 ? 3.6 : S.ord === 'fam' ? 6 : 4.6, gap = rad * 2 + 1;
  scaleX = {lo, hi, f: (x) => pad + (x - lo) / (hi - lo) * (SW - 2 * pad), g: (px) => lo + (px - pad) / (SW - 2 * pad) * (hi - lo)};
  order = R.map((_, i) => i).filter((i) => M[i] === M[i]).sort((a, b) => M[a] - M[b]);
  const put = [];
  pos = R.map(() => null);
  for (const i of order) {
    const x = scaleX.f(M[i]), close = put.filter((p) => x - p[0] < gap);
    let y = 0;
    if (close.length) {
      const c = [0]; for (const p of close) { const h = Math.sqrt(gap * gap - (x - p[0]) ** 2); c.push(p[1] + h, p[1] - h); }
      c.sort((a, b) => Math.abs(a) - Math.abs(b));
      y = c.find((q) => close.every((p) => (x - p[0]) ** 2 + (q - p[1]) ** 2 >= gap * gap - .01)) ?? 0;
    }
    put.push([x, y]); pos[i] = [x, y];
  }
  const far = Math.max(1, ...put.map((p) => Math.abs(p[1]))), sq = Math.min(1, (mid - rad - 2) / far);
  swarmDots.forEach((g, i) => {
    const p = pos[i];
    if (p) p[1] = mid + p[1] * sq;
    g.style.transform = `translate(${(p ? p[0] : -40).toFixed(1)}px,${(p ? p[1] : mid).toFixed(1)}px)`;
    g.style.display = p ? '' : 'none';
    g.querySelectorAll('circle').forEach((c) => c.setAttribute('r', rad));
  });
  gAxis.replaceChildren();
  el('path', {class: 'axis', d: `M${pad - 8} ${base + 1}Q${SW * .3} ${base - .5} ${SW * .55} ${base + .8}T${SW - pad + 8} ${base}`}, gAxis);
  if (S.ord === 'fam') {
    el('text', {class: 'tick', x: 0, y: SH - 8, style: 'text-anchor:start'}, gAxis, AX[0][0]);
    el('text', {class: 'tick', x: SW, y: SH - 8, style: 'text-anchor:end'}, gAxis, AX[0][1]);
  } else for (const [x, l] of ticks(lo, hi, S.ord !== 'par' && D.log[+S.ord])) {
    el('path', {class: 'axis', d: `M${scaleX.f(x)} ${base + 1}v4`}, gAxis);
    el('text', {class: 'tick', x: scaleX.f(x), y: SH - 7}, gAxis, num(l, l !== 0 && Math.abs(l) < .1 ? 2 : Number.isInteger(+l.toFixed(6)) ? 0 : l < 1 && S.ord !== 'par' ? 2 : 1).replace(/(,\d)0$/, '$1'));
  }
}
/** Words for each end of the two main gradients, taken from the loadings. */
const AX = D.pca.v.map((w) => {
  const top = w.map((x, v) => [x, v]).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 2);
  return [-1, 1].map((s) => { const q = top.map(([x, v]) => x * s > 0 ? VARS[v].hi : VARS[v].lo).join(', '); return s < 0 ? '← ' + q : q + ' →'; });
});

/* ---------- lens ---------- */
let inLens = null;
function drawLens() {
  gBand.replaceChildren(); inLens = null; gThread.style.opacity = S.lens == null ? 1 : .2;
  const out = $('lensout');
  if (S.lens == null) { $('lens').value = 0; out.textContent = 'Mueve la lente sobre el eje. En el mapa quedan encendidos los lugares que comparten ese valor.'; return; }
  const x = 14 + S.lens / 1000 * (SW - 28), w = Math.max(16, SW * .032);
  el('path', {class: 'band', d: `M${x - w} 4Q${x} 0 ${x + w} 5L${x + w - 1} ${SH - 26}Q${x} ${SH - 22} ${x - w + 1} ${SH - 26}Z`}, gBand);
  inLens = new Set(order.filter((i) => Math.abs(pos[i][0] - x) <= w));
  const a = scaleX.g(Math.max(14, x - w)), b = scaleX.g(Math.min(SW - 14, x + w)), n = inLens.size;
  let q;
  if (S.ord === 'par') q = `a una diferencia de ${num(a, 1)} a ${num(b, 1)} respecto ${de_(S.r)}`;
  else if (S.ord === 'fam') q = 'en este tramo del gradiente';
  else { const v = +S.ord, f = (z) => val(v, inv(v, z)); q = `entre ${f(a)} y ${f(b)}`; }
  const list = [...inLens].slice(0, 7).map((i) => R[i].n).join(', ');
  out.replaceChildren(document.createTextNode(`${n} ${n === 1 ? 'región' : 'regiones'} ${q}${n ? ': ' + list + (n > 7 ? ` y ${n - 7} más` : '') : ''}. `));
  html('button', {type: 'button'}, out, 'Quitar la lente').onclick = () => { S.lens = null; drawLens(); marks(); $('lens').focus(); };
}

/* ---------- marks shared by both views ---------- */
let hov = -1;
function marks() {
  const fam = S.ord === 'fam';
  [$('map'), swarm].forEach((s) => s.classList.toggle('families', fam));
  for (let i = 0; i < N; i++) {
    const m = metric(i), empty = fam ? family(i) < 0 : m !== m, c = empty ? 'transparent' : paint(i), on = i === S.r || (!fam && K.includes(i));
    for (const g of [mapDots[i], swarmDots[i]]) {
      g.firstChild.style.fill = c;
      if (g === mapDots[i]) { const z = fam ? 6 : i === S.r ? 7 : on || i === S.vs ? 6 : 3.9; g.firstChild.setAttribute('r', z); g.children[1].setAttribute('r', z); }
      g.setAttribute('class', 'dot' + (empty ? ' empty' : '') + (i === S.r ? ' sel' : on ? ' kin' : '') + (i === hov || i === S.vs ? ' hov' : '') + (inLens && !inLens.has(i) && i !== S.r ? ' dim' : ''));
      if (fam) { const f = family(i); g.lastChild.textContent = f < 0 ? '' : 'ABCDEF'[f]; g.lastChild.setAttribute('class', f / (S.k - 1) > .6 ? 'w' : ''); }
    }
  }
  names();
}
function names() {
  gNames.replaceChildren(); gSwarmNames.replaceChildren();
  const taken = [S.r, ...K].map((i) => [R[i].x - 6, R[i].y - 6, R[i].x + 6, R[i].y + 6]);
  label(gNames, R[S.r].x, R[S.r].y, R[S.r].n, true, MW, taken);
  if (!inLens && S.ord !== 'fam') K.forEach((i) => label(gNames, R[i].x, R[i].y, R[i].n, false, MW, taken));
  if (S.vs >= 0 && (inLens || !K.includes(S.vs))) label(gNames, R[S.vs].x, R[S.vs].y, R[S.vs].n, false, MW, taken);
  if (hov >= 0 && hov !== S.r && hov !== S.vs && (inLens || !K.includes(hov))) label(gNames, R[hov].x, R[hov].y, R[hov].n, false, MW, taken);
  const st = pos.filter(Boolean).map((p) => [p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4]);
  for (const i of new Set([S.r, S.vs, hov])) if (i >= 0 && pos[i]) label(gSwarmNames, pos[i][0], pos[i][1], R[i].n, false, SW, st, SH - 28);
}
let lastKin = '';
function threads() {
  const key = S.r + ':' + K.join(), fresh = key !== lastKin; lastKin = key;
  gThread.replaceChildren();
  if (S.ord !== 'fam') K.forEach((i, q) => {
    const p = el('path', {class: 'thread' + (fresh ? ' draw' : '') + (i === S.vs ? ' on' : ''), pathLength: 1, d: rope(R[S.r], R[i], R[i].x > R[S.r].x ? -1 : 1)}, gThread);
    p.style.animationDelay = q * 90 + 'ms';
  });
}
function feet() {
  gFoot.replaceChildren();
  if (S.vs >= 0) el('path', {class: 'foot other', d: footprint(S.vs)}, gFoot);
  el('path', {class: 'foot', d: footprint(S.r)}, gFoot);
}

/* ---------- kin ---------- */
function reason(a, b, c) {
  const lead = c.p.map((x, v) => [x, v]).filter((q) => q[0] === q[0]).sort((p, q) => q[0] - p[0]).slice(0, 2);
  return lead.map(([, v]) => {
    if (S.cmp !== 'estado') {
      const amp = (i) => { const s = R[i].m[v].filter((x) => x != null); return Math.max(...s) - Math.min(...s); };
      const d = amp(b) - amp(a);
      return `variación ${VARS[v].amp} ${Math.abs(d) < 10 ** -VARS[v].d ? 'casi igual' : (d > 0 ? 'mayor' : 'menor')}`;
    }
    const x = at(a, v, S.t), y = at(b, v, S.t), w = y > x ? VARS[v].up : VARS[v].dn;
    if (D.log[v]) { const q = Math.max(x, y) / Math.min(x, y); return q < 1.1 ? `${VARS[v].n.toLowerCase()} casi igual` : `${w} (${y > x ? '×' : '÷'}${num(q, 1)})`; }
    const d = Math.abs(y - x); return d < .1 ? `${VARS[v].n.toLowerCase()} casi igual` : `${w} (${num(d, 1)}${VARS[v].u ? ' ' + VARS[v].u : ''})`;
  }).join('; ');
}
const lagText = (l) => l === 0 ? 'mismo calendario' : l <= 6 ? `su año va ${l} ${l === 1 ? 'mes' : 'meses'} después` : `su año va ${12 - l} ${l === 11 ? 'mes' : 'meses'} antes`;
const when = () => S.t < 0 ? 'en el promedio anual' : 'en ' + MES[S.t];
function kin() {
  const r = R[S.r];
  $('kin-cat').textContent = `${CAT1[r.c]} · ${r.b}`;
  $('kin-name').textContent = r.n;
  $('kin-meta').textContent = `${num(r.a)} km² de mar · promedio del año: ${[0, 3, 4].filter((v) => annual(S.r, v) === annual(S.r, v)).map((v) => ['', '', '', 'olas de ', 'clorofila '][v] + val(v, annual(S.r, v))).join(', ')}`;
  const weak = K.length && C[K[0]].d > .6;
  $('kin-title').textContent = weak ? `Las menos distintas ${S.cmp === 'estado' ? when() : 'por su ciclo'}` : S.cmp === 'estado' ? `Se le parecen ${when()}` : 'Comparten su ciclo';
  const ol = $('kin-list'); ol.replaceChildren();
  K.forEach((i) => {
    const li = html('li', {}, ol), b = html('button', {type: 'button', 'aria-pressed': i === S.vs}, li), s = el('svg', {viewBox: '-22 -22 44 44', 'aria-hidden': 'true'}, b);
    const pts = ORB[i].filter(Boolean);
    if (pts.length > 2) {
      const c = [0, 1].map((k) => pts.reduce((q, p) => q + p[k], 0) / pts.length), f = 20 / Math.max(.5, ...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      el('ellipse', {rx: 17, ry: 9, cy: 5, transform: 'rotate(-9)', fill: C[i].d === C[i].d ? ramp(near1(C[i].d)) : 'none', opacity: .45}, s);
      el('path', {class: 'ink', 'stroke-width': 1.4, d: loop(ORB[i].map((p) => p && [(p[0] - c[0]) * f, -(p[1] - c[1]) * f]))}, s);
    }
    const tx = html('span', {}, b);
    html('strong', {}, tx, R[i].n);
    html('small', {}, tx, `${km(S.r, i) ? 'a unos ' + num(Math.max(250, km(S.r, i))) + ' km' : 'a menos de 250 km'} · diferencia ${num(C[i].d, 2)}${S.cmp === 'fase' ? ' · ' + lagText(C[i].lag) : ''}`);
    html('small', {}, tx, 'Qué cambia allí: ' + reason(S.r, i, C[i]));
    b.onclick = () => { S.vs = i; S.pin = true; feet(); threads(); marks(); kin.sync(); pair(); shown.pair = ''; };
    b.onpointerenter = () => hover(i); b.onpointerleave = () => hover(-1);
  });
  const nt = [];
  if (!K.length) nt.push(C.some((c, i) => i !== S.r && c.d === c.d) ? 'Ninguna región queda tan lejos. Prueba con una distancia menor.' : 'Faltan datos para comparar esta región así. Suele ocurrir con hielo o noche polar.');
  else {
    if (weak) nt.push('Nada se le parece mucho.');
    if (S.cmp === 'fase' && swing(S.r) < .3) nt.push('Aquí el año cambia poco, así que el desfase dice poco.');
  }
  const used = usable(S.r), off = VARS.filter((_, v) => S.on[v] && !used.includes(v)).map((v) => v.n.toLowerCase());
  if (K.length && off.length) nt.push(`Comparada sin ${off.join(' ni ')}, porque aquí faltan esos datos.`);
  if (r.nc < 40) nt.push(`Región pequeña: solo ${r.nc} celdas de 0,25°.`);
  const gaps = VARS.filter((_, v) => r.m[v].some((x) => x == null)).map((v) => v.n.toLowerCase());
  if (gaps.length) nt.push(`Con meses sin datos: ${gaps.join(', ')}.`);
  if (r.g === 'eez') nt.push('Se usa su zona económica exclusiva como aproximación.');
  $('kin-note').textContent = nt.join(' ');
}
kin.sync = () => [...$('kin-list').children].forEach((li, q) => li.firstChild.setAttribute('aria-pressed', K[q] === S.vs));

/* ---------- fingerprint ---------- */
const PW = 340, PH = 170, PX = 8, PB = 142, px = (m) => PX + m * (PW - 2 * PX) / 11, py = (v, x) => PB - 8 - unit(v, x) * (PB - 22);
const prints = VARS.map((q, v) => {
  const d = html('div', {class: 'print'}, $('prints')), h = html('h3', {}, d, q.n + ' ');
  html('small', {}, h, [q.u, D.log[v] ? 'escala logarítmica' : ''].filter(Boolean).join(', '));
  const s = el('svg', {viewBox: `0 0 ${PW + 34} ${PH}`, role: 'img', 'aria-label': `Ciclo anual: ${q.n}`}, d), g = el('g', {}, s), top = el('g', {}, s);
  el('path', {class: 'axis', d: `M${PX - 6} ${PB}Q${PW * .4} ${PB - 1.4} ${PW - PX + 6} ${PB + .3}`}, s);
  'EFMAMJJASOND'.split('').forEach((c, m) => el('text', {class: 'tick', x: px(m), y: PB + 17}, s, c));
  const p = html('p', {}, d);
  s.addEventListener('pointermove', (e) => { const b = s.getBoundingClientRect(), m = Math.max(0, Math.min(11, Math.round(((e.clientX - b.left) / b.width * (PW + 34) - PX) / (PW - 2 * PX) * 11))); if (m !== cross) { cross = m; crosses(); } });
  s.addEventListener('pointerleave', () => { cross = -1; crosses(); });
  return {g, top, p};
});
let cross = -1, shift = 0, ready = false;
const cyc = (i, v, m) => R[i].m[v][(m + (i === S.r ? 0 : shift)) % 12];
function crosses() {
  prints.forEach(({top, p}, v) => {
    top.replaceChildren(); const m = cross >= 0 ? cross : S.cmp === 'estado' ? S.t : -1;
    if (m >= 0) {
      el('path', {class: 'cross', d: `M${px(m)} 8V${PB}`}, top);
      for (const [i, c] of [[S.vs, 'var(--deep)'], [S.r, 'var(--ink)']]) if (i >= 0 && cyc(i, v, m) != null) el('circle', {cx: px(m), cy: py(v, cyc(i, v, m)), r: 4, fill: c, stroke: 'var(--paper)', 'stroke-width': 1.5}, top);
    }
    const f = (i) => m < 0 ? annual(i, v) : cyc(i, v, m);
    p.replaceChildren(html('b', {}, null, m < 0 ? 'Promedio del año' : MES[m][0].toUpperCase() + MES[m].slice(1)));
    for (const i of [S.r, S.vs]) if (i >= 0) html('span', {}, p, `${R[i].n}: ${val(v, f(i))}${i !== S.r && shift && m >= 0 ? `, en ${MES[(m + shift) % 12]}` : ''}`);
  });
}
function pair() {
  shift = S.cmp === 'fase' && S.vs >= 0 ? C[S.vs].lag : 0;
  prints.forEach(({g}, v) => {
    g.replaceChildren();
    const u = [...new Set([RANGE[v][0], (RANGE[v][0] + RANGE[v][1]) / 2, RANGE[v][1]])];
    u.forEach((z) => { const y = PB - 8 - (z - RANGE[v][0]) / (RANGE[v][1] - RANGE[v][0]) * (PB - 22), x = inv(v, z); el('text', {class: 'tick', x: PW + 4, y: y + 4, style: 'text-anchor:start'}, g, num(x, VARS[v].d < 2 ? 0 : x < .1 ? 2 : x < 1 ? 1 : 0)); });
    for (const [i, c, dx] of [[S.vs, 'var(--blue)', 5], [S.r, 'var(--yellow)', 0]]) {
      if (i < 0 || !isFinite(annual(i, v))) continue;
      const y = py(v, annual(i, v)), a = PX - 5 + dx, b = PW - PX + 1 + dx;
      el('path', {class: 'stain', fill: c, d: `M${a} ${y - 4}C${PW * .25} ${y - 9} ${PW * .5} ${y - 4} ${b - 6} ${y - 7}Q${b + 6} ${y} ${b - 4} ${y + 5}C${PW * .6} ${y + 8} ${PW * .3} ${y + 3} ${a + 4} ${y + 7}Q${a - 6} ${y + 2} ${a} ${y - 4}Z`}, g);
    }
    for (const [i, c] of [[S.vs, 'line-b'], [S.r, 'line-a']]) if (i >= 0) el('path', {class: c, d: loop(DAYS.map((_, m) => { const x = cyc(i, v, m); return x == null ? null : [px(m), py(v, x)]; }), false)}, g);
  });
  const p = $('pair'); p.replaceChildren();
  for (const [i, c, f] of [[S.r, 'line-a', '--yellow'], [S.vs, 'line-b', '--blue']]) if (i >= 0) {
    const s = html('span', {}, p), k = el('svg', {viewBox: '0 0 34 14', 'aria-hidden': 'true'}, s);
    el('path', {d: 'M1 4Q17 0 33 4L32 12Q15 15 2 11Z', fill: `var(${f})`}, k); el('path', {class: c, d: 'M1 9Q10 1 18 7T33 6'}, k);
    if (i === S.r) s.append(R[i].n);
    else {
      const w = sel.cloneNode(true); w.id = 'versus'; w.setAttribute('aria-label', 'Región con la que se compara'); w.style.width = ''; s.append(w); w.value = i;
      w.onchange = () => { if (+w.value === S.r) { w.value = S.vs; return; } S.vs = +w.value; S.pin = true; feet(); threads(); marks(); kin.sync(); pair(); shown.pair = ''; $('versus').focus(); };
    }
  }
  if (shift) html('span', {class: 'lag'}, p, `En ${the(S.vs)} el ciclo ocurre ${shift <= 6 ? `${shift} ${shift === 1 ? 'mes' : 'meses'} después` : `${12 - shift} ${shift === 11 ? 'mes' : 'meses'} antes`}. Su trazo está desplazado para comparar la forma.`);
  $('prints-note').textContent = 'Todas las regiones usan la misma escala, de la más baja a la más alta del atlas.' + (shift ? ` Los meses del eje son los ${de_(S.r)}.` : '');
  crosses(); if ($('table').parentNode.open) table(); orbit();
  if (ready) link();
}
function table() {
  const box = $('table'); box.replaceChildren();
  const tb = html('table', {}, box), h = html('tr', {}, html('thead', {}, tb));
  ['Variable', 'Región', ...'EFMAMJJASOND', 'Año'].forEach((x) => html('th', {scope: 'col'}, h, x));
  const body = html('tbody', {}, tb);
  VARS.forEach((q, v) => [S.r, S.vs].forEach((i) => {
    if (i < 0) return; const tr = html('tr', {}, body);
    html('td', {}, tr, q.n + (q.u ? `, ${q.u}` : '')); html('td', {}, tr, R[i].n);
    [...R[i].m[v], annual(i, v)].forEach((x) => html('td', {}, tr, x == null || !isFinite(x) ? '—' : num(x, q.d)));
  }));
}

/* ---------- orbits ---------- */
const OW = small.matches ? 400 : 760, OH = small.matches ? 470 : 600;
$('orbit').setAttribute('viewBox', `0 0 ${OW} ${OH}`);
const ext = (() => { const p = ORB.flat().filter(Boolean); return [0, 1].map((k) => { const a = p.map((q) => q[k]).sort((x, y) => x - y); return [a[Math.floor(a.length * .002)] - .2, a[Math.floor(a.length * .998)] + .2]; }); })();
const ox = (p) => p && [30 + (p[0] - ext[0][0]) / (ext[0][1] - ext[0][0]) * (OW - 60), OH - 44 - (p[1] - ext[1][0]) / (ext[1][1] - ext[1][0]) * (OH - 84)];
const orb = $('orbit'), oBack = el('g', {}, orb), oFront = el('g', {}, orb);
MID.forEach((p, i) => { if (!p) return; const q = ox(p), c = el('circle', {class: 'pt', cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 4.2}, oBack); el('title', {}, c, R[i].n); c.onclick = () => choose(i); });
for (const k of ['botnia', 'negro', 'plata', 'o-sant', 'o-warm', 'med-e', 'artico', 'tailandia', 'cal-norte']) { const p = MID[ID[k]] && ox(MID[ID[k]]); if (p) el('text', {class: 'mile', x: p[0] + (p[0] > OW * .8 ? -7 : 7), y: p[1] + 4, 'text-anchor': p[0] > OW * .8 ? 'end' : 'start'}, oBack, R[ID[k]].n); }
el('text', {class: 'arrowtxt', x: 0, y: OH - 6}, oBack, AX[0][0]);
el('text', {class: 'arrowtxt', x: OW, y: OH - 6, 'text-anchor': 'end'}, oBack, AX[0][1]);
el('text', {class: 'arrowtxt', transform: `translate(8 ${OH - 50}) rotate(-90)`}, oBack, AX[1][0]);
el('text', {class: 'arrowtxt', transform: 'translate(8 20) rotate(-90)', 'text-anchor': 'end'}, oBack, AX[1][1]);
function orbit() {
  oFront.replaceChildren(); const taken = [];
  const bits = [[S.vs, 'var(--deep)', 2, '6 5'], [S.r, 'var(--ink)', 2.4, '']];
  K.filter((i) => i !== S.vs).forEach((i) => el('path', {class: 'orb', stroke: '#a39c92', 'stroke-width': 1, d: loop(ORB[i].map(ox))}, oFront));
  for (const [i, c, w, da] of bits) {
    if (i < 0) continue; const p = ORB[i].map(ox), have = p.filter(Boolean); if (!have.length) continue;
    const m = [0, 1].map((k) => have.reduce((s, q) => s + q[k], 0) / have.length);
    el('ellipse', {class: 'patch', cx: m[0] + 5, cy: m[1] + 4, rx: 27, ry: 13, transform: `rotate(-8 ${m[0]} ${m[1]})`, fill: i === S.r ? 'var(--yellow)' : 'var(--blue)'}, oFront);
    el('path', {class: 'orb', stroke: c, 'stroke-width': w, 'stroke-dasharray': da, d: loop(p)}, oFront);
    if (i === S.r) [0, 3, 6, 9].forEach((k) => { if (!p[k]) return; el('circle', {cx: p[k][0], cy: p[k][1], r: 3.2, fill: c}, oFront); taken.push([p[k][0] - 5, p[k][1] - 5, p[k][0] + 5, p[k][1] + 5]); label(oFront, p[k][0], p[k][1], MES[k].slice(0, 3), false, OW, taken); });
    if (S.t >= 0 && p[S.t]) el('circle', {cx: p[S.t][0], cy: p[S.t][1], r: 7, fill: 'none', stroke: c, 'stroke-width': 1.6}, oFront);
    const up = have.reduce((a, b) => b[1] < a[1] ? b : a);
    label(oFront, up[0], up[1] - 4, R[i].n, i === S.r, OW, taken);
  }
  const amp = R.map((_, i) => swing(i)).sort((a, b) => a - b), mine = swing(S.r), rank = amp.filter((x) => x < mine).length / (N - 1), txt = $('orbit-text');
  txt.replaceChildren();
  html('p', {}, txt, 'Seis variables caben mal en un dibujo. Este plano las resume en los dos gradientes que más separan a las regiones. Cada punto es una región en su promedio anual.');
  html('p', {}, txt, 'Con el paso de los meses la región se mueve y vuelve casi al mismo lugar. Un trazo amplio indica un año de grandes cambios; uno pequeño, un mar parecido todo el año.');
  html('p', {}, txt, ORB[S.r].some(Boolean) ? `${cap(the(S.r))} tiene un ciclo ${rank > .75 ? 'de los más amplios' : rank < .25 ? 'de los más estables' : 'intermedio'}: supera en amplitud al ${num(rank * 100)} % de las regiones.` : `${cap(the(S.r))} no tiene ningún mes con las seis variables, así que no aparece en el plano.`);
}
$('orbit-note').textContent = `Análisis de componentes principales. El eje horizontal reúne el ${num(D.pca.ev[0] * 100)} % de la variación y el vertical, el ${num(D.pca.ev[1] * 100)} %. Los trazos se interrumpen en los meses sin datos.`;

/* ---------- controls ---------- */
const sel = $('region');
for (const c in CAT) { const g = html('optgroup', {label: CAT[c]}, sel); R.map((r, i) => i).filter((i) => R[i].c === c).sort((a, b) => R[a].n.localeCompare(R[b].n, 'es')).forEach((i) => html('option', {value: i}, g, R[i].n)); }
const ord = $('orden');
html('option', {value: 'par'}, ord, 'parecido'); VARS.forEach((q, v) => html('option', {value: v}, ord, q.n.toLowerCase())); html('option', {value: 'fam'}, ord, 'familias ambientales');
['Año', ...'EFMAMJJASOND'].forEach((c, q) => { const l = html('label', {}, $('months')); html('input', {type: 'radio', name: 'mes', value: q - 1, 'aria-label': q ? MES[q - 1] : 'Promedio anual'}, l).onchange = () => { stop(); S.t = q - 1; time(); }; html('span', {'aria-hidden': 'true'}, l, c); });
VARS.forEach((q, v) => { const l = html('label', {}, $('vars')), i = html('input', {type: 'checkbox'}, l); i.checked = true; l.append(q.n); i.onchange = () => { S.on[v] = i.checked; if (!S.on.some(Boolean)) { S.on[v] = i.checked = true; return; } refresh(); }; });
/** Widen the select to the chosen text, so the question reads as a sentence. */
const ruler = document.createElement('canvas').getContext('2d');
function fit() { document.querySelectorAll('.ask select').forEach((s) => { s.style.fontSize = ''; const c0 = getComputedStyle(s); ruler.font = `${c0.fontStyle} ${c0.fontSize} ${c0.fontFamily}`; const room = s.closest('.ask').clientWidth, need = ruler.measureText(s.selectedOptions[0].textContent).width * .95 + 44; if (need > room) { s.style.fontSize = Math.max(.62, room / need) + 'em'; } const c = getComputedStyle(s); ruler.font = `${c.fontStyle} ${c.fontSize} ${c.fontFamily}`; s.style.width = Math.ceil(ruler.measureText(s.selectedOptions[0].textContent).width * (1 + (parseFloat(c.letterSpacing) || 0) / parseFloat(c.fontSize) * 1.6)) + 40 + 'px'; }); }
let timer = 0;
function stop() { const was = timer; clearInterval(timer); timer = 0; if (was) link(); $('play').setAttribute('aria-pressed', 'false'); $('play').textContent = 'Recorrer el año'; }
/** Marks glide between months only where the device keeps up; otherwise they change at once. */
function pace() {
  let n = 0; const t0 = performance.now();
  const f = (t) => { n++; if (t - t0 < 800) requestAnimationFrame(f); else if (!document.hidden && n / (t - t0) < .025) document.body.classList.add('calm'); };
  requestAnimationFrame(f);
}
$('play').onclick = () => {
  if (timer) return stop();
  $('play').setAttribute('aria-pressed', 'true'); $('play').textContent = 'Detener';
  const step = () => { S.t = (S.t + 1) % 12; time(); pace(); }; timer = setInterval(step, 1500); step();
};
function time() { if (S.cmp !== 'estado') S.cmp = 'estado'; refresh(); }
function choose(i) { if (i === S.r) return; S.r = i; S.vs = -1; S.pin = false; if (S.ord === 'par') S.lens = null; refresh(); }
sel.onchange = () => choose(+sel.value);
$('modo').onchange = (e) => { stop(); S.cmp = e.target.value; if (S.cmp !== 'estado') S.t = -1; S.lens = null; refresh(); };
$('lejos').onchange = (e) => { S.far = +e.target.value; refresh(); };
ord.onchange = () => { S.ord = ord.value; S.lens = null; refresh(); };
$('kfam').oninput = (e) => { S.k = +e.target.value; refresh(); };
$('lens').oninput = (e) => { S.lens = +e.target.value; drawLens(); marks(); };

function hover(i) { if (i === hov) return; hov = i; marks(); }
function pick(svg, where) {
  const find = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); let b = -1, bd = e.pointerType === 'touch' ? 26 : 14; bd *= svg === swarm ? 1 : MW / svg.getBoundingClientRect().width; for (let i = 0; i < N; i++) { const q = where(i); if (!q) continue; const d = Math.hypot(p.x - q[0], p.y - q[1]); if (d < bd) { bd = d; b = i; } } return b; };
  svg.addEventListener('pointermove', (e) => hover(find(e)));
  svg.addEventListener('pointerleave', () => hover(-1));
  svg.addEventListener('click', (e) => { const i = find(e); if (i >= 0) choose(i); });
}
pick($('map'), (i) => [R[i].x, R[i].y]); pick(swarm, (i) => pos[i]);

$('table').parentNode.addEventListener('toggle', () => { if ($('table').parentNode.open) table(); });

/* ---------- ways in ---------- */
const WAYS = [
  {q: '¿Qué comparten la Patagonia central y el mar del Norte?', s: {r: 'patag-centro'}, vs: 'norte'},
  {q: 'El mismo año, a seis meses de distancia: Madeira y Rapa Nui', s: {r: 'i-madeira', cmp: 'fase'}, vs: 'm-rapanui'},
  {q: 'Vecinos que no se parecen: el mar Negro y el Egeo', s: {r: 'negro', far: 0, ord: '1'}, vs: 'egeo'},
  {q: '¿A quién se parece Juan Fernández en agosto?', s: {r: 'm-juanfernandez', t: 7}},
  {q: 'Regiones que cambian de familia durante el año', s: {r: 'i-azores', t: 1, ord: 'fam'}}
];
WAYS.filter((w) => w.s.r in ID).forEach((w) => { html('button', {type: 'button'}, $('paths'), w.q).onclick = () => { stop(); Object.assign(S, {cmp: 'estado', t: -1, far: 3000, ord: 'par', vs: -1, pin: false, lens: null}, w.s, {r: ID[w.s.r]}); if (w.vs in ID) { S.vs = ID[w.vs]; S.pin = true; } refresh(); }; });

/* ---------- everything ---------- */
function scale() {
  const s = $('scale'); s.replaceChildren(); s.classList.toggle('wide', S.ord === 'fam'); const bar = (a, b) => { s.append(a); html('i', {style: `background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map((x) => ramp(S.ord === 'par' ? 1 - x : x)).join()})`}, s); s.append(b); };
  $('familybox').hidden = S.ord !== 'fam';
  if (S.ord === 'par') bar('parecida', 'distinta');
  else if (S.ord !== 'fam') bar(val(+S.ord, inv(+S.ord, RANGE[+S.ord][0])), val(+S.ord, inv(+S.ord, RANGE[+S.ord][1])));
  else {
    $('kout').textContent = S.k + ' familias'; const moved = S.t < 0 ? 0 : R.filter((_, i) => { const a = near(A[i], S.k), b = family(i); return a >= 0 && b >= 0 && a !== b; }).length;
    const ul = html('span', {class: 'famkey'}, s);
    D.fam[S.k].c.forEach((_, f) => { const e = html('span', {}, ul); html('i', {style: `background:${ramp(f / (S.k - 1))}`}, e); html('b', {}, e, 'ABCDEF'[f]); e.append(' ' + traits(f)); });
    if (S.t >= 0) html('span', {}, s, `En ${MES[S.t]}, ${moved} regiones están en una familia distinta de la de su promedio anual.`);
  }
}
$('sigma').textContent = 'En este atlas, una desviación equivale a ' + VARS.map((q, v) => D.log[v] ? `un factor ${num(10 ** D.scl[v], 1)} en ${q.n.toLowerCase()}` : `${num(D.scl[v], 1)}${q.u ? ' ' + q.u : ''} en ${q.n.toLowerCase()}`).join(', ') + '.';
const best = Object.entries(D.fam).map(([k, f]) => `${k} familias: ${num(f.s, 2)}`).join('; ');
$('silh').textContent = `La separación entre familias es débil o moderada (índice de silueta, de −1 a 1: ${best}). El océano cambia de forma gradual: los límites entre familias son una ayuda para mirar, no fronteras naturales.`;
const url = () => history.replaceState(null, '', '#' + new URLSearchParams({r: R[S.r].id, por: S.cmp, mes: S.t + 1, km: S.far, orden: S.ord, ...(S.pin && {con: R[S.vs].id})}));
let later = 0;
/** Writing the address forces a layout, so it waits for a pause and skips the running year. */
const link = () => { clearTimeout(later); if (!timer) later = setTimeout(url, 250); };
const shown = {pair: '', said: ''};
function refresh() {
  solve(); if (S.t >= 0 && S.cmp !== 'estado') S.t = -1;
  sel.value = S.r; $('modo').value = S.cmp; $('lejos').value = S.far; ord.value = S.ord;
  document.querySelector(`#months input[value="${S.t}"]`).checked = true;
  const said = [S.r, S.cmp, S.far, innerWidth].join();
  if (said !== shown.said) { shown.said = said; fit(); }
  $('a').textContent = a_(S.r).slice(0, a_(S.r).length - R[S.r].n.length).trim(); scale(); drawSwarm(); drawLens();
  const key = [S.r, S.vs, S.cmp, S.on].join(); // months only move a marker: the fingerprint stays
  if (key !== shown.pair) { feet(); }
  threads(); marks(); kin();
  if (key !== shown.pair) pair(); else { crosses(); orbit(); link(); }
  shown.pair = key;
  $('live').textContent = `${R[S.r].n}, ${S.cmp === 'estado' ? when() : 'ciclo estacional'}. ${K.length ? 'La menos distinta: ' + R[K[0]].n + '.' : 'Sin regiones comparables.'}`;
}
function restore(jump) { // a shared link restores the view
  const q = new URLSearchParams(location.hash.slice(1)); if (!(q.get('r') in ID)) return false;
  Object.assign(S, {r: ID[q.get('r')], cmp: 'estado', t: -1, far: 3000, ord: 'par', vs: -1, pin: false, lens: null});
  if (['estado', 'ciclo', 'fase'].includes(q.get('por'))) S.cmp = q.get('por');
  const m = +q.get('mes') - 1; if (m >= -1 && m < 12 && Number.isInteger(m)) S.t = m;
  if (['0', '1000', '3000', '6000', '10000'].includes(q.get('km'))) S.far = +q.get('km');
  if (['par', 'fam', '0', '1', '2', '3', '4', '5'].includes(q.get('orden'))) S.ord = q.get('orden');
  if (q.get('con') in ID && q.get('con') !== q.get('r')) { S.vs = ID[q.get('con')]; S.pin = true; }
  if (jump) requestAnimationFrame(() => $('mapa').scrollIntoView());
  return true;
}
restore(true);
addEventListener('hashchange', () => { if (restore(false)) { stop(); refresh(); } });
if (location.hash.includes('r=')) ready = true;
refresh(); ready = true;
const center = () => { const b = $('mapscroll'); if (b.scrollWidth > b.clientWidth) b.scrollTo({left: R[S.r].x / MW * b.scrollWidth - b.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth'}); };
center(); sel.addEventListener('change', center);
let wait = 0, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(wait); wait = setTimeout(() => { swarmBox = null; fit(); drawSwarm(); drawLens(); names(); }, 120); });
document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
(window.requestIdleCallback || setTimeout)(async () => { try { CELLS = await (await fetch('datos/huellas.json')).json(); feet(); } catch (e) { /* the atlas works without footprints */ } });
})();
