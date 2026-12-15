import type { DiagnosticItem, WorldFolder, WorldVisualState } from './types';

export const INITIAL_FOLDERS: WorldFolder[] = [
  {
    id: 'sistemaSolar',
    label: '/sistemaSolar',
    fileName: 'sistemaSolar.ts',
    completed: false,
    locked: false,
    code: '',
  },
  {
    id: 'clima',
    label: '/clima',
    fileName: 'clima (Nível 2)',
    completed: false,
    locked: true,
    code: '',
  },
  {
    id: 'vegetacao',
    label: '/vegetação',
    fileName: 'vegetacao (Nível 2)',
    completed: false,
    locked: true,
    code: '',
  },
  {
    id: 'animais',
    label: '/animais',
    fileName: 'animais (Nível 3)',
    completed: false,
    locked: true,
    code: '',
  },
  {
    id: 'seresHumanos',
    label: '/seresHumanos',
    fileName: 'seresHumanos (Nível 4)',
    completed: false,
    locked: true,
    code: '',
  },
];

export const INITIAL_DIAGNOSTICS: DiagnosticItem[] = [
  {
    id: 'init-1',
    level: 'info',
    message: 'UNIVERSO VAZIO DETECTADO — Nível 1: Formar o Sistema Solar',
  },
  {
    id: 'init-2',
    level: 'warn',
    message: 'nenhuma estrela encontrada: siga a Lição 1 para criar o Sol',
  },
];

export const INITIAL_WORLD_STATE: WorldVisualState = {
  activeFolder: 'sistemaSolar',
  hasSun: false,
  inspectActive: true,
  focusedBody: null,
  hoveredBody: null,
  sunMass: 1.0,
  rainIntensity: 0,
  sunIntensity: 0,
  cloudCover: 0,
  horizonPitch: 0,
  horizonRoll: 0,
  viewYaw: 0,
  viewPitch: 0,
  viewZoom: 1,
  radarPanX: 0,
  radarPanY: 0,
  radarZoom: 1,
  radarDragging: false,
  radarCrosshairX: 0,
  radarCrosshairY: 0,
  humanThought: null,
  planets: [],
};
