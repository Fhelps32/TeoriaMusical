import { useEffect, useState } from 'react';
import NoteWheel from './components/NoteWheel';
import GuitarChord from './components/GuitarChord';
import PianoChord from './components/PianoChord';
import { identifyChord, displayNote } from './utils/chords';
import { SCALES } from './utils/scales';
import { syncPad, stopAll, setMuted } from './utils/padSynth';
import './App.css';

const SECTOR = 30;

// Modos gregos = rotações do padrão maior. O offset é o grau do padrão
// que fica na tônica (em semitons); a ordem segue o giro do overlay.
const MODE_CYCLE = ['maior', 'dorico', 'frigio', 'lidio', 'mixolidio', 'menor', 'locrio'];
const MODE_OFFSETS = { maior: 0, dorico: 2, frigio: 4, lidio: 5, mixolidio: 7, menor: 9, locrio: 11 };
const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];

export default function App() {
  const [selected, setSelected] = useState([]);
  const [rotation, setRotation] = useState(0);
  const [scaleId, setScaleId] = useState('');
  const [overlayRot, setOverlayRot] = useState(0);
  const [muted, setMutedState] = useState(false);

  // Índice da nota atualmente alinhada com a "Tônica" (topo do círculo)
  const tonicIndex = ((Math.round(-rotation / SECTOR) % 12) + 12) % 12;

  // Notas da escala escolhida, a partir da tônica atual
  const scale = SCALES.find((s) => s.id === scaleId);
  const scaleNotes = scale
    ? new Set(scale.intervals.map((interval) => (tonicIndex + interval) % 12))
    : new Set();

  // Escala atual é um modo grego? (aí o overlay pode ser girado)
  const isGreekMode = scaleId in MODE_OFFSETS;

  // Mantém o pad soando enquanto houver notas selecionadas
  useEffect(() => {
    syncPad(selected);
  }, [selected]);

  useEffect(() => stopAll, []);

  function toggleNote(index) {
    setSelected((prev) =>
      prev.includes(index) ? prev.filter((n) => n !== index) : [...prev, index]
    );
  }

  function rotateBy(steps) {
    setRotation((r) => Math.round(r / SECTOR) * SECTOR + steps * SECTOR);
  }

  function toggleMute() {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
  }

  function handleScaleChange(id) {
    setScaleId(id);
    // Ao escolher direto no select, posiciona o overlay de forma absoluta
    setOverlayRot(id in MODE_OFFSETS ? -MODE_OFFSETS[id] * SECTOR : 0);
  }

  // Gira o overlay para o próximo/anterior modo grego.
  // dir = 1 gira anti-horário (Jônio -> Dórico -> ...), dir = -1 o inverso.
  function rotateMode(dir) {
    const index = MODE_CYCLE.indexOf(scaleId);
    if (index === -1) return;
    const next = MODE_CYCLE[(index + dir + MODE_CYCLE.length) % MODE_CYCLE.length];
    const delta =
      dir === 1
        ? (MODE_OFFSETS[next] - MODE_OFFSETS[scaleId] + 12) % 12
        : -((MODE_OFFSETS[scaleId] - MODE_OFFSETS[next] + 12) % 12);
    setOverlayRot((r) => r - delta * SECTOR);
    setScaleId(next);
  }

  const chord = identifyChord(selected, tonicIndex);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Círculo das Notas</h1>
        <p>Gire o círculo para mudar a tônica e clique nas notas para montar o acorde</p>
      </header>

      <div className="wheel-controls">
        <button
          type="button"
          className="rotate-btn"
          onClick={() => rotateBy(-1)}
          aria-label="Girar no sentido anti-horário"
        >
          ⟲
        </button>
        <span className="tonic-info">
          Tônica: <strong>{displayNote(tonicIndex)}</strong>
        </span>
        <button
          type="button"
          className="rotate-btn"
          onClick={() => rotateBy(1)}
          aria-label="Girar no sentido horário"
        >
          ⟳
        </button>
        <button
          type="button"
          className={`rotate-btn mute-btn${muted ? ' mute-btn--on' : ''}`}
          onClick={toggleMute}
          aria-label={muted ? 'Reativar som' : 'Silenciar som'}
          title={muted ? 'Reativar som' : 'Silenciar som'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <div className="scale-row">
        <label htmlFor="scale-select">Escala:</label>
        <select
          id="scale-select"
          className="scale-select"
          value={scaleId}
          onChange={(e) => handleScaleChange(e.target.value)}
        >
          <option value="">Nenhuma</option>
          {SCALES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {isGreekMode && (
        <div className="mode-row">
          <button
            type="button"
            className="mode-btn"
            onClick={() => rotateMode(1)}
            aria-label="Girar overlay para o próximo modo"
          >
            ⟲
          </button>
          <span className="mode-label">Girar modos</span>
          <button
            type="button"
            className="mode-btn"
            onClick={() => rotateMode(-1)}
            aria-label="Girar overlay para o modo anterior"
          >
            ⟳
          </button>
        </div>
      )}

      <div className="main-area">
        <GuitarChord chord={chord} />
        <NoteWheel
          selected={selected}
          onToggleNote={toggleNote}
          rotation={rotation}
          onRotate={setRotation}
          scaleNotes={scaleNotes}
          scaleIntervals={isGreekMode ? MAJOR_INTERVALS : scale ? scale.intervals : []}
          overlayRotation={isGreekMode ? overlayRot : 0}
        />
        <PianoChord selected={selected} />
      </div>

      <div className="chord-result">
        <div className="chord-name">{chord.name ?? '—'}</div>
        <div className="chord-detail">{chord.detail}</div>
        {selected.length > 0 && (
          <button type="button" className="clear-btn" onClick={() => setSelected([])}>
            Limpar seleção
          </button>
        )}
      </div>
    </div>
  );
}
