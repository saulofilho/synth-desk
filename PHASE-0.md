# SYNTH DESK · Phase 0: check on the devices

This list settles what the sources left unclear. With the answers, the six phase 1 data files can be written without
guessing. Tick `[x]` and fill in the `Answer:` lines here in the file, or reply in chat with the item number (in any
language). If you can't tell, write "don't know": that is an answer too, and the jack gets marked "unconfirmed".

For the MIDI and clock tests, use the project's MIDI monitor: with the `synth-desk` server running, open
`http://localhost:8851/tools/midi-monitor/` in Chrome or Edge (Safari has no Web MIDI). It shows what arrives from
each USB device, measures the clock's BPM and jitter, and counts stuck notes. **Copy summary** makes a text to paste
here.

Allow about 40 minutes. The order goes from quickest to the items that need cables.

## 1. What you have besides the synths

Cables and boxes decide which recipes the page can show as "you can do this today".

- [ ] **1.1** Mixer? How many inputs, and what kind (1/4", 3.5 mm, RCA)? Answer:
- [ ] **1.2** Audio interface on the computer? Which one? Answer:
- [ ] **1.3** USB MIDI interface (with 5-pin DIN or TRS)? Answer:
- [ ] **1.4** 3.5 mm cables: how many mono (TS, two sections on the plug) and how many stereo (TRS, three)? Answer:
- [ ] **1.5** 5-pin DIN MIDI cables? TRS→DIN adapters (and which type, A or B, if it is written)? Answer:
- [ ] **1.6** USB-C **data** cables (not charge-only) and free ports on the Mac? Answer:
- [ ] **1.7** Headphones and speakers you listen on. Answer:

## 2. Labels and silkscreen (nothing plugged in)

Read what is printed around each jack and on the label under the device. Write it down exactly as printed, voltages
and arrows included.

### FM-1

- [ ] **2.1** Firmware installed now (name and version on the boot screen). Answer:
- [ ] **2.2** Names of every jack, as printed. Answer:
- [ ] **2.3** Does the MIDI IN say "TRS", "Type A" or "Type B" anywhere (jack, box, manual)? Answer:

### TD-3

- [ ] **2.4** Exact model on the bottom label (TD-3, TD-3-MO, TD-3-AM, TD-3-SR…) and the colour. Answer:
- [ ] **2.5** Names of every jack, top and back. Look especially for **SYNC OUT**, **MIDI OUT/THRU**, **MIX IN**,
      **ACCENT** and **SLIDE** (MO only). Answer:
- [ ] **2.6** Are the SYNC, CV, GATE and FILTER jacks 3.5 mm? Answer:
- [ ] **2.7** How is it powered: DC adapter (which voltage) or USB? Answer:

### volca fm2

- [ ] **2.8** Is the MIDI IN a 5-pin DIN or 3.5 mm? Is there a MIDI OUT? The sources disagree here. Answer:
- [ ] **2.9** Names of the back jacks (SYNC IN, SYNC OUT, PHONES, DC 9V…). Answer:

### monotron

- [ ] **2.10** Which one: monotron (original), monotron DUO or monotron DELAY? Answer:
- [ ] **2.11** Names of the jacks (AUX IN, PHONES…) and the knobs. Answer:

### Stylophone pink

- [ ] **2.12** Model name on the back (S-1? Retro Pocket?) and the jacks. Is there an input (AUX, LINE IN)? Answer:
- [ ] **2.13** Names of the switches and knobs (octave, vibrato, tuning, volume…). Answer:

### Stylophone BEAT

- [ ] **2.14** Names of every jack. Is there SYNC, MIDI or USB? Answer:
- [ ] **2.15** How do you change the tempo (knob, button, is BPM printed)? Answer:

## 3. Tests with the computer (MIDI monitor)

Plug one device at a time into the Mac over USB and open the monitor.

- [ ] **3.1** Does the **FM-1** show up in the monitor? Under what name? Answer:
- [ ] **3.2** Play a few notes on the FM-1. On which **channel** do they arrive? Answer:
- [ ] **3.3** Press play on the firmware's sequencer. Does **Clock** arrive? What BPM and jitter does the monitor
      measure? Do **Start** and **Stop** arrive when you press play and stop? Answer:
- [ ] **3.4** Play fast and let go of everything. Does the monitor show **stuck notes**? Answer:
- [ ] **3.5** Does the **TD-3** show up in the monitor? Run its sequencer: does it send notes and clock over USB? On
      which channel? Answer:
- [ ] **3.6** Repeat 3.1 to 3.4 with another FM-1 firmware if you have time (BAILE and RIDDIM are the most useful).
      Answer:

Paste the monitor's **Copy summary** here after each device:

```
(monitor summary)
```

## 4. Cable tests between devices

Always start with the volumes low.

- [ ] **4.1 Sync volca → TD-3.** Set the volca to 120 BPM. A **mono** 3.5 mm cable from the volca's SYNC OUT to the
      TD-3's SYNC IN. On the TD-3, choose external clock by sync (see its guide for how; write down the steps). Press
      play on both. Does the TD-3 run at the **same** tempo, **double** or **half**? Answer:
- [ ] **4.2 MIDI volca → FM-1.** A **stereo** 3.5 mm cable from the volca's MIDI OUT to the FM-1's MIDI IN. Play the
      volca's keys. Does the FM-1 play? If not, check the FM-1's channel and, if you have one, try an A↔B adapter.
      The result tells the FM-1's TRS type. Answer:
- [ ] **4.3 TD-3 FILTER IN.** The Stylophone pink's output into the TD-3's FILTER IN, TD-3 sequencer running. Does the
      Stylophone come out chopped to the pattern's rhythm? Is there any sound with the TD-3 stopped? Answer:
- [ ] **4.4 monotron AUX IN.** The Stylophone pink's output into the monotron's AUX IN. Does the sound go through the
      filter (does CUTOFF change it)? Does the monotron have to be playing for the sound to pass? Answer:
- [ ] **4.5 TD-3 GATE into the volca SYNC IN** (optional; the volca's input takes up to 20 V). Does the volca advance
      one step per TD-3 note? Answer:

## 5. Photos

For each device: window light, no direct sun, plain background, phone parallel to the device, about 40 cm away, no
cables in the front and back photos. Save them in `synth-desk/photos/` with these names:

| Device | Front | Back and sides | Jack silkscreen |
| --- | --- | --- | --- |
| FM-1 | [ ] `fm1-front.jpg` | [ ] `fm1-back.jpg` | [ ] `fm1-jacks.jpg` |
| TD-3 | [ ] `td3-front.jpg` | [ ] `td3-back.jpg` | [ ] `td3-jacks.jpg` |
| volca fm2 | [ ] `volca-front.jpg` | [ ] `volca-back.jpg` | [ ] `volca-jacks.jpg` |
| monotron | [ ] `monotron-front.jpg` | [ ] `monotron-back.jpg` | [ ] `monotron-jacks.jpg` |
| Stylophone pink | [ ] `pink-front.jpg` | [ ] `pink-back.jpg` | [ ] `pink-jacks.jpg` |
| Stylophone BEAT | [ ] `beat-front.jpg` | [ ] `beat-back.jpg` | [ ] `beat-jacks.jpg` |
| The whole desk | [ ] `desk.jpg` (the way you set it up) | | |

With the photos in the folder, I read the silkscreen and check the answers to sections 2 and 4.

## 6. Decisions still open

D1 (name: SYNTH DESK), D2 (English), D3 and D4 (A, B and C together) are settled. These remain, each with a proposal:

| Code | What | Proposal | Your answer |
| --- | --- | --- | --- |
| D5 | Photos on the site | Only yours. They are the reference for the drawings; on the site, only the whole-desk photo | |
| D6 | Repository | `saulofilho/synth-desk`, public, Pages via GitHub Actions. You create it and push | |
| D7 | Web MIDI bench | Read and route only: clock, notes, channels. No SysEx, no firmware install | |
| D8 | Stack | HTML, CSS and JS with no framework and no build; Three.js r128 only in the 3D view | |

## When phase 0 is done

When sections 2 to 4 have answers (even "don't know"), the section 5 photos are in the folder and section 6 is
answered. Then phase 1 starts: the data files and the judge, with tests.
