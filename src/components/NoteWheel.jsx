import { useRef, useState } from 'react';
import { NOTES } from '../utils/chords';
import './NoteWheel.css';

// Graus fixos ao redor do círculo, no sentido horário a partir do topo
const DEGREES = [
  'Tônica',
  '2ªMenor',
  '2ªMaior',
  '3ªMenor',
  '3ªMaior',
  '4ªJusta',
  '5ªDim/4ªAum',
  '5ªJusta',
  '6ªMenor/5ªAum',
  '6ªMaior',
  '7ªMenor',
  '7ªMaior',
];

const SIZE = 800;
const CENTER = SIZE / 2;
const OUTER_R = 250; // borda do círculo
const NOTE_R = 185; // raio onde ficam os nomes das notas
const DEGREE_R = 300; // raio dos rótulos de graus (fixos, fora do círculo)
const SECTOR = 30; // 360 / 12

function polar(radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

// Caminho SVG da fatia (setor de 30°) da nota i
function sectorPath(i) {
  const p1 = polar(OUTER_R, i * SECTOR - 15);
  const p2 = polar(OUTER_R, i * SECTOR + 15);
  return `M ${CENTER} ${CENTER} L ${p1.x} ${p1.y} A ${OUTER_R} ${OUTER_R} 0 0 1 ${p2.x} ${p2.y} Z`;
}

// Ângulo (em graus) do ponteiro em relação ao centro do SVG
function pointerAngle(event, svg) {
  const rect = svg.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  return (Math.atan2(y, x) * 180) / Math.PI;
}

export default function NoteWheel({
  selected,
  onToggleNote,
  rotation,
  onRotate,
  scaleNotes = new Set(),
  scaleIntervals = [],
  overlayRotation = 0,
}) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handlePointerDown(e) {
    e.preventDefault();
    const noteEl = e.target.closest('[data-note]');
    dragRef.current = {
      startAngle: pointerAngle(e, svgRef.current),
      startRotation: rotation,
      moved: false,
      // Nota sob o ponteiro no início do gesto (para tratar clique no pointerup)
      noteIndex: noteEl ? Number(noteEl.dataset.note) : null,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    const drag = dragRef.current;
    if (!drag) return;
    // Botão já solto (pointerup perdido): encerra o arrasto e encaixa
    if (e.buttons === 0) {
      endDrag(false);
      return;
    }
    const delta = pointerAngle(e, svgRef.current) - drag.startAngle;
    if (Math.abs(delta) > 4) drag.moved = true;
    if (drag.moved) onRotate(drag.startRotation + delta, false);
  }

  function endDrag(allowToggle) {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (!drag) return;
    if (drag.moved) {
      // Encaixa na posição de 30° mais próxima
      onRotate(Math.round(rotation / SECTOR) * SECTOR, true);
    } else if (allowToggle && drag.noteIndex !== null) {
      // Gesto sem arrasto sobre uma nota = clique para selecionar.
      // (O evento click nativo não chega na nota por causa do setPointerCapture.)
      onToggleNote(drag.noteIndex);
    }
  }

  function handlePointerUp() {
    endDrag(true);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="note-wheel"
      role="img"
      aria-label="Círculo interativo das notas musicais"
    >
      {/* Rótulos fixos dos graus */}
      {DEGREES.map((label, i) => {
        const pos = polar(DEGREE_R, i * SECTOR);
        const long = label.length > 8;
        return (
          <text
            key={label}
            x={pos.x}
            y={pos.y}
            className={`degree-label${long ? ' degree-label--small' : ''}`}
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {label}
          </text>
        );
      })}

      {/* Fundo estático do círculo */}
      <circle cx={CENTER} cy={CENTER} r={OUTER_R} className="wheel-bg" />

      {/* Camada de fatias amarelas: não gira com a roda, mas pode ser girada
          de forma independente para alternar entre os modos gregos */}
      <g
        className="scale-overlay"
        style={{
          transform: `rotate(${overlayRotation}deg)`,
          transformOrigin: `${CENTER}px ${CENTER}px`,
        }}
      >
        {scaleIntervals.map((interval) => (
          <path key={interval} d={sectorPath(interval)} className="note-scale-slice" />
        ))}
      </g>

      {/* Marcador da tônica (triângulo apontando para o setor do topo) */}
      <polygon
        points={`${CENTER - 10},${CENTER - OUTER_R - 18} ${CENTER + 10},${CENTER - OUTER_R - 18} ${CENTER},${CENTER - OUTER_R - 4}`}
        className="tonic-marker"
      />

      {/* Roda giratória das notas */}
      <g
        className={`wheel${dragging ? ' wheel--dragging' : ''}`}
        style={{ transform: `rotate(${rotation}deg)`, transformOrigin: `${CENTER}px ${CENTER}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <circle cx={CENTER} cy={CENTER} r={OUTER_R} className="wheel-rim" />

        {/* Raios divisores (nas bordas dos setores, deslocados 15°) */}
        {NOTES.map((_, i) => {
          const inner = polar(18, i * SECTOR + 15);
          const outer = polar(OUTER_R, i * SECTOR + 15);
          return (
            <line
              key={i}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              className="wheel-spoke"
            />
          );
        })}

        <circle cx={CENTER} cy={CENTER} r={16} className="wheel-hub" />

        {/* Setores clicáveis + nomes das notas */}
        {NOTES.map((note, i) => {
          const angle = i * SECTOR;
          const pos = polar(NOTE_R, angle);
          const isSelected = selected.includes(i);
          const inScale = scaleNotes.has(i);
          const isSharp = note.includes('/');
          return (
            <g
              key={note}
              className={`note${isSelected ? ' note--selected' : ''}`}
              data-note={i}
            >
              {isSelected && <circle cx={pos.x} cy={pos.y} r={34} className="note-highlight" />}
              <circle cx={pos.x} cy={pos.y} r={38} className="note-hit" />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                className={`note-label${isSharp ? ' note-label--sharp' : ''}${inScale && !isSelected ? ' note-label--scale' : ''}`}
                style={{
                  transform: `rotate(${-rotation}deg)`,
                  transformOrigin: `${pos.x}px ${pos.y}px`,
                }}
              >
                {note}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
