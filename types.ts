export interface Coordinates {
  lat: number;
  lon: number;
  ele: number; // Changed to required for chart logic, defaulting to 0 in utils if missing
  time?: string;
  distanceFromStart: number; // Cumulative distance in km
}

export interface GpxStats {
  totalDistanceKm: number;
  elevationGain: number;
  elevationMin: number;
  elevationMax: number;
  difficulty: 'Easy' | 'Moderate' | 'Hard' | 'Expert';
  points: Coordinates[];
  name?: string;
}

export interface GpxData {
  fileName: string;
  stats: GpxStats;
}