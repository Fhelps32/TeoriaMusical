import './GuitarChord.css';

// Formas móveis de acordes. Os números são deslocamentos de casa em relação
// à casa da fundamental; 'x' = corda abafada. Ordem: E A D G B e (grave -> agudo).
// Forma "E": fundamental na 6ª corda (E = índice 4)
const E_FORMS = {
  '': [0, 2, 2, 1, 0, 0],
  m: [0, 2, 2, 0, 0, 0],
  7: [0, 2, 0, 1, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  '7M': [0, 2, 1, 1, 0, 'x'],
  sus4: [0, 2, 2, 2, 0, 0],
  5: [0, 2, 2, 'x', 'x', 'x'],
};

// Forma "A": fundamental na 5ª corda (A = índice 9)
const A_FORMS = {
  '': ['x', 0, 2, 2, 2, 0],
  m: ['x', 0, 2, 2, 1, 0],
  7: ['x', 0, 2, 0, 2, 0],
  m7: ['x', 0, 2, 0, 1, 0],
  '7M': ['x', 0, 2, 1, 2, 0],
  sus2: ['x', 0, 2, 2, 0, 0],
  sus4: ['x', 0, 2, 2, 3, 0],
  6: ['x', 0, 2, 2, 2, 2],
  m6: ['x', 0, 2, 2, 1, 2],
  'm(7M)': ['x', 0, 2, 1, 1, 0],
  '°': ['x', 0, 1, 2, 1, 'x'],
  'm7(b5)': ['x', 0, 1, 0, 1, 'x'],
  '°7': ['x', 0, 1, 2, 1, 2],
  '(5+)': ['x', 0, 3, 2, 2, 1],
  add9: ['x', 0, 2, 4, 2, 0],
  5: ['x', 0, 2, 2, 'x', 'x'],
};

// Montagens abertas clássicas que têm prioridade sobre as formas móveis.
// Chave: `${índice da fundamental}|${sufixo}`. Casas absolutas, grave -> agudo.
const OPEN_SHAPES = {
  '0|': ['x', 3, 2, 0, 1, 0], // C
  '0|7M': ['x', 3, 2, 0, 0, 0], // C7M
  '0|7': ['x', 3, 2, 3, 1, 0], // C7
  '2|': ['x', 'x', 0, 2, 3, 2], // D
  '2|m': ['x', 'x', 0, 2, 3, 1], // Dm
  '2|7': ['x', 'x', 0, 2, 1, 2], // D7
  '2|m7': ['x', 'x', 0, 2, 1, 1], // Dm7
  '7|': [3, 2, 0, 0, 0, 3], // G
  '7|7': [3, 2, 0, 0, 0, 1], // G7
  '11|7': ['x', 2, 1, 2, 0, 2], // B7
};

// Monta o shape absoluto (casas reais) para o acorde, escolhendo a forma
// (E ou A) que resulta na posição mais baixa do braço
function buildShape(root, suffix) {
  const open = OPEN_SHAPES[`${root}|${suffix}`];
  if (open) return open;

  const candidates = [];
  if (E_FORMS[suffix] !== undefined) {
    candidates.push({ form: E_FORMS[suffix], base: (root - 4 + 12) % 12 });
  }
  if (A_FORMS[suffix] !== undefined) {
    candidates.push({ form: A_FORMS[suffix], base: (root - 9 + 12) % 12 });
  }
  if (candidates.length === 0) return null;

  candidates.sort((a, b) => a.base - b.base);
  const { form, base } = candidates[0];
  return form.map((offset) => (offset === 'x' ? 'x' : offset + base));
}

const WIDTH = 200;
const HEIGHT = 240;
const LEFT = 36;
const TOP = 46;
const STRING_GAP = 26;
const FRET_GAP = 36;
const N_FRETS = 5;

export default function GuitarChord({ chord }) {
  const hasChord = chord && chord.root !== undefined;
  const shape = hasChord ? buildShape(chord.root, chord.suffix) : null;

  if (!shape) {
    return (
      <div className="chord-panel">
        <h2 className="chord-panel-title">Violão</h2>
        <div className="chord-panel-empty">
          {hasChord ? 'Sem diagrama para este acorde' : 'Monte um acorde no círculo'}
        </div>
      </div>
    );
  }

  const fretted = shape.filter((f) => f !== 'x' && f > 0);
  const maxFret = Math.max(0, ...fretted);
  // Janela do diagrama: casas 1..5, ou desloca para acordes mais agudos
  const startFret = maxFret <= N_FRETS ? 1 : Math.min(...fretted);

  const stringX = (s) => LEFT + s * STRING_GAP;
  const fretY = (f) => TOP + (f - startFret + 1) * FRET_GAP;
  const dotY = (f) => fretY(f) - FRET_GAP / 2;

  return (
    <div className="chord-panel">
      <h2 className="chord-panel-title">Violão</h2>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="guitar-diagram" role="img" aria-label={`Diagrama do acorde ${chord.name} no violão`}>
        {/* Pestana / nut */}
        {startFret === 1 ? (
          <rect x={stringX(0) - 2} y={TOP - 6} width={STRING_GAP * 5 + 4} height={6} rx={2} className="gd-nut" />
        ) : (
          <text x={LEFT - 14} y={TOP + FRET_GAP / 2 + 5} className="gd-fret-number" textAnchor="middle">
            {startFret}ª
          </text>
        )}

        {/* Trastes */}
        {Array.from({ length: N_FRETS + 1 }, (_, i) => (
          <line key={i} x1={stringX(0)} y1={TOP + i * FRET_GAP} x2={stringX(5)} y2={TOP + i * FRET_GAP} className="gd-fret" />
        ))}

        {/* Cordas */}
        {Array.from({ length: 6 }, (_, s) => (
          <line key={s} x1={stringX(s)} y1={TOP} x2={stringX(s)} y2={TOP + N_FRETS * FRET_GAP} className="gd-string" />
        ))}

        {/* Marcadores: bolinha na casa, "o" solta, "x" abafada */}
        {shape.map((f, s) => {
          if (f === 'x') {
            return (
              <text key={s} x={stringX(s)} y={TOP - 14} className="gd-open-mark" textAnchor="middle">
                ✕
              </text>
            );
          }
          if (f === 0) {
            return (
              <circle key={s} cx={stringX(s)} cy={TOP - 18} r={6} className="gd-open-circle" />
            );
          }
          return <circle key={s} cx={stringX(s)} cy={dotY(f)} r={9} className="gd-dot" />;
        })}
      </svg>
    </div>
  );
}
