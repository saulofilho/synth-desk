// Checks the device data: shape, ids, positions and sources.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadDevices, loadSources, loadDesk, deviceFiles } from './load.js';
import { findJack, judge, NO } from '../js/judge.js';

const SIGNALS = ['audio', 'midi', 'usb', 'sync', 'cv', 'gate', 'exp'];
const DIRS = ['in', 'out', 'io'];
const SIDES = ['t', 'b', 'l', 'r', 'f']; // f: on the panel face, not an edge
const STATUS = ['confirmed', 'unconfirmed', 'generic'];
const OWNED = ['fm1', 'td3', 'volca-fm2', 'monotron', 'stylophone-s1', 'stylophone-beat'];
const CONTROLLERS = ['nanokey2', 'djcontrol-starlight'];
const GUITARS = ['tagima-purple', 'tagima-sunburst', 'black-hsh-guitar', 'tagima-tw-73'];
const KINDS = ['synth', 'guitar', 'amp', 'controller', 'pedal', 'interface', 'helper'];
const PEDALS = ['fender-chorus', 'big-muff-pi', 'green-russian-big-muff', 'mxr-hybrid-fuzz', 'boss-ph-3', 'boss-ds-2', 'boss-sd-1', 'boss-mt-2', 'boss-rv-6',
  'rowin-frenzy', 'mvave-mini-efx', 'mvave-mini-amp', 'vedo-wah-vol', 'rowin-chorus', 'fuhrmann-analog-delay', 'mvave-classic-delay', 'mvave-elemental', 'caline-old-school-reverb', 'mvave-mini-universe', 'mvave-loop'];

const devices = loadDevices();
const sources = loadSources();
const desk = loadDesk();

test('every device file is named after its id', () => {
  for (const [file, device] of deviceFiles()) assert.equal(file, `${device.id}.json`);
});

test('the six owned synths are all there', () => {
  for (const id of OWNED) {
    assert.ok(devices[id], `missing ${id}`);
    assert.equal(devices[id].kind, 'synth');
  }
});

test('the twenty pedals are there, each with an input and an output', () => {
  for (const id of PEDALS) {
    const d = devices[id];
    assert.equal(d?.kind, 'pedal', id);
    assert.ok(d.jacks.some((j) => j.signal === 'audio' && j.dir === 'in'), `${id} has an audio input`);
    assert.ok(d.jacks.some((j) => j.signal === 'audio' && j.dir === 'out'), `${id} has an audio output`);
    assert.ok(d.power?.text, `${id} power`);
  }
});

test('the bass and the three guitars are on the desk; pedals take them, a line input only with care', () => {
  for (const id of GUITARS) {
    assert.equal(devices[id]?.kind, 'guitar', id);
    assert.ok(desk.devices.some((d) => d.id === id), `${id} sits on the desk`);
    assert.equal(judge(findJack(devices, `${id}.out`), findJack(devices, 'mxr-hybrid-fuzz.in')).verdict, 'works', `${id} into a pedal`);
    assert.equal(judge(findJack(devices, `${id}.out`), findJack(devices, 'mixer.in3')).verdict, 'care', `${id} into the mixer`);
  }
});

test('the audio interface takes a guitar and a synth, and carries sound but no MIDI over USB', () => {
  assert.equal(devices['fifine-ampli1']?.kind, 'interface');
  assert.ok(desk.devices.some((d) => d.id === 'fifine-ampli1'));
  for (const from of ['tagima-purple.out', 'td3.out', 'boss-rv-6.outA']) {
    for (const to of ['in1', 'inst']) assert.equal(judge(findJack(devices, from), findJack(devices, `fifine-ampli1.${to}`)).verdict, 'works', `${from} into ${to}`);
  }
  const usb = judge(findJack(devices, 'fifine-ampli1.usb'), findJack(devices, 'computer.usb1'));
  assert.equal(usb.verdict, 'works');
  assert.match(usb.reason, /no MIDI/);
});

test('the two amps take guitars and pedals; the Marshall headphone jack is an output', () => {
  for (const id of ['marshall-mg10cd', 'orange-crush-20']) {
    assert.equal(devices[id]?.kind, 'amp', id);
    assert.equal(judge(findJack(devices, 'tagima-sunburst.out'), findJack(devices, `${id}.in`)).verdict, 'works');
    assert.equal(judge(findJack(devices, 'boss-rv-6.outA'), findJack(devices, `${id}.in`)).verdict, 'works');
    assert.equal(judge(findJack(devices, `${id}.phones`), findJack(devices, 'headphones.in')).verdict, 'works');
  }
  assert.equal(judge(findJack(devices, 'tagima-sunburst.out'), findJack(devices, 'orange-crush-20.aux')).verdict, 'care');
  const { sounds } = JSON.parse(readFileSync(new URL('../data/pedal-guide.json', import.meta.url), 'utf8'));
  for (const s of sounds) if (s.amp) {
    assert.equal(devices[s.amp.device]?.kind, 'amp', s.id);
    assert.ok(['clean', 'dirty'].includes(s.amp.channel), s.id);
  }
});

test('the controllers from the photos are there', () => {
  for (const id of CONTROLLERS) assert.equal(devices[id]?.kind, 'controller', id);
});

test('devices have the fields the views need', () => {
  for (const d of Object.values(devices)) {
    assert.ok(KINDS.includes(d.kind), `${d.id} kind ${d.kind}`);
    assert.ok(d.name, `${d.id} name`);
    assert.match(d.body, /^#[0-9A-F]{6}$/i, `${d.id} body colour`);
    assert.match(d.ink, /^#[0-9A-F]{6}$/i, `${d.id} ink colour`);
    for (const k of ['w', 'h', 'height']) assert.ok(d.size[k] > 0, `${d.id} size.${k}`);
    assert.ok(Array.isArray(d.jacks) && d.jacks.length > 0, `${d.id} has jacks`);
  }
});

test('jacks are well formed and sit on the side they claim', () => {
  for (const d of Object.values(devices)) {
    const ids = new Set();
    for (const j of d.jacks) {
      const where = `${d.id}.${j.id}`;
      assert.ok(!ids.has(j.id), `${where} duplicated`);
      ids.add(j.id);
      assert.ok(SIGNALS.includes(j.signal), `${where} signal ${j.signal}`);
      assert.ok(DIRS.includes(j.dir), `${where} dir ${j.dir}`);
      assert.ok(SIDES.includes(j.side), `${where} side ${j.side}`);
      assert.ok(STATUS.includes(j.status), `${where} status ${j.status}`);
      assert.ok(j.x >= 0 && j.x <= d.size.w && j.y >= 0 && j.y <= d.size.h, `${where} inside the panel`);
      const edge = { t: j.y === 0, b: j.y === d.size.h, l: j.x === 0, r: j.x === d.size.w, f: j.x > 0 && j.x < d.size.w && j.y > 0 && j.y < d.size.h }[j.side];
      assert.ok(edge, `${where} is on side ${j.side}`);
      if (j.signal === 'usb') assert.equal(j.dir, 'io', `${where} USB goes both ways`);
    }
  }
});

test('every confirmed fact points to a known source, every unconfirmed one to a check', () => {
  const facts = [];
  for (const d of Object.values(devices)) {
    for (const j of d.jacks) facts.push([`${d.id}.${j.id}`, j, d.kind]);
    for (const c of d.controls || []) facts.push([`${d.id} control ${c.id}`, c, d.kind]);
    if (d.power) facts.push([`${d.id} power`, d.power, d.kind]);
    for (const w of d.wireless || []) facts.push([`${d.id} wireless`, w, d.kind]);
    if (d.clock) facts.push([`${d.id} clock`, d.clock, d.kind]);
    if (d.model) facts.push([`${d.id} model`, d.model, d.kind]);
  }
  for (const [where, f, kind] of facts) {
    if (f.status === 'confirmed') assert.ok(sources[f.source], `${where} source "${f.source}" is not in sources.json`);
    if (f.status === 'generic') assert.equal(kind, 'helper', `${where}: only helpers can be generic`);
    if (f.status === 'unconfirmed' && kind !== 'helper' && where.includes('.')) {
      assert.ok(f.check, `${where} is unconfirmed and needs a PHASE-0 check`);
    }
  }
});

test('the desk places every device inside its bounds', () => {
  for (const p of desk.devices) {
    const d = devices[p.id];
    assert.ok(d, `desk lists unknown device ${p.id}`);
    assert.ok(p.x >= 0 && p.y >= 0 && p.x + d.size.w <= desk.width && p.y + d.size.h <= desk.height, `${p.id} fits on the desk`);
  }
});

test('devices on the desk do not overlap', () => {
  const boxes = desk.devices.map((p) => ({ id: p.id, x: p.x, y: p.y, w: devices[p.id].size.w, h: devices[p.id].size.h }));
  for (let i = 0; i < boxes.length; i++) {
    for (let k = i + 1; k < boxes.length; k++) {
      const a = boxes[i];
      const b = boxes[k];
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(apart, `${a.id} overlaps ${b.id}`);
    }
  }
});

test('every recipe cable resolves and the judge lets it through', () => {
  for (const [name, recipe] of Object.entries(desk.recipes)) {
    const used = new Set();
    for (const [k1, k2] of recipe.cables) {
      const r = judge(findJack(devices, k1), findJack(devices, k2));
      assert.notEqual(r.verdict, NO, `${name}: ${k1} → ${k2}: ${r.reason}`);
      for (const k of [k1, k2]) {
        assert.ok(!used.has(k), `${name}: ${k} takes two cables`);
        used.add(k);
      }
    }
  }
});

test('the pedal board: every pedal once, cabled in order, and the judge lets every cable through', () => {
  const guide = JSON.parse(readFileSync(new URL('../data/pedal-guide.json', import.meta.url), 'utf8'));
  const order = guide.chain.order;
  assert.deepEqual([...order].sort(), [...PEDALS].sort(), 'the chain holds each pedal once');
  assert.deepEqual(guide.chain.stages.flatMap((s) => s.pedals), order, 'the stages list the pedals in chain order');
  const board = desk.pedalboard;
  assert.equal(board.cables.length, order.length - 1);
  for (const [k1, k2] of [...board.cables, ...board.to, ['td3.out', board.input]]) {
    const r = judge(findJack(devices, k1), findJack(devices, k2));
    assert.notEqual(r.verdict, NO, `${k1} → ${k2}: ${r.reason}`);
  }
  assert.equal(board.input.split('.')[0], order[0]);
  assert.equal(board.output.split('.')[0], order.at(-1));
  for (const p of PEDALS) assert.ok(desk.devices.some((d) => d.id === p), `${p} sits on the desk`);
});

test('every pedal sound names a real source, pedals from the chain and settings for real devices', () => {
  const guide = JSON.parse(readFileSync(new URL('../data/pedal-guide.json', import.meta.url), 'utf8'));
  const ids = new Set();
  for (const s of guide.sounds) {
    assert.ok(!ids.has(s.id), `${s.id} unique`); ids.add(s.id);
    const src = findJack(devices, s.source);
    assert.equal(src.jack.signal, 'audio', `${s.id} source is audio`);
    assert.equal(src.jack.dir, 'out', `${s.id} source is an output`);
    assert.ok(s.on.length > 0 && s.on.every((p) => guide.chain.order.includes(p)), `${s.id} pedals are in the chain`);
    for (const st of s.settings) assert.ok(devices[st.device], `${s.id}: settings for ${st.device}`);
    assert.ok(s.listen.length > 20, `${s.id} says what to listen for`);
  }
});
