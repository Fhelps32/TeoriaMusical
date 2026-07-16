import './PianoChord.css';

// Uma oitava: teclas brancas e pretas com seus índices de nota (0 = C)
const WHITE_KEYS = [0, 2, 4, 5, 7, 9, 11];
const BLACK_KEYS = [
  { note: 1, after: 0 },
  { note: 3, after: 1 },
  { note: 6, after: 3 },
  { note: 8, after: 4 },
  { note: 10, after: 5 },
];

const WHITE_W = 34;
const WHITE_H = 150;
const BLACK_W = 20;
const BLACK_H = 92;
const WIDTH = WHITE_W * 7;

export default function PianoChord({ selected }) {
  const selectedSet = new Set(selected);

  return (
    <div className="chord-panel">
      <h2 className="chord-panel-title">Piano</h2>
      {selected.length === 0 ? (
        <div className="chord-panel-empty">Monte um acorde no círculo</div>
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${WHITE_H}`}
          className="piano-diagram"
          role="img"
          aria-label="Notas do acorde no piano"
        >
          {WHITE_KEYS.map((note, i) => (
            <rect
              key={note}
              x={i * WHITE_W}
              y={0}
              width={WHITE_W}
              height={WHITE_H}
              className={`pk-white${selectedSet.has(note) ? ' pk-white--active' : ''}`}
            />
          ))}
          {BLACK_KEYS.map(({ note, after }) => (
            <rect
              key={note}
              x={(after + 1) * WHITE_W - BLACK_W / 2}
              y={0}
              width={BLACK_W}
              height={BLACK_H}
              className={`pk-black${selectedSet.has(note) ? ' pk-black--active' : ''}`}
            />
          ))}
          {/* Bolinha nas teclas ativas para reforçar */}
          {WHITE_KEYS.map((note, i) =>
            selectedSet.has(note) ? (
              <circle key={note} cx={i * WHITE_W + WHITE_W / 2} cy={WHITE_H - 22} r={7} className="pk-marker-dark" />
            ) : null
          )}
          {BLACK_KEYS.map(({ note, after }) =>
            selectedSet.has(note) ? (
              <circle key={note} cx={(after + 1) * WHITE_W} cy={BLACK_H - 18} r={6} className="pk-marker-light" />
            ) : null
          )}
        </svg>
      )}
    </div>
  );
}
