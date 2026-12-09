// The judge rules from PLAN.md, one test per row, plus properties over every pair of jacks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadDevices } from './load.js';
import { judge, findJack, cableSignal, WORKS, CARE, NO } from '../js/judge.js';

const devices = loadDevices();
const end = (key) => findJack(devices, key);
const verdict = (k1, k2) => judge(end(k1), end(k2));

function expect(k1, k2, want, reasonPart) {
  const r = verdict(k1, k2);
  assert.equal(r.verdict, want, `${k1} → ${k2}: ${r.reason}`);
  if (reasonPart) assert.match(r.reason, reasonPart, `${k1} → ${k2}: ${r.reason}`);
  return r;
}

test('audio out into audio in works', () => {
  expect('stylophone-beat.out', 'mixer.in1', WORKS, /mixer channel/);
  expect('mixer.out', 'headphones.in', WORKS, /headphones/);
});

test('audio into a filter input works and warns about the level', () => {
  expect('fm1.out', 'td3.filter', WORKS, /TD-3 filter.*volume down/);
  expect('stylophone-s1.out', 'monotron.aux', WORKS, /monotron DELAY filter/);
});

test('two outputs or two inputs do not work', () => {
  expect('fm1.out', 'td3.out', NO, /Two outputs/);
  expect('mixer.in1', 'headphones.in', NO, /Two inputs/);
});

test('sound into MIDI or sync does not work', () => {
  expect('fm1.out', 'volca-fm2.midiin', NO, /not a MIDI message/);
  expect('fm1.out', 'td3.sync', NO, /not a clock pulse/);
  expect('volca-fm2.midiout', 'mixer.in1', NO, /MIDI is not sound/);
  expect('volca-fm2.syncout', 'mixer.in1', NO, /click/);
  expect('volca-fm2.midiout', 'td3.sync', NO, /digital message/);
});

test('sync out into sync in works, with the pulse caveat', () => {
  expect('volca-fm2.syncout', 'td3.sync', WORKS, /double or half/);
});

test('what the photos showed: TD-3 rates, MIDI OUT/THRU, no SYNC OUT, PHONES on the face', () => {
  expect('volca-fm2.syncout', 'td3.sync', WORKS, /2PPQ/);
  expect('td3.midiout', 'volca-fm2.midiin', CARE, /adapter/);
  expect('td3.phones', 'mixer.in1', WORKS);
  assert.ok(!devices.td3.jacks.some((j) => j.signal === 'sync' && j.dir === 'out'), 'TD-3 has no SYNC OUT');
  assert.equal(devices.monotron.name, 'monotron DELAY');
});

test('the nanoKEY2 reaches the synths only through the computer', () => {
  expect('nanokey2.usb', 'computer.usb1', WORKS);
  expect('nanokey2.usb', 'fm1.usb', NO, /neither is a host/);
});

test('pedals: synths go in turned down, pedals chain, plugs of two sizes need the right cable', () => {
  expect('td3.out', 'big-muff-pi.in', WORKS, /guitar level/);
  expect('stylophone-s1.out', 'fender-chorus.in', WORKS, /3\.5 mm plug on one end and a 6\.35 mm/);
  expect('big-muff-pi.out', 'boss-rv-6.inA', WORKS, /classic chain/);
  expect('boss-rv-6.outA', 'mixer.in1', WORKS, /mixer channel.*6\.35 mm/);
  expect('fender-chorus.out', 'boss-sd-1.out', NO, /Two outputs/);
});

test('EXP, CTL and REMOTE jacks take a pedal or a footswitch, nothing on the desk', () => {
  expect('td3.out', 'boss-ph-3.exp', NO, /expression pedal or a footswitch, not sound/);
  expect('td3.gate', 'boss-ds-2.remote', NO, /not gate/);
  expect('boss-ph-3.exp', 'boss-rv-6.exp', NO, /Two inputs|Two control inputs/);
});

test('the TD-3 gate into the volca sync is care, not danger', () => {
  expect('td3.gate', 'volca-fm2.syncin', CARE, /up to 20 V.*one step per note/);
});

test('two USB devices without a host do not work', () => {
  expect('fm1.usb', 'td3.usb', NO, /neither is a host/);
});

test('a USB device into the computer works, and the FM-1 also carries audio', () => {
  expect('fm1.usb', 'computer.usb1', WORKS, /FM-1 audio reaches the computer/);
  const td3 = expect('td3.usb', 'computer.usb2', WORKS);
  assert.doesNotMatch(td3.reason, /audio/);
  expect('computer.usb1', 'computer.usb2', NO, /same device/);
});

test('USB into anything else does not work', () => {
  expect('fm1.usb', 'mixer.in1', NO, /USB only connects to USB/);
});

test('MIDI connectors: same type works, mixed or unknown types are care', () => {
  expect('midi-interface.trs', 'volca-fm2.midiin', WORKS, /TRS type A on both sides/);
  expect('midi-interface.din', 'td3.midiin', WORKS, /5-pin/);
  expect('midi-interface.trs', 'td3.midiin', CARE, /adapter/);
  expect('volca-fm2.midiout', 'fm1.midiin', CARE, /FM-1 TRS type .* not known/);
});

test('CV and gate into a device without CV in do not work', () => {
  expect('td3.cv', 'mixer.in1', NO, /does not take CV/);
  expect('td3.cv', 'volca-fm2.syncin', NO, /does not take CV/);
  expect('fm1.out', 'td3.gate', NO, /Two outputs/);
});

test('a jack on the same device never connects', () => {
  expect('td3.out', 'td3.filter', NO, /same device/);
});

test('levels decide when they are known', () => {
  const hot = { device: { id: 'x', name: 'X' }, jack: { id: 'o', label: 'SYNC OUT', signal: 'sync', dir: 'out', volts: 12 } };
  const weak = { device: { id: 'y', name: 'Y' }, jack: { id: 'o', label: 'SYNC OUT', signal: 'sync', dir: 'out', volts: 1.5 } };
  const small = { device: { id: 'z', name: 'Z' }, jack: { id: 'i', label: 'SYNC IN', signal: 'sync', dir: 'in', maxVolts: 5 } };
  assert.equal(judge(hot, small).verdict, NO);
  assert.equal(judge(weak, end('td3.sync')).verdict, CARE);
});

test('unconfirmed jacks are named in the result', () => {
  const r = verdict('nanokey2.usb', 'computer.usb1');
  assert.deepEqual(r.unconfirmed, ['nanoKEY2 USB']);
  assert.deepEqual(verdict('volca-fm2.syncout', 'td3.sync').unconfirmed, []);
});

test('over every pair of jacks: a verdict, a reason, the same answer both ways', () => {
  const all = Object.values(devices).flatMap((device) => device.jacks.map((jack) => ({ device, jack })));
  let pairs = 0;
  for (let i = 0; i < all.length; i++) {
    for (let k = i + 1; k < all.length; k++) {
      const ab = judge(all[i], all[k]);
      const ba = judge(all[k], all[i]);
      assert.ok([WORKS, CARE, NO].includes(ab.verdict), ab.title);
      assert.ok(ab.reason.length > 10, `${ab.title} has a reason`);
      assert.equal(ab.verdict, ba.verdict, `${ab.title} is symmetric`);
      assert.equal(ab.signal, cableSignal(all[k], all[i]), `${ab.title} cable colour is symmetric`);
      pairs++;
    }
  }
  const jacks = all.length;
  assert.equal(pairs, (jacks * (jacks - 1)) / 2, 'every pair was judged');
});
