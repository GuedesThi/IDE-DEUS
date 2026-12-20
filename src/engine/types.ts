export type FolderId =
  | 'sistemaSolar'
  | 'planetaTerra'
  | 'clima'
  | 'vegetacao'
  | 'animais'
  | 'seresHumanos';

export type EarthEra =
  | 'primordial'
  | 'hadeano'
  | 'proterozoico'
  | 'paleozoico'
  | 'mesozoico';

export interface WorldFolder {
  id: FolderId;
  label: string;
  fileName: string;
  completed: boolean;
  locked: boolean;
  code: string;
}

export interface DiagnosticItem {
  id: string;
  level: 'ok' | 'info' | 'warn' | 'error';
  message: string;
}

export interface PlanetData {
  name: string;
  distanceAU: number;
  radiusPx: number;
  angleRad: number;
  speed: number;
  hasRings?: boolean;
  active: boolean;
}

export interface WorldVisualState {
  activeFolder: FolderId;
  hasSun: boolean;
  inspectActive: boolean;
  focusedBody: string | null; // 'sun' or planet name
  hoveredBody: string | null; // 'sun' or planet name
  sunMass: number;
  rainIntensity: number; // 0..100
  sunIntensity: number; // 0..100
  cloudCover: number; // 0..100
  horizonPitch: number; // -20..20
  horizonRoll: number; // -25..25
  viewYaw: number; // degrees/offset for camera pan
  viewPitch: number; // degrees/offset for camera tilt
  viewZoom: number; // 0.4..3.0 zoom factor
  radarPanX: number;
  radarPanY: number;
  radarZoom: number;
  radarDragging: boolean;
  radarCrosshairX: number;
  radarCrosshairY: number;
  humanThought: string | null;
  planets: PlanetData[];
  hasMoon: boolean;
  earthAxisStable: boolean;
  earthEra: EarthEra;
  earthTemperatureC: number;
  oxygenLevel: number;
  vegetationCoverage: number;
  hasOcean: boolean;
  hasMicroLife: boolean;
  hasMarineLife: boolean;
  hasAmphibians: boolean;
  hasHerbivoreDino: boolean;
  hasCarnivoreDino: boolean;
  dinosaursActive: boolean;
}
