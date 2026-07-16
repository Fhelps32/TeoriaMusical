export const NOTES = [
  'C',
  'C#/Db',
  'D',
  'D#/Eb',
  'E',
  'F',
  'F#/Gb',
  'G',
  'G#/Ab',
  'A',
  'A#/Bb',
  'B',
];

// Nome "limpo" da nota para exibir no acorde (usa o sustenido por padrão)
export function displayNote(noteIndex) {
  return NOTES[noteIndex].split('/')[0];
}

// Fórmulas de acordes: intervalos em semitons a partir da fundamental
// Ordem importa: as mais específicas / comuns primeiro
const CHORD_FORMULAS = [
  { intervals: [0, 4, 7, 11], suffix: '7M' },
  { intervals: [0, 3, 7, 10], suffix: 'm7' },
  { intervals: [0, 4, 7, 10], suffix: '7' },
  { intervals: [0, 3, 6, 10], suffix: 'm7(b5)' },
  { intervals: [0, 3, 6, 9], suffix: '°7' },
  { intervals: [0, 3, 7, 11], suffix: 'm(7M)' },
  { intervals: [0, 4, 7, 9], suffix: '6' },
  { intervals: [0, 3, 7, 9], suffix: 'm6' },
  { intervals: [0, 2, 4, 7], suffix: 'add9' },
  { intervals: [0, 4, 7], suffix: '' },
  { intervals: [0, 3, 7], suffix: 'm' },
  { intervals: [0, 3, 6], suffix: '°' },
  { intervals: [0, 4, 8], suffix: '(5+)' },
  { intervals: [0, 2, 7], suffix: 'sus2' },
  { intervals: [0, 5, 7], suffix: 'sus4' },
  { intervals: [0, 7], suffix: '5' },
];

const INTERVAL_NAMES = [
  'Uníssono',
  '2ª Menor',
  '2ª Maior',
  '3ª Menor',
  '3ª Maior',
  '4ª Justa',
  '4ª Aum / 5ª Dim',
  '5ª Justa',
  '6ª Menor / 5ª Aum',
  '6ª Maior',
  '7ª Menor',
  '7ª Maior',
];

function sameSet(a, b) {
  return a.size === b.size && [...a].every((x) => b.has(x));
}

/**
 * Identifica o acorde a partir dos índices das notas selecionadas.
 * `preferredRoot` (índice da nota alinhada com a Tônica) tem prioridade
 * como fundamental quando estiver entre as notas selecionadas.
 */
export function identifyChord(selectedIndices, preferredRoot = null) {
  const pitches = [...new Set(selectedIndices)];

  if (pitches.length === 0) return { name: null, detail: 'Selecione notas no círculo' };

  if (pitches.length === 1) {
    return { name: displayNote(pitches[0]), detail: 'Nota isolada' };
  }

  if (pitches.length === 2) {
    const [a, b] = pitches;
    const interval = ((b - a) % 12 + 12) % 12;
    const name = `${displayNote(a)} + ${displayNote(b)}`;
    return { name, detail: `Intervalo: ${INTERVAL_NAMES[interval]}` };
  }

  const pitchSet = new Set(pitches);

  // Ordem de tentativa das fundamentais: nota preferida primeiro
  const roots = [...pitches];
  if (preferredRoot !== null && pitchSet.has(preferredRoot)) {
    roots.sort((x, y) => (x === preferredRoot ? -1 : y === preferredRoot ? 1 : 0));
  }

  for (const root of roots) {
    const intervals = new Set(pitches.map((p) => ((p - root) % 12 + 12) % 12));
    for (const formula of CHORD_FORMULAS) {
      if (sameSet(intervals, new Set(formula.intervals))) {
        return {
          name: `${displayNote(root)}${formula.suffix}`,
          detail: pitches.map(displayNote).join(' – '),
          root,
          suffix: formula.suffix,
        };
      }
    }
  }

  return {
    name: pitches.map(displayNote).join(' '),
    detail: 'Acorde não identificado',
  };
}
