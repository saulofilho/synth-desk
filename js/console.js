/* SYNTH DESK · the console
   A grey mixing console from the eighties, drawn in ink: grained plates in a dark chassis, knurled knobs lit from the left,
   faders in slots, hard contact shadows that fade into a halftone screen, red LED digits and a VU meter. The
   parts come from the console of Spectral Relief, the same author's sibling project.
   It owns no state: every knob, fader and key drives the plain HTML control it stands for (under "Precise controls")
   and follows it back, so both stay in step. */
(() => {
"use strict";
const host = document.getElementById("console");
if (!host) return;
const INK = "#1F2023", FACE = "#BEBEB9", PAPER = "#DAD9D3";
const RED = "#B23A2E", MUSTARD = "#D09A34", BLUE = "#3E627F", LAMP = "#EBB548", WINDOW = "#EFDFAE";   // painted caps, lamps, backlit windows
const LED = "#FF3A2B", LED_OFF = "#4A1A16", GLASS = "#190C0B";
// a page without the controls (tools/share-card.html) still gets the drawing
const STUB = { value: 80, min: 0, max: 100, options: [], addEventListener() {}, dispatchEvent() {}, click() {}, getAttribute() { return null; } };
const $ = id => document.getElementById(id) || STUB;

/* ---------- projection ----------
   Parts are drawn in panel coordinates; a gently sheared matrix lays the panel down in
   perspective. Height is a fixed screen direction; m is that direction in panel coordinates, so
   lifting a point by z is p + m·z and an extruded part is the hull of its base and its top. */
const MX = { a: 1, b: 0.05, c: -0.26, d: 0.82 };
const NS = [-0.1, -0.72];
const det = MX.a * MX.d - MX.b * MX.c;
const m = [(MX.d * NS[0] - MX.c * NS[1]) / det, (-MX.b * NS[0] + MX.a * NS[1]) / det];
const mh = (() => { const l = Math.hypot(m[0], m[1]); return [m[0] / l, m[1] / l]; })();
const S = [0.85, 0.32];                          // light from the left: shadows fall right
const L = (() => { const v = [-0.8, 0.6], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; })();
const AL = Math.atan2(L[1], L[0]);

const f = n => Math.round(n * 10) / 10;
const P = pts => "M" + pts.map(p => f(p[0]) + " " + f(p[1])).join("L") + "Z";
const path = (pts, fill, stroke, w) =>
  `<path d="${P(pts)}" fill="${fill || "none"}"${stroke ? ` stroke="${stroke}" stroke-width="${w || 1.5}" stroke-linejoin="round"` : ""}/>`;
const ln = (p, q, col, w) =>
  `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const circ = (c, r, n = 44) => { const o = []; for (let i = 0; i < n; i++) o.push(polar(c, r, i / n * Math.PI * 2)); return o; };
const arc = (c, r, a0, a1, n = 14) => { const o = []; for (let i = 0; i <= n; i++) o.push(polar(c, r, a0 + (a1 - a0) * i / n)); return o; };
let FLAT = false;                                // true while a part is drawn as seen from straight above, for the 3D version
const lp = (p, z) => FLAT ? p : [p[0] + m[0] * z, p[1] + m[1] * z];
const lift = (pts, z) => pts.map(p => lp(p, z));
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return lo.concat(up);
}
const prism = (sh, z0, z1) => hull(lift(sh, z0).concat(lift(sh, z1)));
const cast = (sh, z, k = 1) => hull(sh.concat(sh.map(p => [p[0] + S[0] * z * k, p[1] + S[1] * z * k])));
const visible = a => -(Math.cos(a) * mh[0] + Math.sin(a) * mh[1]);
const lightOn = a => Math.cos(a) * L[0] + Math.sin(a) * L[1];
// shadows: a short solid core at the foot, then a long fade in the halftone screen
const shadows = (sh, z) => ({ core: P(cast(sh, z, 0.28)), long: P(cast(sh, z, 1)) });

/* ---------- printed (static) parts ---------- */
let ST = "";
const T = (x, y, s, size = 18, anchor = "middle", fill, cls) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${anchor}"${fill ? ` fill="${fill}"` : ""}${cls ? ` class="${cls}"` : ""}>${s}</text>`;
const mono = (x, y, s, size = 10, anchor = "start") => T(x, y, s, size, anchor, null, "mono");
const tw = (s, size) => s.length * size * 0.5;
function lineLabel(x0, x1, y, s, size = 21, sub) {
  const mid = (x0 + x1) / 2, w = tw(s, size) / 2 + 12;
  ST += ln([x0, y], [mid - w, y], INK, 2.4) + ln([mid + w, y], [x1, y], INK, 2.4) + T(mid, y + size * 0.36, s, size);
  ST += ln([x0, y - 4], [x0, y + 4], INK, 2.4) + ln([x1, y - 4], [x1, y + 4], INK, 2.4);
  if (sub) ST += mono(x1, y + 17, sub, 10, "end");
}
function panel(x0, y0, x1, y1, tag) {
  ST += path(rect(x0, y0, x1 - x0, y1 - y0), FACE, INK, 2.2);
  ST += `<path d="${P(rect(x0, y0, x1 - x0, y1 - y0))}" fill="url(#ht-face)" mask="url(#m-face)"/>`;    // tone darkens down the plate
  ST += path(rect(x0 + 7, y0 + 7, x1 - x0 - 14, y1 - y0 - 14), "none", INK, 0.7);
  if (tag) ST += mono(x0 + 32, y1 - 14, tag, 9);
  return { x0, y0, x1, y1 };
}
function scale(c, r, a0, a1, labels, n = 20) {
  const every = n / (labels.length - 1);
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, major = i % every === 0;
    ST += ln(polar(c, r, a), polar(c, r + (major ? 9 : 4), a), INK, major ? 1.9 : 1);
  }
  ST += path(arc(c, r - 2.5, a0, a1, 30).concat(arc(c, r - 2.5, a1, a0, 30)), "none", INK, 0.8);
  labels.forEach((s, i) => {
    if (!s) return;
    const a = a0 + (a1 - a0) * i / (labels.length - 1), p = polar(c, r + 20, a);
    ST += T(p[0], p[1] + 4.5, s, 12.5);
  });
}
/* ---------- parts ---------- */
const comps = [];
const add = c => { c.i = comps.length; comps.push(c); return c; };
function update(c) {
  if (!c.g) return;
  c.g.innerHTML = c.render();
  if (c.shCore) { const s = c.shadow(); c.shCore.setAttribute("d", s.core); c.shLong.setAttribute("d", s.long); }
}

// a lit, knurled cylinder from z0 to z1: dark body, a paper band where the light falls, ridges across it
function cylinder(c, r, z0, z1, rot, ridges) {
  let s = path(prism(circ(c, r), z0, z1), INK);
  const b0 = AL - 0.5, b1 = AL + 0.12;
  const band = arc(c, r * 0.985, b0, b1, 10).map(p => lp(p, z0 + 1.5)).concat(arc(c, r * 0.985, b1, b0, 10).map(p => lp(p, z1 - 1.5)));
  s += path(band, PAPER);
  for (let i = 0; i < ridges; i++) {
    const a = rot + i * 2 * Math.PI / ridges, d = ((a - b0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const p = polar(c, r * 0.99, a);
    if (d < b1 - b0) s += ln(lp(p, z0 + 1.5), lp(p, z1 - 1.5), INK, 1.3);
    else if (visible(a) > 0.1 && lightOn(a) > -0.1) s += ln(lp(p, z0 + (z1 - z0) * 0.5), lp(p, z1 - 2), PAPER, 0.8);
  }
  if (ridges && visible(rot) > 0.15) { const p = polar(c, r * 0.99, rot); s += ln(lp(p, z0 + 2), lp(p, z1 - 1), PAPER, 2.4); }  // index stripe down the side
  return s;
}

function Knob(o) {
  const k = add(Object.assign({ t: "knob", solid: true, r: 24, h: 34, z0: 0, ridges: 24,
    mode: "range", v: 0.5, a0: 0.75 * Math.PI, a1: 2.25 * Math.PI, rot: -Math.PI / 2, acc: 0, skirt: null }, o));
  const setRot = () => { k.rot = k.mode === "range" ? k.a0 + k.v * (k.a1 - k.a0) : k.angles[k.idx]; };
  setRot();
  k.render = () => {
    const c = [k.x, k.y]; let s = "", z = k.z0;
    if (k.skirt) {
      const sk = circ(c, k.skirt.r);
      s += cylinder(c, k.skirt.r, z, z + k.skirt.h, 0, 0) + path(lift(sk, z + k.skirt.h), FACE, INK, 1.8);
      s += path(lift(circ(c, k.skirt.r - 5), z + k.skirt.h), "none", INK, 0.8);
      s += ln(lp(polar(c, k.r + 3, k.rot), z + k.skirt.h), lp(polar(c, k.skirt.r * 0.97, k.rot), z + k.skirt.h), INK, 3.6);
      z += k.skirt.h;
    }
    s += cylinder(c, k.r, z, z + k.h, k.rot, k.ridges);
    const top = z + k.h;
    s += path(lift(circ(c, k.r), top), k.cap || FACE, INK, 2);
    s += path(lift(circ(c, k.r * 0.7), top), "none", INK, 0.9);
    for (let i = 0; i < k.ridges; i += 2) {
      const a = k.rot + i * 2 * Math.PI / k.ridges;
      s += ln(lp(polar(c, k.r * 0.84, a), top), lp(polar(c, k.r * 0.99, a), top), INK, 1);
    }
    s += ln(lp(polar(c, k.r * 0.1, k.rot), top), lp(polar(c, k.r * 0.92, k.rot), top), INK, 3.6);
    return s;
  };
  k.shadow = () => shadows(circ([k.x, k.y], k.skirt ? k.skirt.r : k.r, 28), k.z0 + k.h + (k.skirt ? k.skirt.h : 0));
  k.turn = d => {
    if (k.mode === "range") { k.v = Math.min(1, Math.max(0, k.v + d * 0.004)); k.onChange && k.onChange(k.v); }
    else {
      k.acc += d;
      while (Math.abs(k.acc) > 26) {
        const s = Math.sign(k.acc); k.acc -= s * 26;
        const ni = Math.min(k.angles.length - 1, Math.max(0, k.idx + s));
        if (ni !== k.idx) { k.idx = ni; k.onChange && k.onChange(k.idx); }
      }
    }
    setRot(); update(k);
  };
  k.set = v => { if (k.mode === "range") k.v = v; else k.idx = v; setRot(); update(k); };
  return k;
}

function Key(o) {      // square legend key with chamfered cap; lit keys glow and sit lower
  const k = add(Object.assign({ t: "key", solid: true, z: 14, w: 118, h: 50, lit: false, down: false }, o));
  const zh = () => k.down ? 4 : k.lit ? k.z * 0.45 : k.z;
  k.render = () => {
    const h = zh(), sh = rect(k.x, k.y, k.w, k.h), inner = rect(k.x + 7, k.y + 7, k.w - 14, k.h - 14);
    let s = path(prism(sh, 0, h), INK);
    s += path([lp(sh[3], 1.5), lp(sh[0], 1.5), lp(sh[0], h - 1), lp(sh[3], h - 1)], PAPER);     // lit left side
    s += path(lift(sh, h), k.lit ? k.lamp || LAMP : FACE, INK, 2);
    s += path(lift(inner, h), k.lit ? k.lamp || LAMP : PAPER, INK, 1);
    sh.forEach((p, i) => s += ln(lp(p, h), lp(inner[i], h), INK, 0.9));
    const c = lp([k.x + k.w / 2, k.y + k.h / 2 + 6.5], h);
    s += T(c[0], c[1], k.label, 18, "middle", k.lit && k.lamp ? PAPER : INK);
    return s;
  };
  k.shadow = () => shadows(rect(k.x, k.y, k.w, k.h), zh());
  k.press = () => { k.down = true; update(k); };
  k.release = () => { k.down = false; update(k); };
  return k;
}

function Screw(o) {
  const s = add(Object.assign({ t: "screw", solid: true, r: 8.5, rot: Math.random() * 0.6 }, o));
  s.render = () => {
    const c = [s.x, s.y], z = 2.5;
    let o2 = path(prism(circ(c, s.r, 30), 0, z), INK) + path(lift(circ(c, s.r, 30), z), FACE, INK, 1.9);
    o2 += path(lift(circ(c, s.r * 0.68, 24), z), "none", INK, 0.9);
    for (const a of [s.rot, s.rot + Math.PI / 2]) o2 += ln(lp(polar(c, s.r * 0.6, a), z), lp(polar(c, s.r * 0.6, a + Math.PI), z), INK, s.r * 0.36);
    return o2;
  };
  s.shadow = () => shadows(circ([s.x, s.y], s.r, 16), 4);
  s.click = () => { s.rot += Math.PI / 6; update(s); };
  return s;
}
const joins = [];
function plate(x, y) {
  joins.push([x, y]);
  ST += path(hull(circ([x - 20, y], 15, 24).concat(circ([x + 20, y], 15, 24))), FACE, INK, 2);
  Screw({ x: x - 20, y, r: 9.5 }); Screw({ x: x + 20, y, r: 9.5 });
}

function Led(o) {
  const l = add(Object.assign({ t: "led", solid: true, r: 6, lit: false }, o));
  l.render = () => {
    const c = [l.x, l.y];
    let s = path(circ(c, l.r + 4), FACE, INK, 1.2) + path(prism(circ(c, l.r), 0, 5), INK);
    s += path(lift(circ(c, l.r), 5), l.lit ? LED : PAPER, INK, 1.4);
    s += path(lift(circ([l.x - 2, l.y - 2], 1.8, 8), 5), l.lit ? PAPER : INK);
    return s;
  };
  l.shadow = () => shadows(circ([l.x, l.y], l.r, 12), 5);
  return l;
}

function Meter(o) {    // VU meter: raised bezel, paper window, arc scale; the needle moves in its own layer
  const v = add(Object.assign({ t: "meter", solid: true, z: 7, a0: -0.8 * Math.PI, a1: -0.2 * Math.PI }, o));
  v.pivot = [v.x + v.w / 2, v.y + v.h - 18];
  v.R = v.h * 0.62;
  v.render = () => {
    const sh = rect(v.x, v.y, v.w, v.h), z = v.z, win = rect(v.x + 12, v.y + 12, v.w - 24, v.h - 24);
    let s = path(prism(sh, 0, z), INK) + path([lp(sh[3], 1), lp(sh[0], 1), lp(sh[0], z - 1), lp(sh[3], z - 1)], PAPER);
    s += path(lift(sh, z), FACE, INK, 2) + path(lift(win, z), WINDOW, INK, 1.4);
    s += `<path d="${P(lift([win[0], win[1], [win[1][0] - 6, win[1][1] + 6], [win[0][0] + 6, win[0][1] + 6], [win[3][0] + 6, win[3][1] - 6], win[3]], z))}" fill="url(#ht-dense)"/>`;
    const c = v.pivot, n = 24;
    for (let i = 0; i <= n; i++) {
      const a = v.a0 + (v.a1 - v.a0) * i / n, major = i % 4 === 0;
      s += ln(lp(polar(c, v.R, a), z), lp(polar(c, v.R + (major ? 10 : 5), a), z), INK, major ? 1.8 : 1);
    }
    const hot = v.a0 + (v.a1 - v.a0) * 0.72;
    s += path(lift(arc(c, v.R - 2, hot, v.a1, 10).concat(arc(c, v.R - 7, v.a1, hot, 10)), z), INK);
    s += path(lift(arc(c, v.R - 2, v.a0, hot, 20).concat(arc(c, v.R - 3, hot, v.a0, 20)), z), INK);
    ["-20", "-10", "-5", "0", "+3"].forEach((t, i) => { const a = v.a0 + (v.a1 - v.a0) * [0, 0.28, 0.5, 0.72, 1][i], p = lp(polar(c, v.R + 20, a), z); s += T(p[0], p[1] + 4, t, 12); });
    const q = lp([c[0], c[1] - v.R * 0.45], z); s += T(q[0], q[1], "VU", 17);
    const q2 = lp([c[0], c[1] - v.R * 0.45 + 13], z); s += mono(q2[0], q2[1], "HEADPHONES", 8, "middle");
    return s;
  };
  v.shadow = () => shadows(rect(v.x, v.y, v.w, v.h), v.z);
  v.needle = t => {
    const a = v.a0 + (v.a1 - v.a0) * t, c = v.pivot, z = v.z;
    return ln(lp(polar(c, 6, a + Math.PI), z), lp(polar(c, v.R + 4, a), z), INK, 2) + path(lift(circ(c, 7, 16), z), INK);
  };
  return v;
}

function Slot(o) {      // recessed legend window: dark when off (with the off legend, if it has one), paper with legend when lit
  const s = add(Object.assign({ t: "slot", flat: true, on: false }, o));
  s.render = () => {
    const r = rect(s.x, s.y, s.w, s.h);
    if (!s.on) return path(r, INK, INK, 2) + ln([s.x + 4, s.y + s.h - 4], [s.x + s.w - 4, s.y + s.h - 4], PAPER, 1)
      + ln([s.x + s.w - 4, s.y + 5], [s.x + s.w - 4, s.y + s.h - 4], PAPER, 0.7)
      + (s.off ? T(s.x + s.w / 2, s.y + s.h / 2 + 6, s.off, s.size || Math.min(17, s.h * 0.48), "middle", PAPER) : "");
    return path(r, WINDOW, INK, 2.2) + `<path d="${P([[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w - 4, s.y + 4], [s.x + 4, s.y + 4], [s.x + 4, s.y + s.h - 4], [s.x, s.y + s.h]])}" fill="${INK}"/>`
      + T(s.x + s.w / 2 + 2, s.y + s.h / 2 + 6.5, s.legend, s.size || Math.min(19, s.h * 0.52));
  };
  return s;
}

const SEG = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc",
  "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "" };
function seg7(x, y, w, h, ch, dp) {
  const t = w * 0.2, g = t * 0.2, L0 = x + t / 2, R0 = x + w - t / 2, T0 = y + t / 2, M0 = y + h / 2, B0 = y + h - t / 2;
  const sk = p => [p[0] + (y + h - p[1]) * 0.11, p[1]];
  const H = (xa, xb, yc) => [[xa + g, yc], [xa + g + t / 2, yc - t / 2], [xb - g - t / 2, yc - t / 2], [xb - g, yc], [xb - g - t / 2, yc + t / 2], [xa + g + t / 2, yc + t / 2]].map(sk);
  const V = (ya, yb, xc) => [[xc, ya + g], [xc + t / 2, ya + g + t / 2], [xc + t / 2, yb - g - t / 2], [xc, yb - g], [xc - t / 2, yb - g - t / 2], [xc - t / 2, ya + g + t / 2]].map(sk);
  const segs = { a: H(L0, R0, T0), g: H(L0, R0, M0), d: H(L0, R0, B0), f: V(T0, M0, L0), b: V(T0, M0, R0), e: V(M0, B0, L0), c: V(M0, B0, R0) };
  const on = SEG[ch] || "";
  let s = "";
  for (const k in segs) s += on.includes(k) ? path(segs[k], LED, LED, 0.6) : path(segs[k], "none", LED_OFF, 0.8);
  if (dp) s += path(circ(sk([x + w + t * 0.9, B0]), t * 0.55, 10), LED);
  return s;
}
function Display(o) {   // recessed window: bevelled frame, shaded inner walls, outlined segments
  const d = add(Object.assign({ t: "display", flat: true, n: 5, dw: 26, dh: 42, val: "" }, o));
  d.gap = d.dw * 0.32; d.W = 36 + d.n * d.dw + (d.n - 1) * d.gap; d.H = d.dh + 30;
  d.render = () => {
    const { x, y, W, H } = d, i = 9;
    let s = path(rect(x, y, W, H), FACE, INK, 2.6) + path(rect(x + i, y + i, W - 2 * i, H - 2 * i), GLASS, INK, 1.2);
    [[x, y, i, i], [x + W, y, -i, i], [x, y + H, i, -i], [x + W, y + H, -i, -i]].forEach(q => s += ln([q[0], q[1]], [q[0] + q[2], q[1] + q[3]], INK, 1));
    s += `<path d="${P([[x + i, y + i], [x + W - i, y + i], [x + W - i - 5, y + i + 5], [x + i + 5, y + i + 5], [x + i + 5, y + H - i - 5], [x + i, y + H - i]])}" fill="url(#ht-dense)"/>`;
    const chars = [];
    for (const ch of d.val) ch === "." && chars.length ? chars[chars.length - 1].dp = true : chars.push({ ch, dp: false });
    while (chars.length < d.n) chars.unshift({ ch: " ", dp: false });
    chars.slice(-d.n).forEach((c, k) => { s += seg7(x + 19 + k * (d.dw + d.gap), y + 15, d.dw, d.dh, c.ch, c.dp); });
    return s;
  };
  d.show = v => { if (v !== d.val) { d.val = v; update(d); } };
  return d;
}

function key(x, y, label, act, litFn) {
  const k = Key({ x, y, label });
  k.click = () => act();
  k.litFn = litFn;
  return k;
}

function Fader(o) {    // a cap that slides in a slot; the slot and its scale are printed on the plate
  const d = add(Object.assign({ t: "fader", solid: true, z: 18, cw: 46, ch: 58, v: 0.8 }, o));
  const cy = () => d.y1 - d.v * (d.y1 - d.y0);
  const cap = () => rect(d.x - d.cw / 2, cy() - d.ch / 2, d.cw, d.ch);
  d.y = (d.y0 + d.y1) / 2;
  ST += path(rect(d.x - 5, d.y0 - 20, 10, d.y1 - d.y0 + 40), INK, INK, 1.4) + ln([d.x + 3, d.y0 - 14], [d.x + 3, d.y1 + 14], PAPER, 0.8);
  for (let i = 0; i <= 10; i++) {
    const y = d.y1 - i / 10 * (d.y1 - d.y0), major = i % 2 === 0;
    ST += ln([d.x - (major ? 46 : 40), y], [d.x - 30, y], INK, i === 8 ? 3.2 : major ? 1.8 : 1);
    if (major) ST += T(d.x - 52, y + 4.5, String(i), 12.5, "end");
  }
  d.render = () => {
    const sh = cap(), z = d.z, y = cy();
    let s = path(prism(sh, 0, z), INK) + path([lp(sh[3], 1.5), lp(sh[0], 1.5), lp(sh[0], z - 1), lp(sh[3], z - 1)], PAPER);
    s += path(lift(sh, z), d.cap || FACE, INK, 2);
    for (const k of [-21, -15, -9, 9, 15, 21]) s += ln(lp([d.x - d.cw / 2 + 5, y + k], z), lp([d.x + d.cw / 2 - 5, y + k], z), INK, 1.1);
    return s + ln(lp([d.x - d.cw / 2, y], z), lp([d.x + d.cw / 2, y], z), INK, 4.6);
  };
  d.shadow = () => shadows(cap(), d.z);
  d.slide = px => { d.v = Math.min(1, Math.max(0, d.v - px / (d.y1 - d.y0))); d.onChange && d.onChange(d.v); update(d); };
  d.set = v => { d.v = v; update(d); };
  return d;
}

/* ---------- binding to the HTML controls ---------- */
const fire = el => el.dispatchEvent(new Event("input", { bubbles: true }));
function bind(id, part) {
  const el = $(id), lo = +el.min, hi = +el.max, norm = () => (+el.value - lo) / (hi - lo);
  part.set(norm());
  part.onChange = v => { el.value = lo + v * (hi - lo); fire(el); };
  el.addEventListener("input", () => { const v = norm(); if (Math.abs(v - part.v) > 0.006) part.set(v); });
  return part;
}

/* ---------- layout (panel units) ---------- */
const W = 1600, H = 840;
const CH = rect(-16, -16, W + 32, H + 32);
const chassis = `<path d="${P(cast(CH, 18, 1))}" fill="url(#ht-shadow)"/>` + path(prism(CH, -18, 0), INK) + path(CH, INK, INK, 2);
const panels = [panel(0, 0, 1130, 610, "SD-01"), panel(1138, 0, W, 610, "SD-02"), panel(0, 618, 620, H, "SD-03"), panel(628, 618, W, H, "SD-04")];
panels.forEach(p => [[p.x0 + 18, p.y0 + 18], [p.x1 - 18, p.y0 + 18], [p.x0 + 18, p.y1 - 18], [p.x1 - 18, p.y1 - 18]]
    .forEach(([x, y]) => Screw({ x, y })));

const press = id => () => $(id).click();
const pressed = id => () => $(id).getAttribute("aria-pressed") === "true";
let st = { on: false, level: 0, heard: [], recipe: null, sound: null, bpm: { fm1: 120, td3: 114, volca: 126 }, lock: {}, sounds: [] };

/* mixer: one strip per synth and guitar, then the master */
lineLabel(40, 1090, 40, "MIXER", 21);
const strips = [["fm1", "FM-1"], ["td3", "TD-3"], ["volca", "VOLCA"], ["mono", "MONOTRON"], ["pink", "PINK"], ["beat", "BEAT"], ["burst", "SUNBURST"], ["black", "BLACK"], ["purple", "PURPLE"], ["bass", "BASS"]].map(([id, name], i) => {
  const x = 64 + i * 96;
  if (i) ST += ln([x - 48, 78], [x - 48, 572], INK, i === 6 ? 2.4 : 0.8);     // the guitars start at a thicker line
  const lamp = Slot({ x: x - 43, y: 72, w: 86, size: 14.5, h: 34, legend: name, off: name });
  bind("tone-" + id, Knob({ x, y: 190, r: 24, h: 34, cap: BLUE }));
  scale([x, 190], 33, 0.75 * Math.PI, 2.25 * Math.PI, ["", "", "", "", ""]);
  ST += T(x, 258, "TONE", 14);
  const mute = key(x - 39, 276, "MUTE", press("mute-" + id), pressed("mute-" + id)); mute.lamp = RED; mute.w = 78; mute.h = 44;
  bind("vol-" + id, Fader({ x: x + 20, y0: 378, y1: 544, cw: 38 }));
  return { id, lamp };
});
const MXC = 1046;
ST += ln([MXC - 73, 78], [MXC - 73, 572], INK, 2.4);
const mLamp = Slot({ x: MXC - 58, y: 72, w: 116, h: 34, legend: "MASTER", off: "MASTER" });
const sig = Led({ x: MXC, y: 196, r: 10 });
ST += T(MXC, 258, "SIGNAL", 14) + mono(MXC, 300, "8 = UNITY", 10, "middle");
bind("vol-master", Fader({ x: MXC + 14, y0: 378, y1: 544, cw: 56, cap: RED }));

/* monitor */
lineLabel(1172, 1566, 40, "MONITOR", 21);
const meter = Meter({ x: 1219, y: 70, w: 300, h: 200 });
const clocks = [["fm1", "FM-1"], ["td3", "TD-3"], ["volca", "VOLCA"]].map(([id, name], i) => {
  const x = 1166 + i * 146;
  ST += T(x + 2, 330, name + " BPM", 13, "start");
  return { id, d: Display({ x, y: 338, n: 3, dw: 20, dh: 34 }), s: Slot({ x, y: 412, w: 109, h: 28, legend: "LOCKED", off: "OWN CLOCK" }) };
});
const wide = (k, w, h) => { k.w = w; k.h = h; return k; };
wide(key(1170, 498, "LISTEN", press("b-audio"), pressed("b-audio")), 190, 54);
wide(key(1378, 498, "RIBBON", press("b-ribbon"), pressed("b-ribbon")), 190, 54);

/* patch */
lineLabel(40, 580, 658, "PATCH", 21);
[["pc", "COMPUTER", "USB FOR EVERYONE"], ["sync", "SYNC", "NO COMPUTER"], ["filter", "FILTER", "BORROWED FILTERS"], ["none", "UNPATCH", "EMPTY DESK"]].forEach(([id, label, sub], i) => {
  const x = 32 + i * 142;
  wide(key(x, 704, label, press("r-" + id), () => st.recipe === id && id !== "none"), 128, 56);
  ST += mono(x + 60, 788, sub, 10, "middle");
});

/* pedal sounds */
lineLabel(668, 1560, 658, "PEDAL SOUNDS", 21);
const SN = 21, sel = $("sound-sel");
const selAngles = n => Array.from({ length: n }, (_, i) => (0.75 + 1.5 * i / (n - 1)) * Math.PI);
const pick = Knob({ x: 752, y: 744, r: 28, h: 38, cap: MUSTARD, mode: "detent", idx: 0, angles: selAngles(SN) });
scale([752, 744], 38, 0.75 * Math.PI, 2.25 * Math.PI, ["1", String(SN)], SN - 1);
const num = Display({ x: 846, y: 712, n: 2, dw: 24, dh: 36 });
const title = Slot({ x: 966, y: 716, w: 400, h: 56, legend: "" });
ST += T(848, 704, "NO.", 13, "start") + T(968, 704, "SOUND", 13, "start");
wide(key(1396, 712, "PATCH IT", press("b-sound"), () => !!st.sound && st.sounds[pick.idx] && st.sounds[pick.idx].id === st.sound), 160, 58);
pick.onChange = i => { sel.value = String(i); refresh(); };

plate(1134, 300); plate(624, 730);

/* ---------- mount ---------- */
const NSV = "http://www.w3.org/2000/svg";
const dots = (id, size, r, ang = 45) =>
  `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}" patternTransform="rotate(${ang})"><circle cx="${size / 2}" cy="${size / 2}" r="${f(r)}" fill="${INK}"/></pattern>`;
const pats = dots("ht-shadow", 5.5, 1.9) + dots("ht-dense", 4, 1.5) + dots("ht-face", 6, 1.15);
const svg = document.createElementNS(NSV, "svg");
svg.setAttribute("viewBox", "-246 -40 1900 868");
svg.setAttribute("role", "img");
svg.setAttribute("aria-label", "A mixing console. Drag a fader or a knob up or down; click the keys. The same controls are listed under Precise controls.");
const faceDefs = `${pats}
  <linearGradient id="g-face" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0.35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.55"/></linearGradient>
  <mask id="m-face" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#g-face)"/></mask>`;
svg.innerHTML = `<defs>${faceDefs}
  <filter id="ink-print" color-interpolation-filters="sRGB" x="-3%" y="-3%" width="106%" height="106%">
    <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="1" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -10.6" result="speck"/>
    <feComposite in="d" in2="speck" operator="out" result="worn"/>
    <feColorMatrix in="g" type="matrix" values="0 4 0 0 -1.45  0 4 0 0 -1.45  0 4 0 0 -1.45  0 0 0 0 0.13" result="grain"/>
    <feComposite in="grain" in2="worn" operator="atop"/>
  </filter></defs>
  <g transform="matrix(${MX.a} ${MX.b} ${MX.c} ${MX.d} 0 0)">${path(prism(CH, -17, 0), "#979896")}</g>
  <g filter="url(#ink-print)"><g transform="matrix(${MX.a} ${MX.b} ${MX.c} ${MX.d} 0 0)">
  <g>${chassis}</g><g class="c-static">${ST}</g><g class="c-flat"></g>
  <g class="c-sh-long" fill="url(#ht-shadow)"></g><g class="c-sh-core" fill="${INK}"></g><g class="c-solids"></g></g></g>
  <g transform="matrix(${MX.a} ${MX.b} ${MX.c} ${MX.d} 0 0)"><g class="c-needle"></g></g>`;
host.appendChild(svg);
const q = s => svg.querySelector(s);
const flatG = q(".c-flat"), longG = q(".c-sh-long"), coreG = q(".c-sh-core"), solG = q(".c-solids"), needleG = q(".c-needle");
const depth = c => { const x = c.x + (c.w || 0) / 2, y = c.y + (c.w ? c.h / 2 : 0); return -(mh[0] * x + mh[1] * y) + (c.z0 ? 0.01 : 0); };
comps.filter(c => c.flat).forEach(c => { c.g = document.createElementNS(NSV, "g"); flatG.appendChild(c.g); });
comps.filter(c => c.solid).map(c => [depth(c), c]).sort((a, b) => a[0] - b[0]).forEach(([, c]) => {
  c.shLong = document.createElementNS(NSV, "path"); longG.appendChild(c.shLong);
  c.shCore = document.createElementNS(NSV, "path"); coreG.appendChild(c.shCore);
  c.g = document.createElementNS(NSV, "g");
  if (c.turn || c.slide || c.click) { c.g.dataset.i = c.i; c.g.classList.add(c.turn || c.slide ? "c-turn" : "c-hit"); }
  solG.appendChild(c.g);
});
comps.forEach(update);

/* ---------- input ---------- */
let drag = null;
svg.addEventListener("pointerdown", e => {
  const el = e.target.closest("[data-i]"); if (!el) return;
  e.preventDefault(); svg.setPointerCapture(e.pointerId);
  const c = comps[+el.dataset.i];
  drag = { c, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
  c.press && c.press();
});
svg.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
  // the drawing is scaled down on the page; turn by screen pixels so a knob feels the same at any width
  if (drag.c.slide) drag.c.slide(dy / (svg.getBoundingClientRect().width / 1900) / MX.d);   // a fader cap stays under the finger
  else if (drag.c.turn) drag.c.turn((dx - dy) * 1.4);
});
const end = e => {
  if (!drag) return;
  const c = drag.c; c.release && c.release();
  if (e.type === "pointerup" && !drag.moved && c.click) c.click();
  drag = null; refresh();
};
svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
svg.addEventListener("wheel", e => {
  const el = e.target.closest("[data-i]"), c = el && comps[+el.dataset.i];
  if (!c || !(c.turn || c.slide)) return;
  e.preventDefault(); c.slide ? c.slide(e.deltaY * 0.25) : c.turn(-e.deltaY * 0.6);
}, { passive: false });

/* ---------- lamps and readouts follow the desk ---------- */
const light = (s, on) => { if (on !== s.on) { s.on = on; update(s); } };
function refresh() {
  if (window.SD) st = window.SD.state();
  for (const c of comps) if (c.litFn) { const l = !!c.litFn(); if (l !== c.lit) { c.lit = l; update(c); } }
  strips.forEach(s => light(s.lamp, st.heard.includes(s.id)));
  light(mLamp, st.on);
  clocks.forEach(c => { c.d.show(String(Math.round(st.bpm[c.id]))); light(c.s, !!st.lock[c.id]); });
  const i = Math.max(0, +sel.value || 0);
  if (st.sounds.length && i !== pick.idx && i < SN) pick.set(i);
  num.show(String(pick.idx + 1));
  const s = st.sounds[pick.idx], legend = s ? s.title.toUpperCase() : "";
  if (legend !== title.legend) { title.legend = legend; title.on = !!legend; update(title); }
  const lit = st.level > 0.004; if (lit !== sig.lit) { sig.lit = lit; update(sig); }
}
setInterval(refresh, 150); refresh();

// the needle runs on its own, outside the print filter, and only while the console is on screen
let onScreen = false, needle = 0, drawn = -1;
new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(host.parentElement);
(function swing() {
  requestAnimationFrame(swing);
  if (!onScreen) return;
  const lv = window.SD ? window.SD.state().level : 0, target = Math.min(1, Math.sqrt(Math.max(0, lv)) * 1.7);
  needle += (target - needle) * (target > needle ? 0.25 : 0.08);
  if (Math.abs(needle - drawn) > 0.001) { drawn = needle; needleG.innerHTML = meter.needle(needle); }
})();

/* what the 3D version (js/console3d.js) builds from: the same parts, and their artwork seen from straight above */
function flat(c) {
  const rot = c.rot; if (c.t === "knob") c.rot = 0;
  FLAT = true; const svg = c.render(); FLAT = false;
  c.rot = rot;
  const r = c.r, cy = c.t === "fader" ? c.y1 - c.v * (c.y1 - c.y0) : 0;
  const box = c.t === "knob" || c.t === "screw" ? { x: c.x - r, y: c.y - r, w: 2 * r, h: 2 * r }
    : c.t === "fader" ? { x: c.x - c.cw / 2, y: cy - c.ch / 2, w: c.cw, h: c.ch }
    : { x: c.x, y: c.y, w: c.W || c.w, h: c.H || c.h };
  return { svg, box };
}
window.CONSOLE = { W, H, comps, panels, joins, print: ST, defs: faceDefs, flat, refresh, needle: () => needle };

// on a phone the drawing scrolls sideways; the plain controls open underneath
if (matchMedia("(max-width: 700px)").matches && $("precise") !== STUB) $("precise").open = true;
})();
