# SYNTH DESK

A browser tool for learning and setting up a synth desk. Each device is drawn with its jacks. You patch cables with a
finger or the mouse, and a judge tells you whether the connection works and why. You only hear what reaches the
headphones. The same desk can be seen from above, from the front and in 3D.

![The desk seen from above: synths, pedals, guitars and an amp joined by patch cables](.github/images/screenshot.webp)

The first version covers the M-VAVE FM-1, Behringer TD-3, Korg volca fm2, Korg monotron, Stylophone BEAT and
Stylophone S-1, plus twenty guitar pedals (Fender, Electro-Harmonix, MXR, BOSS, M-VAVE, Rowin, Fuhrmann, Caline, VEDO)
that the synths can go through. A Tagima TW-73 bass, two S-style guitars, a purple Tagima T-style, a Marshall MG10CD and an Orange Crush 20 are
on the desk too: the guitars feed the pedals, and the chain ends in the mixer or in an amp.
A Fifine audio interface takes two sounds to the computer.

> **Phase 0, in progress.** The site opens on a playable prototype of the desk, with a MIDI monitor for testing on
> the devices. The finished tool follows the phases in the plan.

## What you can open now

| Page | What it is |
| --- | --- |
| [`index.html`](index.html) | The desk: three views (from above, panels, 3D), cables, the judge, simulated sound, and a mixing console that drives it all, as a drawing or in 3D |
| [`tools/midi-monitor/`](tools/midi-monitor/) | MIDI monitor (Chrome, Edge, Opera). Measures a USB device's clock, counts stuck notes and shows the channels. Listen-only |
| [`research/guide-v0.html`](research/guide-v0.html) | The first content draft: diagram, device cards, jack table, recipes and firmwares |

To open it on your computer, serve the folder over HTTP, because Web MIDI needs `localhost` or HTTPS:

```bash
python3 -m http.server 8851
```

Then open `http://localhost:8851/`.

## Data and tests

| Path | What it holds |
| --- | --- |
| `data/devices/*.json` | One file per device: jacks (signal, direction, connector, levels, position), controls, lessons |
| `data/desks/default.json` | Where each device sits on the desk, and the ready-made recipes |
| `data/sources.json` | Where each confirmed fact comes from |
| `data/pedal-guide.json` | The suggested pedal order, why, and twenty-one sounds to try with settings |
| `js/desk.js` | The desk prototype: drawings, cables, sound. Still has its own inline copy of the jacks |
| `js/console.js` | The console drawing. It drives the plain controls under "Precise controls" and follows them back |
| `js/judge.js` | The cable judge: works, care or no, always with the reason |

Every jack is `confirmed` (with a source), `unconfirmed` (with the PHASE-0 item that settles it) or `generic` (helper
devices like the mixer). To add a device, write its JSON file and run the tests:

```bash
npm test
```

The tests use Node's built-in runner, with no dependencies. They also check that every published page has its icon
and its share preview.

## Look

The site is a grey mixing console from the eighties: painted metal with grain, plates with a screw in each corner,
legends between two rules, keys that light up amber, red LED digits, a warm VU meter and a red, mustard and blue stripe.
The drawing comes from the console of its sibling project [Spectral Relief](https://github.com/saulofilho/spectral-relief).
There is one theme, grey, by day and by night. The desk keeps its own colours on a dark mat, and the fluorescent inks
belong to the signals alone. The shared stylesheet is `assets/console.css`; `assets/desk.css` is the front page's own.

On the console, each synth has a tone knob, a mute and a fader, placed before its output jack, so turning a synth down
also feeds its pedals more gently.

## Icon and share image

`assets/icon.svg` is the icon and `tools/share-card.html` is the share image's source. Both are rendered to PNG by:

```bash
./tools/render-assets.sh
```

It needs `rsvg-convert` (Homebrew `librsvg`) and Google Chrome. Every page links the icon, and points `og:image` and
`twitter:image` at `assets/share.png`, so a shared link shows the card.

## Install it

SYNTH DESK is an app: install it from the browser menu ("Install", or "Add to Home Screen" on a phone) and it opens in its own window, also without internet. `sw.js` lists the files it keeps; it is generated, and needs a rebuild when a file is added, renamed or removed.

## Plan

- [`PLAN.md`](PLAN.md): what the tool does, the art direction, the decisions and the phases.
- [`PHASE-0.md`](PHASE-0.md): what to check on the devices, the tests and the photos.

## Notes

- The prototype's sounds are approximations made in the browser, not recordings of the devices.
- The jack data comes from maker and retailer pages, cited in the v0 guide. Anything unconfirmed is marked in
  PHASE-0.md.
- This project has no connection with M-VAVE, Behringer, Korg, Dubreq or any of the pedal makers. Product names appear only to say which
  device is which. There are no logos or manufacturer photos.
