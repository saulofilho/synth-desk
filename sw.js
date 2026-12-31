// Made by pwa-kit/build.mjs: do not edit by hand. Run it again after adding, removing or renaming files.
// Online, the site always wins and the stored copy is refreshed. Offline, or when a page takes over 4 s, the stored copy opens.
const PREFIX = "synth-desk-offline-", CACHE = PREFIX + "8f28051d31e5";
const FILES = [
 "assets/console.css",
 "assets/desk.css",
 "assets/fonts/archivo-300_900-italic-latin-ext.woff2",
 "assets/fonts/archivo-300_900-italic-latin.woff2",
 "assets/fonts/archivo-300_900-latin-ext.woff2",
 "assets/fonts/archivo-300_900-latin.woff2",
 "assets/fonts/big-shoulders-display-700-latin-ext.woff2",
 "assets/fonts/big-shoulders-display-700-latin.woff2",
 "assets/fonts/fonts.css",
 "assets/fonts/ibm-plex-mono-400-latin-ext.woff2",
 "assets/fonts/ibm-plex-mono-400-latin.woff2",
 "assets/fonts/ibm-plex-mono-500-latin-ext.woff2",
 "assets/fonts/ibm-plex-mono-500-latin.woff2",
 "assets/icon-180.png",
 "assets/icon-32.png",
 "assets/icon.svg",
 "data/desks/default.json",
 "data/devices/big-muff-pi.json",
 "data/devices/black-hsh-guitar.json",
 "data/devices/boss-ds-2.json",
 "data/devices/boss-mt-2.json",
 "data/devices/boss-ph-3.json",
 "data/devices/boss-rv-6.json",
 "data/devices/boss-sd-1.json",
 "data/devices/caline-old-school-reverb.json",
 "data/devices/computer.json",
 "data/devices/djcontrol-starlight.json",
 "data/devices/fender-chorus.json",
 "data/devices/fifine-ampli1.json",
 "data/devices/fm1.json",
 "data/devices/fuhrmann-analog-delay.json",
 "data/devices/green-russian-big-muff.json",
 "data/devices/headphones.json",
 "data/devices/marshall-mg10cd.json",
 "data/devices/midi-interface.json",
 "data/devices/mixer.json",
 "data/devices/monotron.json",
 "data/devices/mvave-classic-delay.json",
 "data/devices/mvave-elemental.json",
 "data/devices/mvave-loop.json",
 "data/devices/mvave-mini-amp.json",
 "data/devices/mvave-mini-efx.json",
 "data/devices/mvave-mini-universe.json",
 "data/devices/mxr-hybrid-fuzz.json",
 "data/devices/nanokey2.json",
 "data/devices/orange-crush-20.json",
 "data/devices/rowin-chorus.json",
 "data/devices/rowin-frenzy.json",
 "data/devices/stylophone-beat.json",
 "data/devices/stylophone-s1.json",
 "data/devices/tagima-purple.json",
 "data/devices/tagima-sunburst.json",
 "data/devices/tagima-tw-73.json",
 "data/devices/td3.json",
 "data/devices/vedo-wah-vol.json",
 "data/devices/volca-fm2.json",
 "data/pedal-guide.json",
 "data/sources.json",
 "icons/180.png",
 "icons/192.png",
 "icons/512.png",
 "icons/mask.png",
 "./",
 "js/console.js",
 "js/console3d.js",
 "js/desk.js",
 "js/judge.js",
 "manifest.webmanifest",
 "pwa.js",
 "vendor/three.r128.min.js"
];
const ours = new Set(FILES.map((f) => new URL(f, self.registration.scope).href));
const stored = new Set(); // pages opened from the stored copy keep using it, so two versions never mix

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE)
  .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
  .then(() => self.skipWaiting())));

// Other projects share this address: only delete old copies of this one.
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
  .then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), key = u.origin + u.pathname.replace(/index\.html$/, "");
  if (e.request.method === "GET" && ours.has(key)) e.respondWith(answer(e, key));
});

async function answer(e, key) {
  const cache = await caches.open(CACHE), copy = () => cache.match(key, { ignoreVary: true });
  if (stored.has(e.clientId)) { const r = await copy(); if (r) return r; }
  const net = fetch(e.request).then((r) => {
    if (r.status === 200) { const c = r.clone(); e.waitUntil(cache.put(key, c).catch(() => {})); }
    return r;
  });
  const page = e.request.mode === "navigate";
  try {
    return await (page ? Promise.race([net, new Promise((_, no) => setTimeout(no, 4000, new Error("slow")))]) : net);
  } catch (err) {
    const r = await copy();
    if (!r) return net;
    net.catch(() => {});
    if (page && e.resultingClientId) stored.add(e.resultingClientId);
    return r;
  }
}
