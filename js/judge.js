// SYNTH DESK: the cable judge.
// Pure functions, no DOM: the page and the Node tests share this file.
// A jack end is { device, jack }, where device is one object from data/devices/*.json
// and jack is one entry of its "jacks" array.

export const WORKS = 'works';
export const CARE = 'care';
export const NO = 'no';

const SIGNAL_NAMES = { audio: 'sound', midi: 'MIDI', usb: 'USB', sync: 'sync', cv: 'CV', gate: 'gate', exp: 'expression or footswitch' };

// Why two different signals do not meet. Keys are "from>to", after orienting output to input.
const MISMATCH = {
  'audio>midi': 'Sound is not a MIDI message: the device cannot read it.',
  'audio>sync': 'Sound is not a clock pulse: it may trigger, but not in time.',
  'midi>audio': 'MIDI is not sound: you get a data buzz in the headphones, or nothing.',
  'sync>audio': 'A sync pulse is a click, not an instrument.',
  'midi>sync': 'MIDI is a digital message, sync is an analog pulse: they do not understand each other.',
  'sync>midi': 'Sync is an analog pulse, MIDI is a digital message: they do not understand each other.',
};

function label(end) {
  return `${end.device.name} ${end.jack.label}`;
}

function isControlVoltage(signal) {
  return signal === 'cv' || signal === 'gate';
}

// The colour of the cable: the signal it carries, taken from the output end so the
// answer is the same whichever jack was tapped first.
export function cableSignal(a, b) {
  const s1 = a.jack.signal;
  const s2 = b.jack.signal;
  if (s1 === 'usb' || s2 === 'usb') return 'usb';
  if (s1 === s2) return s1;
  if (a.jack.dir === 'out' && b.jack.dir !== 'out') return s1;
  if (b.jack.dir === 'out' && a.jack.dir !== 'out') return s2;
  return s1 < s2 ? s1 : s2;
}

function judgeUsb(a, b) {
  if (a.jack.signal !== 'usb' || b.jack.signal !== 'usb') {
    const other = a.jack.signal === 'usb' ? b.jack.signal : a.jack.signal;
    return { verdict: NO, reason: `USB only connects to USB. The ${SIGNAL_NAMES[other]} signal needs its own jack.` };
  }
  const hostA = a.device.role === 'host';
  const hostB = b.device.role === 'host';
  if (hostA && hostB) return { verdict: NO, reason: 'Two computers do not talk MIDI over a USB cable.' };
  if (!hostA && !hostB) {
    return { verdict: NO, reason: 'Both are USB devices and neither is a host. You need a computer, or a USB MIDI host, in between.' };
  }
  const device = hostA ? b : a;
  const audio = (device.jack.carries || []).includes('audio');
  if (audio && !device.jack.carries.includes('midi')) {
    return { verdict: WORKS, reason: `Sound both ways: the ${device.device.name} records into the computer and plays what comes back. It carries no MIDI.` };
  }
  return {
    verdict: WORKS,
    reason: `MIDI both ways${audio ? `, and the ${device.device.name} audio reaches the computer too` : ''}. The computer passes it on to whichever device you choose.`,
  };
}

function judgeVoltage(from, to) {
  // Returns a verdict when the levels decide it, or null when they are fine or unknown.
  const volts = from.jack.volts;
  if (volts == null) return null;
  if (to.jack.maxVolts != null && volts > to.jack.maxVolts) {
    return { verdict: NO, reason: `${volts} V into an input rated for ${to.jack.maxVolts} V at most.` };
  }
  if (to.jack.minVolts != null && volts < to.jack.minVolts) {
    return { verdict: CARE, reason: `${volts} V may be too weak: this input wants more than ${to.jack.minVolts} V.` };
  }
  return null;
}

function judgeMidi(from, to) {
  const c1 = from.jack.connector;
  const c2 = to.jack.connector;
  const din1 = c1 === 'DIN';
  const din2 = c2 === 'DIN';
  if (din1 && din2) return { verdict: WORKS, reason: 'Classic 5-pin MIDI. Notes and clock get through.' };
  if (din1 !== din2) return { verdict: CARE, reason: 'One side is DIN and the other TRS: you need the right adapter.' };
  if (c1 === 'TRS-?' || c2 === 'TRS-?') {
    const unknown = c1 === 'TRS-?' ? from : to;
    return {
      verdict: CARE,
      reason: `TRS on both sides, but the ${unknown.device.name} TRS type (A or B) is not known. If nothing arrives, an A↔B adapter fixes it. Nothing breaks.`,
    };
  }
  if (c1 !== c2) return { verdict: CARE, reason: `${c1} into ${c2}: swap the wiring with an A↔B adapter. Nothing breaks.` };
  return { verdict: WORKS, reason: `${c1.replace('TRS-', 'TRS type ')} on both sides.` };
}

// "3.5mm-TRS" → "3.5", "6.35mm" → "6.35", anything else → null (unknown).
function plugSize(connector) {
  if (!connector) return null;
  if (connector.startsWith('3.5')) return '3.5';
  if (connector.startsWith('6.35')) return '6.35';
  return null;
}

function audioReason(from, to) {
  if (to.jack.through === 'filter') {
    return `The sound goes through the ${to.device.name} filter. A headphone output is hot for a filter input: turn the volume down first.`;
  }
  if (to.device.kind === 'pedal') {
    if (from.device.kind === 'guitar') return `Straight into the ${to.device.name}: guitar level is what pedals were made for.`;
    if (from.device.kind === 'pedal') return `Pedal into pedal: the ${from.device.name} feeds the ${to.device.name}, the classic chain.`;
    return `Into the ${to.device.name}. Pedals expect guitar level, so turn the ${from.device.name} down before it goes in.`;
  }
  if (to.device.kind === 'amp') {
    if (to.jack.id === 'aux') return `Into the ${to.device.name} AUX: it skips the guitar channels and stays clean.`;
    if (from.device.kind === 'guitar') return `The classic pair: straight into the ${to.device.name}.`;
    if (from.device.kind === 'pedal') return `The end of the chain into the ${to.device.name}, where a guitar would go.`;
    return `Into the ${to.device.name} guitar input. It expects guitar level: turn the ${from.device.name} down first. The speaker rounds the highs off.`;
  }
  if (to.device.kind === 'interface') {
    if (from.device.kind === 'guitar') return `${to.jack.label} takes a guitar directly.${to.jack.id === 'in1' ? ' Press the button beside it to the guitar side.' : ''}`;
    return `Into ${to.jack.label}. Start with the gain at the minimum, and keep 48V off.`;
  }
  if (to.device.role === 'mixer') return 'One mixer channel for this device.';
  if (to.device.role === 'listener') return 'Straight into the headphones. Start with the volume low.';
  return 'Sound out into sound in.';
}

function judgeAudio(from, to) {
  // Passive pickups are weak and lose their highs into an ordinary line input.
  const weak = from.device.kind === 'guitar' && to.device.kind !== 'pedal' && !(to.device.kind === 'amp' && to.jack.id === 'in') && !to.jack.hiz;
  const s1 = plugSize(from.jack.connector);
  const s2 = plugSize(to.jack.connector);
  const plugs = s1 && s2 && s1 !== s2 ? ' Use a cable with a 3.5 mm plug on one end and a 6.35 mm (1/4-inch) plug on the other.' : '';
  if (weak) return { verdict: CARE, reason: `The pickups are weak for the ${to.device.name}: it comes out quiet and dull. Nothing breaks. Go through a pedal first, or use an input marked Hi-Z.${plugs}` };
  return { verdict: WORKS, reason: audioReason(from, to) + plugs };
}

function core(a, b) {
  if (a.device.id === b.device.id) {
    return { verdict: NO, reason: 'Both jacks are on the same device. A cable connects one device to another.' };
  }
  if (a.jack.signal === 'usb' || b.jack.signal === 'usb') return judgeUsb(a, b);

  // Orient the cable from output to input.
  let from = a;
  let to = b;
  if (a.jack.dir === 'in' && b.jack.dir === 'out') { from = b; to = a; }
  if (from.jack.dir === to.jack.dir && from.jack.dir !== 'io') {
    return {
      verdict: NO,
      reason: from.jack.dir === 'out'
        ? 'Two outputs: the signals fight and nothing is received.'
        : 'Two inputs: both wait for a signal that never comes.',
    };
  }

  const s1 = from.jack.signal;
  const s2 = to.jack.signal;

  if (s1 === 'exp' || s2 === 'exp') {
    if (s1 === 'exp' && s2 === 'exp') return { verdict: NO, reason: 'Two control inputs: both wait for a pedal that is not there.' };
    const exp = s2 === 'exp' ? to : from;
    const other = s2 === 'exp' ? s1 : s2;
    return {
      verdict: NO,
      reason: `${exp.jack.label} on the ${exp.device.name} takes an expression pedal or a footswitch, not ${SIGNAL_NAMES[other]}. Nothing on this desk sends that yet.`,
    };
  }

  if (isControlVoltage(s1)) {
    if (isControlVoltage(s2)) return judgeVoltage(from, to) || { verdict: WORKS, reason: `${SIGNAL_NAMES[s1]} into ${SIGNAL_NAMES[s2]}.` };
    if (s1 === 'gate' && s2 === 'sync') {
      const level = judgeVoltage(from, to);
      if (level && level.verdict === NO) return level;
      if (to.jack.maxVolts == null) {
        return { verdict: CARE, reason: `GATE gives +${from.jack.volts} V and this input's rating is unknown: check it before plugging in.` };
      }
      return {
        verdict: CARE,
        reason: `GATE gives +${from.jack.volts} V and this input takes up to ${to.jack.maxVolts} V, so nothing breaks. But it advances one step per note played, not per beat.`,
      };
    }
    return { verdict: NO, reason: `This input does not take ${SIGNAL_NAMES[s1]}. CV and gate are for modular or semi-modular synths.` };
  }
  if (isControlVoltage(s2)) {
    return { verdict: NO, reason: `A ${SIGNAL_NAMES[s2]} input expects control voltage, not ${SIGNAL_NAMES[s1]}.` };
  }

  if (s1 !== s2) return { verdict: NO, reason: MISMATCH[`${s1}>${s2}`] || 'The signals are of different kinds.' };

  if (s1 === 'audio') return judgeAudio(from, to);
  if (s1 === 'sync') {
    const rates = to.device.clock && to.device.clock.syncRates;
    return judgeVoltage(from, to) || {
      verdict: WORKS,
      reason: 'One pulse per step carries the tempo from one device to the other. If it runs double or half, the two count different pulses.'
        + (rates ? ` Set the ${to.device.name} sync rate to match (it offers ${rates.join(', ')}).` : ''),
    };
  }
  if (s1 === 'midi') return judgeMidi(from, to);
  return { verdict: WORKS, reason: '' };
}

// The judge: { verdict, reason, signal, unconfirmed, title }.
export function judge(a, b) {
  const result = core(a, b);
  const unconfirmed = [a, b].filter((end) => end.jack.status === 'unconfirmed').map(label);
  return {
    ...result,
    signal: cableSignal(a, b),
    unconfirmed,
    title: `${label(a)} → ${label(b)}`,
  };
}

// "td3.sync" → { device, jack }, from a map of id → device.
export function findJack(devicesById, key) {
  const dot = key.lastIndexOf('.');
  const device = devicesById[key.slice(0, dot)];
  if (!device) throw new Error(`Unknown device in "${key}"`);
  const jack = device.jacks.find((j) => j.id === key.slice(dot + 1));
  if (!jack) throw new Error(`Unknown jack in "${key}"`);
  return { device, jack };
}
