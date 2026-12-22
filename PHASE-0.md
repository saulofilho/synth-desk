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
- [x] **1.2** Audio interface on the computer? Which one? Answer: A Fifine with two inputs (photos, 2026-12-22).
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
- [x] **2.2** Names of every jack, as printed. Answer: Power button with an LED, USB-C, a 3.5 mm jack labelled MIDI, and a 3.5 mm jack with the headphone icon (side photo).
- [ ] **2.3** Does the MIDI IN say "TRS", "Type A" or "Type B" anywhere (jack, box, manual)? Answer: No Type A or B marking on the case. Test 4.2 settles it.

### TD-3

- [x] **2.4** Exact model on the bottom label (TD-3, TD-3-MO, TD-3-AM, TD-3-SR…) and the colour. Answer: TD-3, the plain model: the bottom label says "型号 (model): TD-3". The yellow is a colour edition (photo, 2026-11-30).
- [x] **2.5** Names of every jack, top and back. Look especially for **SYNC OUT**, **MIDI OUT/THRU**, **MIX IN**,
      **ACCENT** and **SLIDE** (MO only). Answer: Top: FILTER IN, SYNC IN, CV OUT, GATE OUT, PHONES. Rear: POWER, DC INPUT 9V 300 mA, USB, MIDI IN, MIDI OUT/THRU, OUTPUT. No SYNC OUT, MIX IN, ACCENT or SLIDE jacks (photos, 2026-11-29).
- [x] **2.6** Are the SYNC, CV, GATE and FILTER jacks 3.5 mm? Answer: The five top jacks are 3.5 mm. On the rear, OUTPUT looks like a 1/4-inch (6.35 mm) jack and USB is a square USB-B (rear photo).
- [x] **2.7** How is it powered: DC adapter (which voltage) or USB? Answer: DC INPUT 9V, 300 mA, with a POWER switch (photo).

### volca fm2

- [x] **2.8** Is the MIDI IN a 5-pin DIN or 3.5 mm? Is there a MIDI OUT? The sources disagree here. Answer: MIDI IN and MIDI OUT are 3.5 mm jacks side by side (photo).
- [x] **2.9** Names of the back jacks (SYNC IN, SYNC OUT, PHONES, DC 9V…). Answer: IN–MIDI–OUT, IN–SYNC–OUT, headphones, DC 9V, power button (photo).

### monotron

- [x] **2.10** Which one: monotron (original), monotron DUO or monotron DELAY? Answer: monotron DELAY (photo).
- [x] **2.11** Names of the jacks (AUX IN, PHONES…) and the knobs. Answer: Side labels: vol, aux, headphones. Controls: LFO switch (standby, triangle, square), RATE, INT., CUTOFF, TIME, FEEDBACK, ribbon (photo).

### Stylophone pink

- [x] **2.12** Model name on the back (S-1? Retro Pocket?) and the jacks. Is there an input (AUX, LINE IN)? Answer: "Audio Out" (3.5 mm) on one end, the only jack. The rubber piece next to it is the grommet that holds the stylus cable (you, 2026-11-30). No input.
- [x] **2.13** Names of the switches and knobs (octave, vibrato, tuning, volume…). Answer: Octave switch 1, 2, 3 on one side, volume wheel on the other, POWER and VIBRATO on top. Tuning is probably the screwdriver hole in the round recess on the bottom (side and bottom photos).

### Stylophone BEAT

- [x] **2.14** Names of every jack. Is there SYNC, MIDI or USB? Answer: One 3.5 mm headphone jack, a volume wheel and a power switch with a red LED. No MIDI, sync or USB (side photo).
- [x] **2.15** How do you change the tempo (knob, button, is BPM printed)? Answer: A TEMPO knob, no BPM printed; CLICK, PLAY, REC; DRUMS (BOX, HIP, TEC, ROK), BASS, PATRN/TRNSP (photo).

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

- [ ] **3.7** The **nanoKEY2** in the monitor: notes, channel, and what MOD, SUSTAIN and PITCH send. Answer:

Paste the monitor's **Copy summary** here after each device:

```
(monitor summary)
```

## 4. Cable tests between devices

Always start with the volumes low.

- [ ] **4.1 Sync volca → TD-3.** The TD-3's keys show its clock settings: source INT, MIDI, USB or TRIG, and sync
      rate 1PPS, 2PPQ, 24PPQ or 48PPQ. Choose TRIG and start with 2PPQ. Set the volca to 120 BPM. A **mono** 3.5 mm cable from the volca's SYNC OUT to the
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
| The whole desk | not needed (you, 2026-11-30) | | |

With the photos in the folder, I read the silkscreen and check the answers to sections 2 and 4.

**Received 2026-11-29:** top-panel photos of the BEAT, TD-3, FM-1, Stylophone pink, monotron DELAY and volca fm2,
plus a nanoKEY2 and a Hercules DJControl Starlight (saved in `photos/` as `*-front.jpg`; `photos/` is not committed).
They fixed the FM-1's colour (lilac, not white), showed that the monotron is a DELAY and that the TD-3 has MIDI OUT/THRU
and no SYNC OUT, and confirmed the volca's MIDI and sync jacks. **Then, the same day:** the sides with the jacks of the FM-1,
the BEAT, the monotron and the Stylophone pink (with its bottom), and the TD-3's rear. All photos are cropped to the
device (no hands or feet); the uncropped ones are in `photos/originals/`. The TD-3's bottom label came on
2026-11-30. The rubber flap on the Stylophone pink is the stylus cable grommet, and the whole-desk photo is not needed (both
your answers, 2026-11-30). **Photos are done.** The nanoKEY2 photo shows your feet: it stays
out of the site.

## 6. Decisions still open

D1 (name: SYNTH DESK), D2 (English), D3 and D4 (A, B and C together) are settled. These remain, each with a proposal:

| Code | What | Proposal | Your answer |
| --- | --- | --- | --- |
| D5 | Photos on the site | **Decided 2026-11-30:** none. Your photos are only the reference for the drawings and stay out of the repository | done |
| D6 | Repository | `saulofilho/synth-desk`, public, Pages via GitHub Actions. You create it and push | |
| D7 | Web MIDI bench | Read and route only: clock, notes, channels. No SysEx, no firmware install | |
| D8 | Stack | HTML, CSS and JS with no framework and no build; Three.js r128 only in the 3D view | |

## 7. Devices that showed up in the photos

- [ ] **7.1** The **Korg nanoKEY2**: which USB connector does it use, and should it be on the desk in the tool? Answer:
- [ ] **7.2** The **Hercules DJControl Starlight**: does it have audio outputs (speakers, headphones) on its edges, and
      should it be on the desk? Answer:

## 8. Pedals (added 2026-12-09)

Nine guitar pedals came in with photos: Fender Chorus, Electro-Harmonix Big Muff π and Green Russian Big Muff π, MXR
Hybrid Fuzz, and BOSS PH-3, DS-2, SD-1, MT-2 and RV-6. They are in `data/devices/` as kind "pedal".

- [ ] **8.1** How do you power them: a 9 V supply with a daisy chain, isolated outputs, or batteries? How many outputs? Answer:
- [x] **8.2** The silver Big Muff and the BOSS pedals: is "9V" printed next to their DC jack? Answer: All nine run on 9 V (you, 2026-12-09).
- [x] **8.3** The MXR Hybrid Fuzz: is the output jack on the side opposite the input? Answer: Yes: the other side has a jack too (photo, 2026-12-09).
- [ ] **8.4** Do you have 3.5 mm to 6.35 mm (1/4-inch) cables or adapters? The synths are 3.5 mm, the pedals 6.35 mm. Answer:
- [ ] **8.5** Should the pedals be on the desk in the tool, and in which order do you chain them? Answer:

Eleven more came in on 2026-12-22, in one video: Rowin Frenzy and Chorus, M-VAVE Mini-EFX, Mini-Amp, Classic Delay,
Elemental, Mini Universe and Loop, VEDO Wah Vol, Fuhrmann Analog Delay and Caline Old School Reverb. Their panel sizes
in the data are estimated from the video, not measured.

- [ ] **8.6** Look at the polarity drawing next to the DC jack of the VEDO, the Rowin Chorus and the Loop: is the minus sign on the centre dot? Answer:
- [ ] **8.7** A ruler over one M-VAVE pedal, the Caline, the Fuhrmann, the VEDO and the two Rowins: width and length in mm? Answer:
- [ ] **8.8** Rowin Frenzy: what do the two positions of the PUSH switch change? Answer:
- [ ] **8.9** VEDO: does the switch under the toe change between wah and volume? What does the VOL +/− wheel set? Answer:
- [ ] **8.10** Elemental: what does holding the footswitch do? Mini Universe: what do PARAM1, 2 and 3 do in each mode (the manual has a table)? Answer:
- [ ] **8.11** Loop: is the 1/2/3 switch three loop memories? What does the SYNC button do? Answer:

## 9. Guitars and amps (added 2026-12-22)

A Tagima TW-73 bass, a sunburst Tagima S-style guitar and a black S-style guitar came in with photos, and two amps: a
Marshall MG10CD (photo) and an Orange Crush 20 (video). Panels are drawn at about half size, estimated from the photos.

- [ ] **9.1** The sunburst Tagima: which model is written under the logo on the headstock? Answer:
- [ ] **9.2** The black guitar with two humbuckers: which maker and model (the cable covers the headstock)? Answer:
- [ ] **9.3** What does each knob do on the bass (two volumes and a tone?) and on the sunburst (one volume, two tones?)? Answer:
- [ ] **9.4** Does any of the three have a battery compartment on the back (active electronics)? Answer:
- [ ] **9.5** Which guitar do you plug into which amp, and does the bass go through one of them? Answer:
- [ ] **9.6** Orange Crush 20: does the speaker go silent when you plug headphones in? Answer:

A purple Tagima T-style guitar came in the same day, with a photo.

- [ ] **9.7** The purple Tagima: which model is written next to the logo, and what is the mark at the tip of the headstock? Answer:
- [ ] **9.8** The purple Tagima: is there a battery compartment on the back (active pickups)? Answer:
- [ ] **9.9** The purple Tagima: which knobs and switch are under the strap, and where is the output jack? Answer:

The Fifine audio interface came in with three photos.

- [ ] **9.10** Fifine: which model is on the label underneath (it looks like the AmpliTank Ampli1)? Answer:
- [ ] **9.11** Fifine: with DIRECT MONITOR on, do you hear the inputs in the LEFT and RIGHT outputs too, or only in the headphones? Answer:

## When phase 0 is done

When sections 2 to 4 have answers (even "don't know"), the section 5 photos are in the folder and section 6 is
answered. Then phase 1 starts: the data files and the judge, with tests.
