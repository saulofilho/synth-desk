/* SYNTH DESK · the console in 3D
   The same console as js/console.js, as solid parts you can walk around. Nothing is described twice: the plates, legends,
   keys, displays and the meter face are the drawing's own artwork, rendered flat and laid on the solids, and every part
   moves the same component, so the drawing, the 3D and the plain controls stay in step.
   Three.js loads only when 3D is picked. */
(() => {
"use strict";
const CON = window.CONSOLE, box = document.getElementById("con3"), flatHost = document.getElementById("console");
const b2 = document.getElementById("c-2d"), b3 = document.getElementById("c-3d");
if (!CON || !box || !b2 || !b3) return;
const cv = box.querySelector("canvas"), msg = box.querySelector(".fallback");
const THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
const { W, H } = CON;
let built = false, loading = false, on3 = false, size = () => {};

const say = t => { msg.hidden = !t; msg.textContent = t || ""; };
function store(v) { try { localStorage.setItem("sd-console", v); } catch (e) { /* private window: the choice is not kept */ } }
function show(three) {
  on3 = three; box.hidden = !three; flatHost.hidden = three;
  b2.setAttribute("aria-pressed", String(!three)); b3.setAttribute("aria-pressed", String(three));
  store(three ? "3d" : "2d");
  if (!three) return;
  if (built) { size(); return; }
  if (window.THREE) { start(); return; }
  if (loading) return;
  loading = true; say("Loading the 3D…");
  const s = document.createElement("script");
  s.src = THREE_URL; s.onload = start;
  s.onerror = () => { loading = false; s.remove(); say("The 3D needs Three.js from the internet. Offline, use the drawing."); };
  document.head.appendChild(s);
}
b2.addEventListener("click", () => show(false));
b3.addEventListener("click", () => show(true));

/* an image made from SVG cannot see the page's web fonts, so they travel inside it as data */
async function fontCss() {
  const link = document.querySelector('link[href*="fonts.googleapis.com/css"]');
  if (!link) return "";
  try {
    const css = await (await fetch(link.href)).text();
    const faces = (css.match(/\/\* latin \*\/\s*@font-face\s*{[^}]*}/g) || []);
    const done = await Promise.all(faces.map(async face => {
      const url = face.match(/url\(([^)]+)\)/)[1], blob = await (await fetch(url)).blob();
      const data = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
      return face.replace(url, data);
    }));
    return done.join("");
  } catch (e) { return ""; }
}

async function start() {
  if (built) return;
  built = true; say("Loading the 3D…");
  const T = window.THREE;
  let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
  catch (e) { say("This browser could not open WebGL. Use the drawing."); return; }
  const root = getComputedStyle(document.documentElement), fam = n => root.getPropertyValue(n).trim();
  const STYLE = `<style>${await fontCss()}
    text{font-family:${fam("--display")};font-weight:700;font-stretch:72%;font-style:italic;letter-spacing:.04em}
    text:not([fill]){fill:#1F2023}
    text.mono{font-family:${fam("--mono")};font-weight:500;font-stretch:normal;font-style:normal;letter-spacing:.06em}</style>`;
  say(null);

  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  r.outputEncoding = T.sRGBEncoding;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 16 / 9, 1, 100);
  scene.add(new T.HemisphereLight(0xffffff, 0x8c8a84, 0.62));
  const sun = new T.DirectionalLight(0xfff4e2, 0.62);        // from the left, like the drawing: shadows fall right
  sun.position.set(-9, 11, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 32 });
  scene.add(sun);

  let dirty = true;
  /* ---------- artwork → texture ---------- */
  const cache = new Map();
  const grain = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const x = c.getContext("2d"), d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 26; }
    x.putImageData(d, 0, 0); return c;
  })();
  function texture(svg, b, k, grainy) {
    const id = b.w + "|" + svg;
    if (cache.has(id)) return cache.get(id);
    const p = new Promise(ok => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = Math.ceil(b.w * k); c.height = Math.ceil(b.h * k);
        const x = c.getContext("2d"); x.drawImage(img, 0, 0, c.width, c.height);
        if (grainy) { x.globalCompositeOperation = "source-atop"; x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(0, 0, c.width, c.height); }
        const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = r.capabilities.getMaxAnisotropy(); ok(t);
      };
      img.onerror = () => ok(null);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w * k}" height="${b.h * k}"><defs>${STYLE}${CON.defs}</defs>${svg}</svg>`);
    });
    cache.set(id, p); return p;
  }

  /* ---------- solids: panel units, y is height above the plates ---------- */
  const TILT = 0.13, desk = new T.Group(); desk.scale.setScalar(0.01); desk.rotation.x = TILT; scene.add(desk);
  const mat = (color, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(color).convertSRGBToLinear(), roughness: 0.62, metalness: 0.05 }, o));
  const INK = mat("#2A2B30"), FACE = mat("#BEBEB9"), WOOD = mat("#5B3A22", { roughness: 0.75 });
  const put = (mesh, x, y, z, parent) => { mesh.position.set(x - W / 2, y, z - H / 2); mesh.castShadow = mesh.receiveShadow = true; (parent || desk).add(mesh); return mesh; };
  // a block with softened edges, from the plate up to h; its origin is its centre
  function block(w, d, h, m, b = 2) {
    const s = new T.Shape(), x = w / 2 - b, y = d / 2 - b;
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: h - b, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 }); g.rotateX(-Math.PI / 2);
    return new T.Mesh(g, m);
  }
  function lay(geo, h) {          // a printed face lying on a solid
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ roughness: 0.7, transparent: true, polygonOffset: true, polygonOffsetFactor: -1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = h; m.receiveShadow = true; return m;
  }
  async function skin(mesh, c, k, glow) {
    const { svg, box: b } = CON.flat(c), want = mesh.userData.want = svg, t = await texture(svg, b, k);
    if (mesh.userData.want !== want || !t) return;             // the part changed again while the image was loading
    mesh.material.map = t;
    mesh.material.emissive.set(glow ? 0xffffff : 0x000000); mesh.material.emissiveMap = glow ? t : null; mesh.material.emissiveIntensity = glow || 0;
    mesh.material.needsUpdate = true; dirty = true;
  }

  /* chassis: a wedge, so the plates lean towards you, with wooden cheeks */
  const back = 52 + H * Math.tan(TILT);
  function wedge(x0, w, top, out, m) {
    const s = new T.Shape(), z = H / 2 + 16 + out;
    s.moveTo(-z, top); s.lineTo(z, top); s.lineTo(z, -52); s.lineTo(-z, -back); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: w - 4, bevelThickness: 2, bevelSize: 2, bevelSegments: 2 }); g.rotateY(-Math.PI / 2);
    const q = new T.Mesh(g, m); q.position.set(x0 + w - 2 - W / 2, 0, 0); q.castShadow = q.receiveShadow = true; desk.add(q);
  }
  wedge(-16, W + 32, -3, 0, INK); wedge(-52, 36, 20, 6, WOOD); wedge(W + 16, 36, 20, 6, WOOD);
  const print = await texture(CON.print, { x: 0, y: 0, w: W, h: H }, Math.min(2, r.capabilities.maxTextureSize / W), true);
  const plateMat = new T.MeshStandardMaterial({ map: print, roughness: 0.72, metalness: 0.08 });
  CON.panels.forEach(p => {
    const w = p.x1 - p.x0, h = p.y1 - p.y0;
    put(block(w, h, 4, FACE, 1), p.x0 + w / 2, -4.2, p.y0 + h / 2);
    const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.x0 + uv.getX(i) * w) / W, 1 - (p.y1 - uv.getY(i) * h) / H);
    const m = new T.Mesh(g, plateMat); m.rotation.x = -Math.PI / 2; put(m, p.x0 + w / 2, 0, p.y0 + h / 2); m.castShadow = false;
  });
  CON.joins.forEach(([x, y]) => put(block(70, 30, 2, FACE, 1), x, 0, y));

  const parts = [], pick = [];
  const own = (g, c) => { g.traverse(o => { if (o.isMesh) { o.userData.c = c; pick.push(o); } }); };
  CON.comps.forEach(c => {
    const g = new T.Group(), p = { c, g, sig: null, sync: null };
    if (c.t === "knob") {
      const s = new T.Shape(), n = 48;
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = c.r * (i % 2 ? 0.93 : 0.99) - 1.5; s[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
      const geo = new T.ExtrudeGeometry(s, { depth: c.h - 1.5, bevelThickness: 1.5, bevelSize: 1.5, bevelSegments: 2 }); geo.rotateX(-Math.PI / 2);
      const body = new T.Mesh(geo, INK), top = lay(new T.CircleGeometry(c.r * 0.96, 40), c.h + 0.3);
      body.castShadow = body.receiveShadow = true; g.add(body, top); skin(top, c, 5);
      put(g, c.x, 0, c.y);
      p.sync = () => { g.rotation.y = -c.rot; }; p.state = () => c.rot;
    } else if (c.t === "fader") {
      const body = block(c.cw, c.ch, c.z, mat(c.cap || "#BEBEB9"), 3), top = lay(new T.PlaneGeometry(c.cw - 4, c.ch - 4), c.z + 0.3);
      body.castShadow = body.receiveShadow = true; g.add(body, top); skin(top, c, 4);
      put(g, c.x, 1, c.y);
      p.sync = () => { g.position.z = c.y1 - c.v * (c.y1 - c.y0) - H / 2; }; p.state = () => c.v;
    } else if (c.t === "key") {
      put(block(c.w + 8, c.h + 8, 1.5, INK, 0.7), c.x + c.w / 2, 0, c.y + c.h / 2);
      const body = block(c.w, c.h, c.z, FACE, 3), top = lay(new T.PlaneGeometry(c.w - 3, c.h - 3), c.z + 0.3);
      body.castShadow = body.receiveShadow = true; g.add(body, top);
      put(g, c.x + c.w / 2, 0, c.y + c.h / 2);
      p.sync = () => { skin(top, c, 3, c.lit ? 0.3 : 0); };
      p.state = () => c.lit;
      p.ease = () => { const y = c.down ? -9 : c.lit ? -6 : 0, d = y - g.position.y; if (Math.abs(d) < 0.05) return false; g.position.y += d * 0.35; return true; };
    } else if (c.t === "led") {
      const lens = new T.Mesh(new T.SphereGeometry(c.r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#6A2019", { roughness: 0.25 }));
      g.add(new T.Mesh(new T.CylinderGeometry(c.r + 4, c.r + 5, 4, 28), FACE), lens); lens.position.y = 2;
      put(g, c.x, 1, c.y);
      p.sync = () => { lens.material.emissive.set(c.lit ? "#FF2A18" : "#000000"); }; p.state = () => c.lit;
    } else if (c.t === "screw") {
      const body = new T.Mesh(new T.CylinderGeometry(c.r, c.r, 5, 24), FACE), top = lay(new T.CircleGeometry(c.r, 24), 2.8);
      body.castShadow = true; g.add(body, top); skin(top, c, 5);
      put(g, c.x, 1, c.y); const r0 = c.rot;
      p.sync = () => { g.rotation.y = r0 - c.rot; }; p.state = () => c.rot;
    } else if (c.t === "meter") {
      const body = block(c.w, c.h, 14, INK, 3), top = lay(new T.PlaneGeometry(c.w - 4, c.h - 4), 14.3);
      body.castShadow = body.receiveShadow = true; g.add(body, top); put(g, c.x + c.w / 2, 0, c.y + c.h / 2);
      skin(top, c, 3, 0.16);
      const pin = new T.Group(), arm = new T.Mesh(new T.BoxGeometry(c.R + 10, 1.2, 2.2), INK); arm.position.x = (c.R + 10) / 2 - 6; arm.castShadow = true;
      pin.add(arm, new T.Mesh(new T.CylinderGeometry(7, 7, 5, 20), INK)); put(pin, c.pivot[0], 18, c.pivot[1]);
      p.sync = () => { pin.rotation.y = -(c.a0 + (c.a1 - c.a0) * CON.needle()); }; p.state = () => Math.round(CON.needle() * 400);
    } else {                                                   // slots and displays: flat windows, lit from behind
      const b = CON.flat(c).box, top = lay(new T.PlaneGeometry(b.w, b.h), 0.4);
      put(top, b.x + b.w / 2, 0.4, b.y + b.h / 2); top.castShadow = false;
      p.sync = () => { skin(top, c, 3, c.t === "display" ? 0.8 : c.on ? 0.22 : 0); };
      p.state = () => c.t === "display" ? c.val : c.on + c.legend;
    }
    if (c.turn || c.slide || c.click) own(g, c);
    parts.push(p);
  });

  /* the table is the page itself: only the shadow is drawn */
  const floor = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ opacity: 0.38 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -(52 * Math.cos(TILT) + (H / 2 + 16) * Math.sin(TILT)) / 100; floor.receiveShadow = true; scene.add(floor);

  /* ---------- camera ---------- */
  let az = -0.16, el = 0.98, dist = 20;
  const HALF = Math.tan(13 * Math.PI / 180);
  // the console's outer corners: the camera stands just far enough back to keep all of them in the picture
  const CORNERS = [-1, 1].flatMap(x => [-1, 1].flatMap(z => [30, -60].map(y => new T.Vector3(x * (W / 2 + 60), y, z * (H / 2 + 30)))));
  desk.updateMatrixWorld(true); CORNERS.forEach(v => v.applyMatrix4(desk.matrixWorld));
  function place() {
    for (let i = 0; i < 6; i++) {
      stand();
      const far = Math.max(...CORNERS.map(v => { const q = v.clone().project(cam); return Math.max(Math.abs(q.x), Math.abs(q.y)); }));
      dist = Math.max(8, Math.min(60, dist * (1 + (far / 0.97 - 1) * 0.9)));
    }
    stand(); dirty = true;
  }
  function stand() {
    cam.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    cam.lookAt(0, -0.35, 0.3); cam.updateMatrixWorld();
  }
  size = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); place();
  };
  window.addEventListener("resize", size); size();

  /* ---------- hands ---------- */
  const ray = new T.Raycaster();
  function at(e) {
    const b = cv.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    const hit = ray.intersectObjects(pick)[0]; return hit ? hit.object.userData.c : null;
  }
  // panel units under one screen pixel, along the plate
  const unit = () => 2 * dist * HALF / box.clientHeight * 100 / Math.sin(Math.min(1.5, el + TILT));
  let drag = null;
  cv.addEventListener("touchstart", e => { if (at(e.touches[0])) e.preventDefault(); }, { passive: false });   // a control holds the finger; elsewhere the page scrolls
  cv.addEventListener("pointerdown", e => {
    const c = at(e); if (c && e.pointerType === "mouse") e.preventDefault();
    drag = { c, x: e.clientX, y: e.clientY, far: 0 };
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* the pointer is already gone */ }
    if (c && c.press) c.press();
  });
  cv.addEventListener("pointermove", e => {
    if (!drag) { const c = at(e); cv.style.cursor = !c ? "grab" : c.click ? "pointer" : "ns-resize"; return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy);
    if (!drag.c) { az = Math.max(-1.1, Math.min(1.1, az - dx * 0.006)); el = Math.max(0.35, Math.min(1.5, el + dy * 0.005)); place(); }
    else if (drag.c.slide) drag.c.slide(dy * unit());
    else if (drag.c.turn) drag.c.turn((dx - dy) * 1.4);
  });
  const end = e => {
    if (!drag) return;
    const { c, far } = drag; drag = null;
    if (c && c.release) c.release();
    if (c && c.click && e.type === "pointerup" && far < 6) c.click();
    CON.refresh();
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("wheel", e => {
    const c = at(e); if (!c || !(c.turn || c.slide)) return;
    e.preventDefault(); c.slide ? c.slide(e.deltaY * 0.25) : c.turn(-e.deltaY * 0.6);
  }, { passive: false });

  /* ---------- draw only when something moved ---------- */
  let seen = true;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(box);
  (function loop() {
    requestAnimationFrame(loop);
    if (!on3 || !seen) return;
    for (const p of parts) {
      const s = p.state(); if (s !== p.sig) { p.sig = s; p.sync(); dirty = true; }
      if (p.ease && p.ease()) dirty = true;
    }
    if (dirty) { dirty = false; r.render(scene, cam); }
  })();
}

let kept = null; try { kept = localStorage.getItem("sd-console"); } catch (e) { /* private window */ }
if (kept === "3d") show(true);
})();
