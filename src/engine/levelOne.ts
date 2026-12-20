import type { DiagnosticItem, PlanetData } from './types';

export type LevelOneStep = 1 | 2 | 3 | 4; // 4 = Nível 1 concluído

export interface LessonInfo {
  step: LevelOneStep;
  title: string;
  instruction: string;
}

export interface GenesisBlockOption {
  id: string;
  label: string;
  codeLine: string;
}

export const LEVEL_ONE_LESSONS: Record<LevelOneStep, LessonInfo> = {
  1: {
    step: 1,
    title: 'Nível 1 • Etapa 1/3: Acender o Sol',
    instruction: 'Clique no bloco abaixo para criar o Sol e depois clique em EXECUTAR.',
  },
  2: {
    step: 2,
    title: 'Nível 1 • Etapa 2/3: Planetas Rochosos',
    instruction: 'Adicione os 4 planetas internos (Mercúrio, Vênus, Terra e Marte) e clique em EXECUTAR.',
  },
  3: {
    step: 3,
    title: 'Nível 1 • Etapa 3/3: Gigantes do Sistema',
    instruction: 'Adicione os 4 gigantes (Júpiter, Saturno, Urano e Netuno) para formar o Sistema Solar.',
  },
  4: {
    step: 4,
    title: 'Nível 1 Concluído: Sistema Solar Formado!',
    instruction:
      'Todos os 8 planetas estão em órbita! Acesse /planetaTerra para iniciar o Nível 2.',
  },
};

export const INITIAL_GENESIS_CODE = `// Adicione os blocos pelos botões acima e clique em EXECUTAR:
`;

export const STEP_1_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'sol',
    label: '+ Sol (1.00 massa)',
    codeLine: '> Estrela estrela_sol = criar_estrela("Sol", massa: 1.0)',
  },
];

export const STEP_2_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'mercurio',
    label: '+ Mercúrio (0.39 UA)',
    codeLine: '> Planeta planeta_mercurio = criar_planeta("Mercúrio", orbita: 0.39 UA)',
  },
  {
    id: 'venus',
    label: '+ Vênus (0.72 UA)',
    codeLine: '> Planeta planeta_venus = criar_planeta("Vênus", orbita: 0.72 UA)',
  },
  {
    id: 'terra',
    label: '+ Terra (1.00 UA)',
    codeLine: '> Planeta planeta_terra = criar_planeta("Terra", orbita: 1.00 UA)',
  },
  {
    id: 'marte',
    label: '+ Marte (1.52 UA)',
    codeLine: '> Planeta planeta_marte = criar_planeta("Marte", orbita: 1.52 UA)',
  },
];

export const STEP_3_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'jupiter',
    label: '+ Júpiter (5.20 UA)',
    codeLine: '> Planeta planeta_jupiter = criar_planeta("Júpiter", orbita: 5.20 UA)',
  },
  {
    id: 'saturno',
    label: '+ Saturno (9.58 UA)',
    codeLine: '> Planeta planeta_saturno = criar_planeta("Saturno", orbita: 9.58 UA, aneis: sim)',
  },
  {
    id: 'urano',
    label: '+ Urano (19.18 UA)',
    codeLine: '> Planeta planeta_urano = criar_planeta("Urano", orbita: 19.18 UA)',
  },
  {
    id: 'netuno',
    label: '+ Netuno (30.07 UA)',
    codeLine: '> Planeta planeta_netuno = criar_planeta("Netuno", orbita: 30.07 UA)',
  },
];

const PLANET_CATALOG: Record<string, { radiusPx: number; speed: number; hasRings?: boolean }> = {
  mercurio: { radiusPx: 4, speed: 0.65 },
  venus: { radiusPx: 6, speed: 0.45 },
  terra: { radiusPx: 7, speed: 0.35 },
  marte: { radiusPx: 5, speed: 0.27 },
  jupiter: { radiusPx: 12, speed: 0.16 },
  saturno: { radiusPx: 10, speed: 0.11, hasRings: true },
  urano: { radiusPx: 8, speed: 0.08 },
  netuno: { radiusPx: 7, speed: 0.06 },
};

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export interface LevelOneEvalResult {
  hasSun: boolean;
  sunMass: number;
  planets: PlanetData[];
  nextStep: LevelOneStep;
  advanced: boolean;
  hasError: boolean;
  diagnostics: DiagnosticItem[];
  summaryLog: string;
}

export function evaluateGenesisLevelOne(
  code: string,
  currentStep: LevelOneStep,
): LevelOneEvalResult {
  const lines = code
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('//'));

  const sunCreateLine = lines.find((l) => /criar_estrela\s*\(\s*["']Sol["']/i.test(l));
  const sunActive = Boolean(sunCreateLine);

  let sunMass = 1.0;
  if (sunCreateLine) {
    const createMassMatch = sunCreateLine.match(/massa:\s*(-?\d+(?:[.,]\d+)?)/i);
    if (createMassMatch) {
      const parsed = Number(createMassMatch[1].replace(',', '.'));
      if (!Number.isNaN(parsed) && parsed > 0) sunMass = parsed;
    }
  }

  // Allow overriding mass via estrela_sol.massa(2.0)
  lines.forEach((l) => {
    const methodMatch = l.match(/estrela_sol\.massa\s*\(\s*(-?\d+(?:[.,]\d+)?)\s*\)/i);
    if (methodMatch) {
      const parsed = Number(methodMatch[1].replace(',', '.'));
      if (!Number.isNaN(parsed) && parsed > 0) {
        sunMass = parsed;
      }
    }
  });

  const foundMap = new Map<string, PlanetData>();
  const planetRegex = /criar_planeta\s*\(\s*["']([^"']+)["']\s*,\s*orbita:\s*(-?\d+(?:[.,]\d+)?)\s*UA/i;

  lines.forEach((line) => {
    const m = line.match(planetRegex);
    if (!m) return;
    const rawName = m[1].trim();
    const au = Number(m[2].replace(',', '.'));
    if (Number.isNaN(au) || au <= 0) return;

    const key = normalizeName(rawName);
    const spec = PLANET_CATALOG[key] ?? { radiusPx: 6, speed: 0.25 };
    foundMap.set(key, {
      name: rawName,
      distanceAU: au,
      radiusPx: spec.radiusPx,
      angleRad: (foundMap.size * 1.15) % (Math.PI * 2),
      speed: spec.speed,
      hasRings: spec.hasRings,
      active: true,
    });
  });

  // Allow overriding orbit via planeta_terra.orbita(1.50 UA)
  const orbitOverrideRegex = /planeta_([a-zA-ZÀ-ÿ_]+)\.orbita\s*\(\s*(-?\d+(?:[.,]\d+)?)\s*(?:UA)?\s*\)/i;
  lines.forEach((line) => {
    const om = line.match(orbitOverrideRegex);
    if (!om) return;
    const key = normalizeName(om[1]);
    const au = Number(om[2].replace(',', '.'));
    const existing = foundMap.get(key);
    if (existing && !Number.isNaN(au) && au > 0) {
      foundMap.set(key, { ...existing, distanceAU: au });
    }
  });

  const planets = Array.from(foundMap.values());
  const keys = new Set(foundMap.keys());

  const hasRocky =
    keys.has('mercurio') && keys.has('venus') && keys.has('terra') && keys.has('marte');
  const hasGiants =
    keys.has('jupiter') && keys.has('saturno') && keys.has('urano') && keys.has('netuno');

  let nextStep: LevelOneStep = currentStep;
  if (sunActive && hasRocky && hasGiants) {
    nextStep = 4;
  } else if (sunActive && hasRocky) {
    nextStep = Math.max(currentStep, 3) as LevelOneStep;
  } else if (sunActive) {
    nextStep = Math.max(currentStep, 2) as LevelOneStep;
  }

  const advanced = nextStep > currentStep;
  const diagnostics: DiagnosticItem[] = [];

  if (!sunActive) {
    diagnostics.push({
      id: `sun-miss-${Date.now()}`,
      level: 'warn',
      message: 'nenhuma estrela encontrada: adicione o bloco "+ Sol" e clique em EXECUTAR',
    });
    return {
      hasSun: false,
      sunMass: 1.0,
      planets: [],
      nextStep: 1,
      advanced: false,
      hasError: true,
      diagnostics,
      summaryLog: 'index.genesis: aguardando criação do Sol',
    };
  }

  const sunOverload = sunMass > 2.5;
  if (sunOverload) {
    diagnostics.push({
      id: `sun-overload-${Date.now()}`,
      level: 'error',
      message: `ERRO: no Sistema Solar a massa do Sol (${sunMass.toFixed(2)}) não pode passar de 2.50!`,
    });
    return {
      hasSun: true,
      sunMass,
      planets,
      nextStep: Math.min(currentStep, 3) as LevelOneStep,
      advanced: false,
      hasError: true,
      diagnostics,
      summaryLog: `index.genesis: massa solar crítica (${sunMass.toFixed(2)} > 2.50)`,
    };
  }

  diagnostics.push({
    id: `sun-ok-${Date.now()}`,
    level: 'ok',
    message: `estrela central "Sol" ativa (${sunMass.toFixed(2)} massa solar)`,
  });

  if (planets.length > 0) {
    diagnostics.push({
      id: `pl-count-${Date.now()}`,
      level: 'info',
      message: `${planets.length} planeta(s) em órbita: ${planets.map((p) => p.name).join(', ')}`,
    });
  }

  if (nextStep === 4) {
    diagnostics.unshift({
      id: `lvl1-done-${Date.now()}`,
      level: 'ok',
      message: 'NÍVEL 1 CONCLUÍDO! Sistema Solar completo com 8 planetas.',
    });
  } else if (nextStep === 2 && !hasRocky) {
    diagnostics.push({
      id: `rocky-todo-${Date.now()}`,
      level: 'info',
      message: 'próximo passo: adicione Mercúrio, Vênus, Terra e Marte',
    });
  } else if (nextStep === 3 && !hasGiants) {
    diagnostics.push({
      id: `giants-todo-${Date.now()}`,
      level: 'info',
      message: 'próximo passo: adicione Júpiter, Saturno, Urano e Netuno',
    });
  }

  return {
    hasSun: true,
    sunMass,
    planets,
    nextStep,
    advanced,
    hasError: false,
    diagnostics,
    summaryLog: `index.genesis: Sol (${sunMass.toFixed(1)}x) + ${planets.length} planeta(s)`,
  };
}
