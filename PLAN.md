# SYNTH DESK: project plan

**SYNTH DESK** is a GitHub Pages tool for learning and setting up a synth desk. You tell it which devices you own,
see each one drawn with its knobs and jacks, patch cables between them with a finger or the mouse, and the page tells
you whether the connection works, why, and what you will hear. With the FM-1 on USB, the same page becomes a test
bench: it measures the firmware's MIDI clock and forwards its notes to the other devices.

The six devices in 1.0 are the user's own: **M-VAVE FM-1**, **Behringer TD-3**, **Korg volca fm2**, **Korg monotron**,
**Stylophone BEAT** and **Stylophone S-1 pink**. Each one is described in a data file, so adding a seventh device means
writing a file, not code. Since 2026-12-09 the data also holds the user's nine guitar pedals (Fender Chorus, two Big
Muffs, MXR Hybrid Fuzz, BOSS PH-3, DS-2, SD-1, MT-2, RV-6) as kind "pedal": a synth can go through them, turned down
to guitar level. They sit on the floor row of the default desk, cabled in a suggested order (fuzz → overdrive →
distortion → amp → wah → modulation → delay → reverb → looper), and `data/pedal-guide.json` holds the order with its
reasons and twenty-one sounds to try. Eleven more pedals came on 2026-12-22 from a video: Rowin Frenzy and Chorus, M-VAVE
Mini-EFX, Mini-Amp, Classic Delay, Elemental, Mini Universe and Loop, VEDO Wah Vol, Fuhrmann Analog Delay and Caline Old
School Reverb. The floor now has twenty pedals in two rows. The same day the user added a bass and three guitars (kind
"guitar": Tagima TW-73, sunburst Tagima, black HSH, purple Tagima T-style) and two amps (kind "amp": Marshall MG10CD, Orange Crush 20). The
strings are plucked in WebAudio (Karplus-Strong). A plug in an amp's PHONES jack mutes its speaker.
A Fifine audio interface (kind "interface") takes two sounds and passes them on, as with DIRECT MONITOR on. The mixer is
still a generic helper: the user does not own one yet.
The console also has a 3D version (`js/console3d.js`): Three.js solids wearing the drawing's own artwork, moving the same
parts, so the drawing, the 3D and the plain controls stay in step.
The desk plays them through WebAudio effects, with a footswitch per pedal and a notes panel for every device.

**Prototype:** [`index.html`](index.html), the front page since 2026-12-22 (it was the mood board; `docs/moodboard/`
now redirects there, and the cover page is gone). The desk opens from above, goes to a device's panel when you tap it, turns in 3D, patches cables, judges each connection and plays
sound.
**First content draft:** [`research/guide-v0.html`](research/guide-v0.html), the page published on 2026-11-28
(diagram, device cards, jack table, three recipes, firmwares).

Started 2026-11-28 as MESA; renamed SYNTH DESK the same day, and the project is in English. Folder:
`projetos-git/synth-desk`. Repository: `saulofilho/synth-desk` (the user creates it and pushes).

## Who it is for

- **You, learning:** each device teaches one part of synthesis (oscillator, filter, LFO, envelope, sequencer, FM).
  The page shows that part on the device's panel and lets you hear it.
- **You, writing firmware:** the Web MIDI bench checks the FM-1's clock, stuck notes and channels without opening a
  DAW.
- **People with other gear:** pick yours in the inventory, and the rest of the page adapts.

## What the tool does

| Part | What it does | Why it matters |
| --- | --- | --- |
| **Inventory** | You tick the devices you own. Saved in the browser | The desk only shows what is in your room |
| **The desk** | Every device drawn. Tap a jack, then another: a cable appears in the colour of the signal | The v0 diagram, built by you |
| **The judge** | Every cable gets a verdict: works, works with care, or doesn't work, always with the reason | Teaches the why: output to output, MIDI into an audio jack, +12 V into a sync input |
| **Sound** | WebAudio simulation: each device plays a phrase; only what reaches the headphones through the cables is heard; a filter on the way filters it | Hearing the TD-3's FILTER IN or the monotron's AUX IN beats reading about it |
| **Clock** | Without sync, each device runs at its own tempo and drifts. With the green cable or MIDI, they lock | Shows what sync is for, by ear |
| **Recipes** | Buttons that build ready-made patches (with a computer, without a computer, borrowed filter) | A starting point to change |
| **Panels and lessons** | Each device full screen. Tap a knob to see what it does. Ten-minute lessons light one knob per step | The v0 "first 10 minutes", now guided |
| **Firmwares** | For each FM-1 firmware (RIDDIM, BAILE, COQUÍ, FLIPERAMA, MM SOUNDS…), who plays along and the ready recipe | Ties the desk to the firmware work |
| **Web MIDI bench** | With the FM-1 on USB (Chrome/Edge): measured BPM, clock jitter, start/stop, notes without note-off, channels. And a router: what the FM-1 sends goes on to the TD-3 | Replaces the "MIDI routing app" in the computer recipe with the page itself |

## Art direction

**Decided 2026-11-28 (D3, D4): all three together, as three views of the same desk.**

| View | When it shows | What you do there |
| --- | --- | --- |
| **B, isometric** | The opener: your whole desk, from above and to the side, with the cables | Look at the desk. Tapping a device opens its panel |
| **A, panels** | When you tap a device, or the "Panels" button | Patch and unpatch cables, read jacks and knobs, take the lessons. The view zooms to the tapped device; "Whole desk" goes back |
| **C, 3D** | The "3D" button | Turn the desk with a finger or the mouse. Tapping a device also opens its panel |

All three views read the same data (position, size, height, colour, jacks) and the same cable state: a cable patched
on a panel shows up in the isometric view and in 3D. The panel drawing (A) is the same in all three: in the isometric
view it sits on the top face of the block, and in 3D it becomes the lid texture. So a new device appears in all three
views with nothing but its JSON.

**Phone rule:** the 3D only loads when you tap the "3D" button (Three.js, about 600 KB). Without a network or WebGL,
the button says why and the other two views keep working.

**Look, decided 2026-12-22: the console.** The site is a grey mixing console from the eighties, drawn like the console of
Spectral Relief (it replaces the label catalogue of 2026-12-05). The site opens straight on the desk, with no cover. The
desk drawings stay as they were. The shared stylesheet is `assets/console.css`; every page has the same masthead and
navigation.

Rules for every view:

- **Grey metal with grain.** Mid-grey ground, lighter grey plates with screws, legends between two rules, keys that light
  up amber (red for mute), red LED digits, warm backlit windows. The grain is fine enough to read text over.
- **Flat paint for caps and the stripe:** red, mustard and blue, muted so they never pass for a signal.
- **The console owns no state.** Every knob, fader and key drives a plain HTML control under "Precise controls", which
  is also the way in for the keyboard and for screen readers.
- **The desk is a dark mat**, so the cables always sit on dark.
- **Colours are signals**, fluorescent and always the same: orange = audio, yellow = MIDI and USB, green = sync,
  pink = CV and gate. Nothing else on the page uses them. Cables carry a small black offset and a soft glow.
- **Verdicts are told by shape and word:** a backlit window for works, a dashed one for care, a dark one for doesn't work.
- **Devices keep their real body colour** (the FM-1 is lilac, the TD-3 yellow), but **no logos**: the name is set in
  the project's typeface. The drawings are ours, made from your photos.
- **No manufacturer photos.** Product photos belong to someone. Your own photos stay local (D5).
- Type: **Archivo**, wide for titles and condensed for legends; **IBM Plex Mono** for jacks and values (V, mm, PPQN);
  **Big Shoulders Display** only for the device names on the desk drawings.
- One theme, grey, whatever the system setting.

The **Alpenglow Neon** style (from the mountain poster) could go on cover art for the README or the opener, if you
want it. It is not proposed for the tool: the grain gets in the way of reading jacks.

## Device photos (you take them)

They are the reference for drawing the panels and may appear on the site. For each device:

1. **Front, from above, straight:** phone parallel to the device, about 40 cm away, no perspective. The main photo.
2. **Back and sides, straight:** every jack visible, silkscreen readable.
3. **Close-up of the silkscreen** of each jack (name, voltage, icon).
4. **One photo of the whole desk** the way you set it up, for the opener.

Soft light (a window, no direct sun), plain dark or light background, no cables in photos 1 and 2. Save them in
`photos/` named after the device (`td3-front.jpg`). If the repository is public, decide first which photos go in (D5).
`photos/` is in `.gitignore` until then.

## Open decisions

| Code | What | Proposal |
| --- | --- | --- |
| D1 | Name | **Decided 2026-11-28:** SYNTH DESK, repository `synth-desk` |
| D2 | Language | **Decided 2026-11-28:** English, the whole project |
| D3 | Art direction | **Decided 2026-11-28:** A, B and C together, as three views of the same desk (see above) |
| D4 | 3D | **Decided 2026-11-28:** in the plan (phase 4), loaded only on tap |
| D5 | Photos on the site | **Decided 2026-11-30:** no photos on the site. Your photos are the reference for the drawings and stay local (`photos/` is gitignored) |
| D6 | Repository | `saulofilho/synth-desk`, public, Pages via GitHub Actions. You create it and push |
| D7 | Web MIDI bench | Read and route only (clock, notes, channels). No SysEx, no firmware install from the page |
| D8 | Stack | HTML, CSS and JS with no framework and no build; ES modules; Three.js r128 from cdnjs, loaded only in the 3D view |

## Phases

| Phase | Deliverable | Done when |
| --- | --- | --- |
| **0. Decisions and photos** | Checklist in [`PHASE-0.md`](PHASE-0.md), with the MIDI monitor in `tools/midi-monitor/`. D5 to D8 answered; photos taken; the "check on your device" items confirmed (TD-3 with or without SYNC OUT and MIDI OUT, FM-1 TRS type A or B, the Stylophones' jacks) | The six data files can be written without guessing |
| **1. Data and judge** | `data/devices/*.json` (jacks with type, direction, connector, level; knobs; lessons) and `js/judge.js` with the patching rules. Node tests for every pair of jacks | Every case in the rules table below passes |
| **2. Panels (view A)** | The six panels in SVG, generated from data, light and dark. Zoom to a device on tap, tap the knobs | A new device appears from its JSON alone |
| **3. The desk and the isometric view (A + B)** | Patch and unpatch cables (touch and mouse), verdict, recipes, inventory saved in the browser, phone layout. The isometric opener with the panel on the top face | The three v0 recipes build and say "works"; the same cable shows in both views |
| **4. 3D (C)** | The desk in Three.js from the same data: blocks with the panel drawn on the lid, tube cables, turn with a finger, tap a device to open its panel. Loaded only on tap | 60 fps on a mid-range phone; without WebGL, the page explains and carries on |
| **5. Sound and clock** | WebAudio per device, path to the headphones, filters on the way, tempos that lock with sync or MIDI | You can hear the difference between with and without sync |
| **6. Web MIDI bench** | FM-1 monitor (BPM, jitter in ms, start/stop, stuck notes, channels) and router to the TD-3 | Tested with BAILE and RIDDIM on a real FM-1 |
| **7. Firmwares and publishing** | Firmware page with recipes, README, Pages workflow | Site live, after your push |

### Status

- **Phase 0** is waiting on you: no answers in PHASE-0.md and no photos yet (2026-11-29).
- **Phase 1** started anyway on 2026-11-29, on the parts that don't depend on phase 0:
  - `data/sources.json`, ten `data/devices/*.json` files (six synths plus computer, MIDI interface, mixer and
    headphones) and `data/desks/default.json` (positions and the three recipes).
  - Every fact is `confirmed` (with a source), `unconfirmed` (with the PHASE-0 item that settles it) or `generic` (the
    helpers).
  - `js/judge.js` is the judge as a pure ES module.
  - `npm test` runs 23 Node tests (no dependencies). They check the data and every row of the rules table below, and
    judge all 528 pairs of jacks both ways.
- **Phase 1 is done** once the PHASE-0 answers have replaced the unconfirmed facts and the tests still pass.

The front page already sketches the three views together (phases 2 to 5 in miniature). The phases redo each part with
data in files, tests and finished detail.

### Judge rules (the phase 1 minimum)

| Connection | Verdict | Reason shown |
| --- | --- | --- |
| audio out → audio in | works | Headphone out into a filter input: turn the volume down first |
| out → out, in → in | no | Two outputs fight; two inputs wait for a signal that never comes |
| audio ↔ MIDI, audio ↔ sync | no | Sound is not a message or a clock pulse |
| SYNC OUT → SYNC IN | works | Devices may count different pulses per beat: check the tempo |
| GATE OUT (+12 V) → SYNC IN | care | Only into an input rated for 12 V (the volca's takes 20 V). It advances one step per note, not per beat |
| device USB ↔ device USB | no | Both are USB devices: they need a host in between (computer or USB MIDI host) |
| device USB ↔ computer | works | MIDI both ways; on the FM-1, audio too |
| MIDI TRS ↔ MIDI TRS | care | Check the type (A or B). If nothing arrives, an A↔B adapter fixes it; nothing breaks |
| MIDI DIN ↔ MIDI TRS | care | Needs the right adapter |
| CV OUT / GATE OUT → device without CV IN | no | No device on this desk takes CV |
| synth audio out → pedal input | works | Pedals expect guitar level: turn the synth down. A 3.5 mm to 6.35 mm cable |
| anything → EXP, CTL or REMOTE | no | Those jacks take an expression pedal or a footswitch, and none is on the desk |

Correction to v0: the published page said never to plug the TD-3's GATE OUT into a sync input. According to the
manual the volca fm2's SYNC IN takes up to 20 V, so it does no harm; it just doesn't work as a beat clock. The rule
above is the right one.

## Risks

- **Wrong data teaches wrong things.** Each jack in the data points to its source (manual, maker's page, your photo).
  Without a source, the jack is marked "unconfirmed" on the page.
- **Web MIDI** only exists in Chrome, Edge and Opera. Safari, and Firefox on iPhone, have no bench: the page says so
  instead of breaking.
- **Sound on phones** only starts after a tap. The desk opens silent, with a "Listen" button.
- **3D on phones** is heavy: load on tap, cap the pixel ratio at 2, stop drawing when the view is closed, and respect
  "reduce motion" (no auto-rotation).
- **Text on the 3D lid:** the texture comes from an SVG drawn into an image, where web fonts don't load. The silkscreen
  falls back to a system font; in phase 4, render the texture with the font already loaded in the canvas.
- **Trademarks:** product names appear only to say which device is which. No logos, and a footer line saying the
  project has no connection with the makers.

## v0 sources

Korg (volca fm2 specifications), Synthtopia and Synth Anatomy (FM-1), Sweetwater and Thomann (TD-3), Muziker and
Perfect Circuit (Stylophone BEAT), Long & McQuade and MoMA Store (Stylophone S-1). Links in `research/guide-v0.html`.
