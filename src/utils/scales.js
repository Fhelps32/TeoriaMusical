// Padrão diatônico base (Jônio). Os sete modos gregos são rotações dele:
// girar o overlay em -30° x "shift" alinha o padrão ao modo correspondente.
export const JONIO_INTERVALS = [0, 2, 4, 5, 7, 9, 11];

// Ordem dos modos e o deslocamento (em semitons) de cada um dentro do padrão
export const DIATONIC_MODES = [
  { id: 'maior', shift: 0 },
  { id: 'dorico', shift: 2 },
  { id: 'frigio', shift: 4 },
  { id: 'lidio', shift: 5 },
  { id: 'mixolidio', shift: 7 },
  { id: 'menor', shift: 9 },
  { id: 'locrio', shift: 11 },
];

// Escalas e modos: intervalos em semitons a partir da tônica
export const SCALES = [
  { id: 'maior', label: 'Maior (Jônio)', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'menor', label: 'Menor natural (Eólio)', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'menor-harmonica', label: 'Menor harmônica', intervals: [0, 2, 3, 5, 7, 8, 11] },
  { id: 'menor-melodica', label: 'Menor melódica', intervals: [0, 2, 3, 5, 7, 9, 11] },
  { id: 'penta-maior', label: 'Pentatônica maior', intervals: [0, 2, 4, 7, 9] },
  { id: 'penta-menor', label: 'Pentatônica menor', intervals: [0, 3, 5, 7, 10] },
  { id: 'blues', label: 'Blues', intervals: [0, 3, 5, 6, 7, 10] },
  { id: 'dorico', label: 'Dórico', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: 'frigio', label: 'Frígio', intervals: [0, 1, 3, 5, 7, 8, 10] },
  { id: 'lidio', label: 'Lídio', intervals: [0, 2, 4, 6, 7, 9, 11] },
  { id: 'mixolidio', label: 'Mixolídio', intervals: [0, 2, 4, 5, 7, 9, 10] },
  { id: 'locrio', label: 'Lócrio', intervals: [0, 1, 3, 5, 6, 8, 10] },
];
