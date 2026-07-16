// Sintetizador de pad usando Web Audio API.
// Cada nota selecionada vira uma "voz" que fica soando (sustain infinito)
// até a nota ser desmarcada ou a seleção ser limpa.

let ctx = null;
let master = null;
let muted = false;
const MASTER_LEVEL = 0.9;
const voices = new Map(); // índice da nota -> { oscs, gain }

// Frequência da nota (C3 como base, região confortável para pad)
function noteFrequency(index) {
  return 130.81 * Math.pow(2, index / 12);
}

function ensureContext() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Compressor suave no master para várias notas não estourarem
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 20;
    compressor.ratio.value = 6;

    master = ctx.createGain();
    master.gain.value = muted ? 0 : MASTER_LEVEL;
    master.connect(compressor);
    compressor.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function startVoice(index) {
  const audio = ensureContext();
  const freq = noteFrequency(index);
  const now = audio.currentTime;

  // Filtro passa-baixa deixa o timbre macio, de pad
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  filter.Q.value = 0.5;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.6); // ataque suave

  filter.connect(gain);
  gain.connect(master);

  // Duas serras levemente desafinadas + um triângulo uma oitava acima
  const detunes = [
    { type: 'sawtooth', freq, detune: -6, level: 1 },
    { type: 'sawtooth', freq, detune: 6, level: 1 },
    { type: 'triangle', freq: freq * 2, detune: 0, level: 0.4 },
  ];

  const oscs = detunes.map((d) => {
    const osc = audio.createOscillator();
    osc.type = d.type;
    osc.frequency.value = d.freq;
    osc.detune.value = d.detune;
    const oscGain = audio.createGain();
    oscGain.gain.value = d.level;
    osc.connect(oscGain);
    oscGain.connect(filter);
    osc.start(now);
    return osc;
  });

  voices.set(index, { oscs, gain });
}

function stopVoice(index) {
  const voice = voices.get(index);
  if (!voice) return;
  voices.delete(index);
  const now = ctx.currentTime;
  // Fade curtíssimo só para não dar estalo no alto-falante
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
  voice.gain.gain.linearRampToValueAtTime(0, now + 0.12);
  voice.oscs.forEach((osc) => osc.stop(now + 0.15));
}

/** Sincroniza as vozes com a lista de notas selecionadas. */
export function syncPad(selectedIndices) {
  const wanted = new Set(selectedIndices);
  for (const index of [...voices.keys()]) {
    if (!wanted.has(index)) stopVoice(index);
  }
  for (const index of wanted) {
    if (!voices.has(index)) startVoice(index);
  }
}

export function stopAll() {
  for (const index of [...voices.keys()]) stopVoice(index);
}

/** Silencia/reativa o som sem parar as vozes (elas continuam "tocando"). */
export function setMuted(value) {
  muted = value;
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(muted ? 0 : MASTER_LEVEL, now + 0.08);
}
