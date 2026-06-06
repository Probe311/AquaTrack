export interface WaterParameter {
  key: keyof WaterReading;
  label: string;
  unit: string;
  color: string;
  description: string;
  minSafe: number;
  maxSafe: number;
}

export interface WaterReading {
  id: string;
  date: string; // ISO string
  no2: number; // Nitrite
  no3: number; // Nitrate
  gh: number;  // General Hardness
  kh: number;  // Carbonate Hardness
  ph: number;  // pH
  cl2: number; // Chlorine
  co2: number; // Carbon Dioxide
  notes?: string;
  aquariumId?: string;
  temperature?: number; // °C, pour comparaison avec les espèces
}

export type FishDifficulty = 'très facile' | 'facile' | 'modéré' | 'difficile';

export interface FishSpecies {
  id: string;
  name: string;
  scientificName?: string;
  family?: string;
  sizeMinCm?: number;
  sizeMaxCm?: number;
  volumeMinL: number;
  populationMin: number;
  tempMinC: number;
  tempMaxC: number;
  phMin: number;
  phMax: number;
  ghMin?: number;
  ghMax?: number;
  difficulty?: FishDifficulty;
  robustness?: string;
  behavior?: string;
  availability?: string;
  sourceUrl?: string;
}

export interface Aquarium {
  id: string;
  name: string;
  volumeL: number;
  createdAt?: string;
}

export interface AquariumStock {
  id: string;
  aquariumId: string;
  speciesId: string;
  count: number;
}

export const PARAMETERS: WaterParameter[] = [
  { key: 'no2', label: 'NO₂ (Nitrites)', unit: 'mg/L', color: '#f87171', description: 'Toxique pour les poissons.', minSafe: 0, maxSafe: 0.5 },
  { key: 'no3', label: 'NO₃ (Nitrates)', unit: 'mg/L', color: '#fb923c', description: 'Nutriment pour plantes, toxique à haute dose.', minSafe: 0, maxSafe: 50 },
  { key: 'gh', label: 'GH (Dureté totale)', unit: '°dGH', color: '#60a5fa', description: 'Concentration en minéraux (Ca, Mg).', minSafe: 4, maxSafe: 20 },
  { key: 'kh', label: 'KH (Dureté carbonatée)', unit: '°dKH', color: '#818cf8', description: 'Pouvoir tampon du pH.', minSafe: 3, maxSafe: 15 },
  { key: 'ph', label: 'pH', unit: '', color: '#34d399', description: 'Acidité de l\'eau.', minSafe: 6.5, maxSafe: 8.0 },
  { key: 'cl2', label: 'Cl₂ (Chlore)', unit: 'mg/L', color: '#e879f9', description: 'Toxique, doit être nul.', minSafe: 0, maxSafe: 0 },
  { key: 'co2', label: 'CO₂', unit: 'mg/L', color: '#a3e635', description: 'Calculé automatiquement : 3 × KH × 10^(7 − pH). Zone idéale plantes : 15–35 mg/L.', minSafe: 15, maxSafe: 35 },
  { key: 'temperature', label: 'Température', unit: '°C', color: '#f59e0b', description: 'Température de l\'eau.', minSafe: 22, maxSafe: 28 },
];