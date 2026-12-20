import { INITIAL_WORLD_STATE } from './initialWorld';
import type { LevelOneStep } from './levelOne';
import type { LevelTwoStep } from './levelTwo';
import type { FolderId, WorldFolder, WorldVisualState } from './types';

export interface WorldSaveData {
  version: 1;
  id: string;
  name: string;
  savedAt: string;
  lessonStep: LevelOneStep;
  levelTwoStep?: LevelTwoStep;
  activeFolderId?: FolderId;
  code: string;
  worldState: WorldVisualState;
  folders: WorldFolder[];
  historyLogs: string[];
}

const STORAGE_KEY = 'ide_de_deus_saves_v1';

export function loadSavedWorlds(): WorldSaveData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WorldSaveData[]) : [];
  } catch {
    return [];
  }
}

export function persistSavedWorlds(saves: WorldSaveData[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createSaveEntry(
  name: string,
  payload: Omit<WorldSaveData, 'version' | 'id' | 'name' | 'savedAt'>,
): WorldSaveData {
  const cleanName = name.trim() || 'Meu_Mundo';
  return {
    version: 1,
    id: `save-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    savedAt: new Date().toISOString(),
    ...payload,
  };
}

export function downloadSaveFile(save: WorldSaveData): void {
  const safeFileName = save.name
    .replace(/[^a-zA-Z0-9À-ÿ_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const blob = new Blob([JSON.stringify(save, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFileName || 'Meu_Mundo'}.world.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedSave(jsonText: string): WorldSaveData | null {
  try {
    const data = JSON.parse(jsonText) as Partial<WorldSaveData>;
    if (
      !data ||
      typeof data.code !== 'string' ||
      !data.worldState ||
      typeof data.worldState !== 'object' ||
      !Array.isArray(data.folders)
    ) {
      return null;
    }

    const step = data.lessonStep;
    const validStep: LevelOneStep =
      step === 1 || step === 2 || step === 3 || step === 4 ? step : 1;

    const l2 = data.levelTwoStep;
    const validLevelTwoStep: LevelTwoStep =
      l2 === 1 || l2 === 2 || l2 === 3 || l2 === 4 || l2 === 5 || l2 === 6 ? l2 : 1;

    const validFolderId: FolderId =
      data.activeFolderId === 'planetaTerra' ? 'planetaTerra' : 'sistemaSolar';

    return {
      version: 1,
      id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'Mundo_Importado',
      savedAt: typeof data.savedAt === 'string' ? data.savedAt : new Date().toISOString(),
      lessonStep: validStep,
      levelTwoStep: validLevelTwoStep,
      activeFolderId: validFolderId,
      code: data.code,
      worldState: { ...INITIAL_WORLD_STATE, ...data.worldState },
      folders: data.folders,
      historyLogs: Array.isArray(data.historyLogs) ? data.historyLogs : [],
    };
  } catch {
    return null;
  }
}
