# SYNTH DESK

A browser tool for learning and setting up a synth desk. Each device is drawn with its jacks. You patch cables with a
finger or the mouse, and a judge tells you whether the connection works and why. You only hear what reaches the
headphones. The same desk can be seen from above, from the front and in 3D.

The first version covers the M-VAVE FM-1, Behringer TD-3, Korg volca fm2, Korg monotron, Stylophone BEAT and
Stylophone S-1, plus twenty guitar pedals (Fender, Electro-Harmonix, MXR, BOSS, M-VAVE, Rowin, Fuhrmann, Caline, VEDO)
that the synths can go through.

> **Phase 0, in progress.** The tool itself doesn't exist yet: for now there is the plan, a playable mood board and a
> MIDI monitor for testing on the devices.

## What you can open now

| Page | What it is |
| --- | --- |
| [`docs/moodboard/`](docs/moodboard/) | Mood board and prototype: the three views (from above, panels, 3D), cables, judge and simulated sound |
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
| `data/pedal-guide.json` | The suggested pedal order, why, and fourteen sounds to try with settings |
| `js/judge.js` | The cable judge: works, care or no, always with the reason |

Every jack is `confirmed` (with a source), `unconfirmed` (with the PHASE-0 item that settles it) or `generic` (helper
devices like the mixer). To add a device, write its JSON file and run the tests:

```bash
npm test
```

The tests use Node's built-in runner, with no dependencies. They also check that every published page has its icon
and its share preview.

## Look

The site looks like an old label catalogue in sober colours: warm grey paper (graphite at night), one sand accent,
ink frames with a double rule, stamps and stripes, condensed caps with one script word. The desk is a dark mat where
the cables glow in four fluorescent signal colours. The shared stylesheet is `assets/label.css`. The look follows
a reference the project owner picked, the kretek label book by Grafis Nusantara and Satu Collective, without copying
any of its artwork.

## Icon and share image

`assets/icon.svg` is the icon and `tools/share-card.html` is the share image's source. Both are rendered to PNG by:

```bash
./tools/render-assets.sh
```

It needs `rsvg-convert` (Homebrew `librsvg`) and Google Chrome. Every page links the icon, and points `og:image` and
`twitter:image` at `assets/share.png`, so a shared link shows the card.

## Plan

- [`PLAN.md`](PLAN.md): what the tool does, the art direction, the decisions and the phases.
- [`PHASE-0.md`](PHASE-0.md): what to check on the devices, the tests and the photos.

## Notes

- The prototype's sounds are approximations made in the browser, not recordings of the devices.
- The jack data comes from maker and retailer pages, cited in the v0 guide. Anything unconfirmed is marked in
  PHASE-0.md.
- This project has no connection with M-VAVE, Behringer, Korg, Dubreq or any of the pedal makers. Product names appear only to say which
  device is which. There are no logos or manufacturer photos.
