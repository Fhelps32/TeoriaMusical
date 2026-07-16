import { useEffect, useState } from 'react';
import NoteWheel from './components/NoteWheel';
import GuitarChord from './components/GuitarChord';
import PianoChord from './components/PianoChord';
import { identifyChord, displayNote } from './utils/chords';
import { syncPad, stopAll } from './utils/padSynth';
import './App.css';

const SECTOR = 30;

export default function App() {
  const [selected, setSelected] = useState([]);
  const [rotation, setRotation] = useState(0);

  // Índice da nota atualmente alinhada com a "Tônica" (topo do círculo)
  const tonicIndex = ((Math.round(-rotation / SECTOR) % 12) + 12) % 12;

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
      </div>

      <div className="main-area">
        <GuitarChord chord={chord} />
        <NoteWheel
          selected={selected}
          onToggleNote={toggleNote}
          rotation={rotation}
          onRotate={setRotation}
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
