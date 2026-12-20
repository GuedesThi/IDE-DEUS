import type { GenesisBlockOption } from './levelOne';
import type { DiagnosticItem, EarthEra } from './types';

export type LevelTwoStep = 1 | 2 | 3 | 4 | 5 | 6; // 6 = Nível 2 concluído

export interface LevelTwoLessonInfo {
  step: LevelTwoStep;
  title: string;
  instruction: string;
}

export const LEVEL_TWO_LESSONS: Record<LevelTwoStep, LevelTwoLessonInfo> = {
  1: {
    step: 1,
    title: 'Nível 2 • Etapa 1/5: A Lua e o Eixo da Terra',
    instruction:
      'Crie a Lua para gerar marés e estabilize a inclinação da Terra em 23.5° antes de clicar em EXECUTAR.',
  },
  2: {
    step: 2,
    title: 'Nível 2 • Etapa 2/5: Era Hadeana & Arqueana',
    instruction:
      'Resfrie a crosta terrestre, crie a atmosfera primitiva e desencadeie a chuva que formará os oceanos.',
  },
  3: {
    step: 3,
    title: 'Nível 2 • Etapa 3/5: Era Proterozoica',
    instruction:
      'Crie as primeiras cianobactérias nos oceanos e libere oxigênio (O2) na atmosfera (Grande Oxidação).',
  },
  4: {
    step: 4,
    title: 'Nível 2 • Etapa 4/5: Era Paleozoica',
    instruction:
      'Desenvolva a vida marinha (trilobitas e peixes), florestas de samambaias e os primeiros anfíbios.',
  },
  5: {
    step: 5,
    title: 'Nível 2 • Etapa 5/5: Era Mesozoica (Dinossauros)',
    instruction:
      'Configure o clima mesozoico e crie os dinossauros herbívoros e carnívoros para concluir o Nível 2.',
  },
  6: {
    step: 6,
    title: 'Nível 2 Concluído: Reino dos Dinossauros!',
    instruction:
      'Da formação da Lua à Era Mesozoica: a Terra atingiu o auge pré-histórico. Novos módulos em breve!',
  },
};

export const INITIAL_LEVEL_TWO_CODE = `// Nível 2: Evolução do Planeta Terra (/planetaTerra)
// Adicione os blocos da etapa atual e clique em EXECUTAR:
`;

export const LEVEL_TWO_STEP_1_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'lua',
    label: '+ Lua (384.400 km)',
    codeLine: '> Satelite satelite_lua = criar_satelite("Lua", orbita: "Terra", distancia_km: 384400)',
  },
  {
    id: 'eixo-terra',
    label: '+ Eixo da Terra (23.5°)',
    codeLine: '> planeta_terra.inclinacao(23.5)',
  },
];

export const LEVEL_TWO_STEP_2_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'resfriar-crosta',
    label: '+ Resfriar Crosta (85 °C)',
    codeLine: '> Geologia crosta_terrestre = resfriar_crosta(temperatura_c: 85)',
  },
  {
    id: 'atmosfera-primitiva',
    label: '+ Atmosfera Primitiva',
    codeLine: '> Atmosfera atmosfera_primitiva = criar_atmosfera(gases: "CO2 + Vapor", pressao: 1.2)',
  },
  {
    id: 'chuva-oceanos',
    label: '+ Chuva Torrencial (Oceanos)',
    codeLine: '> Clima chuva_primordial = criar_chuva(intensidade: 90, formar_oceanos: sim)',
  },
];

export const LEVEL_TWO_STEP_3_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'cianobacterias',
    label: '+ Cianobactérias (Oceanos)',
    codeLine: '> Vida cianobacterias = criar_vida("Cianobactérias", habitat: "Oceanos")',
  },
  {
    id: 'grande-oxidacao',
    label: '+ Grande Oxidação (21% O2)',
    codeLine: '> Atmosfera oxigenio_o2 = liberar_oxigenio(nivel: 21%)',
  },
];

export const LEVEL_TWO_STEP_4_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'vida-marinha',
    label: '+ Vida Marinha (Trilobitas)',
    codeLine: '> Fauna vida_marinha = criar_fauna("Trilobitas e Peixes", era: "Paleozoica")',
  },
  {
    id: 'florestas-samambaias',
    label: '+ Florestas de Samambaias',
    codeLine: '> Vegetacao floresta_primitiva = criar_vegetacao("Samambaias Gigantes", cobertura: 65%)',
  },
  {
    id: 'primeiros-anfibios',
    label: '+ Primeiros Anfíbios',
    codeLine: '> Fauna anfibios_terra = criar_fauna("Anfíbios", era: "Paleozoica")',
  },
];

export const LEVEL_TWO_STEP_5_BLOCKS: GenesisBlockOption[] = [
  {
    id: 'clima-mesozoico',
    label: '+ Clima Mesozoico (28 °C)',
    codeLine: '> Clima clima_mesozoico = configurar_clima(temperatura_c: 28, umidade: 75%)',
  },
  {
    id: 'dino-herbivoro',
    label: '+ Braquiossauro (Herbívoro)',
    codeLine: '> Dinossauro dino_herbivoro = criar_dinossauro("Braquiossauro", dieta: "Herbívoro", periodo: "Jurássico")',
  },
  {
    id: 'dino-carnivoro',
    label: '+ Tiranossauro Rex (Carnívoro)',
    codeLine: '> Dinossauro dino_carnivoro = criar_dinossauro("Tiranossauro Rex", dieta: "Carnívoro", periodo: "Cretáceo")',
  },
];

export function getBlocksForLevelTwoStep(step: LevelTwoStep): GenesisBlockOption[] {
  switch (step) {
    case 1:
      return LEVEL_TWO_STEP_1_BLOCKS;
    case 2:
      return LEVEL_TWO_STEP_2_BLOCKS;
    case 3:
      return LEVEL_TWO_STEP_3_BLOCKS;
    case 4:
      return LEVEL_TWO_STEP_4_BLOCKS;
    case 5:
      return LEVEL_TWO_STEP_5_BLOCKS;
    default:
      return [];
  }
}

export interface LevelTwoEvalResult {
  hasMoon: boolean;
  earthAxisStable: boolean;
  earthEra: EarthEra;
  earthTemperatureC: number;
  rainIntensity: number;
  cloudCover: number;
  sunIntensity: number;
  oxygenLevel: number;
  vegetationCoverage: number;
  hasOcean: boolean;
  hasMicroLife: boolean;
  hasMarineLife: boolean;
  hasAmphibians: boolean;
  hasHerbivoreDino: boolean;
  hasCarnivoreDino: boolean;
  dinosaursActive: boolean;
  nextStep: LevelTwoStep;
  advanced: boolean;
  hasError: boolean;
  diagnostics: DiagnosticItem[];
  summaryLog: string;
}

function parseNumberMatch(line: string | undefined, regex: RegExp, fallback: number): number {
  if (!line) return fallback;
  const m = line.match(regex);
  if (!m) return fallback;
  const parsed = Number(m[1].replace(',', '.'));
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function evaluateGenesisLevelTwo(
  code: string,
  currentStep: LevelTwoStep,
): LevelTwoEvalResult {
  const lines = code
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('//'));

  const moonLine = lines.find((l) =>
    /criar_satelite\s*\(\s*["']Lua["']/i.test(l),
  );
  const axisLine = lines.find((l) => /planeta_terra\.inclinacao\s*\(/i.test(l));
  const crustLine = lines.find((l) => /resfriar_crosta\s*\(/i.test(l));
  const atmoLine = lines.find((l) => /criar_atmosfera\s*\(/i.test(l));
  const rainLine = lines.find((l) => /criar_chuva\s*\(/i.test(l));
  const cyanoLine = lines.find((l) => /criar_vida\s*\(\s*["']Cianobact[eé]rias["']/i.test(l));
  const oxygenLine = lines.find((l) => /liberar_oxigenio\s*\(/i.test(l));
  const marineLine = lines.find((l) => /criar_fauna\s*\(\s*["']Trilobitas/i.test(l));
  const forestLine = lines.find((l) => /criar_vegetacao\s*\(/i.test(l));
  const amphibianLine = lines.find((l) => /criar_fauna\s*\(\s*["']Anf[ií]bios["']/i.test(l));
  const mesoClimateLine = lines.find((l) => /configurar_clima\s*\(/i.test(l));
  const herbDinoLine = lines.find((l) =>
    /criar_dinossauro\s*\([^)]*dieta:\s*["']Herb[ií]voro["']/i.test(l),
  );
  const carnDinoLine = lines.find((l) =>
    /criar_dinossauro\s*\([^)]*dieta:\s*["']Carn[ií]voro["']/i.test(l),
  );

  const hasMoon = Boolean(moonLine);
  const axisAngle = parseNumberMatch(axisLine, /inclinacao\s*\(\s*(-?\d+(?:[.,]\d+)?)/i, 0);
  const earthAxisStable = Boolean(axisLine) && axisAngle >= 18 && axisAngle <= 28;

  const crustTemp = parseNumberMatch(crustLine, /temperatura_c:\s*(-?\d+(?:[.,]\d+)?)/i, 1200);
  const rainIntensity = rainLine
    ? Math.max(0, Math.min(100, parseNumberMatch(rainLine, /intensidade:\s*(-?\d+(?:[.,]\d+)?)/i, 90)))
    : 0;
  const formsOcean = Boolean(rainLine) && /formar_oceanos:\s*sim/i.test(rainLine!) && rainIntensity >= 50;

  const oxygenLevel = oxygenLine
    ? Math.max(0, Math.min(100, parseNumberMatch(oxygenLine, /nivel:\s*(-?\d+(?:[.,]\d+)?)/i, 21)))
    : 0;
  const vegetationCoverage = forestLine
    ? Math.max(0, Math.min(100, parseNumberMatch(forestLine, /cobertura:\s*(-?\d+(?:[.,]\d+)?)/i, 65)))
    : 0;

  const mesoTemp = mesoClimateLine
    ? parseNumberMatch(mesoClimateLine, /temperatura_c:\s*(-?\d+(?:[.,]\d+)?)/i, 28)
    : crustLine
      ? crustTemp
      : 1200;

  const step1Done = hasMoon && earthAxisStable;
  const step2Done =
    step1Done &&
    Boolean(crustLine) &&
    crustTemp <= 100 &&
    Boolean(atmoLine) &&
    formsOcean;
  const step3Done = step2Done && Boolean(cyanoLine) && oxygenLevel >= 15;
  const step4Done =
    step3Done &&
    Boolean(marineLine) &&
    Boolean(forestLine) &&
    vegetationCoverage >= 40 &&
    Boolean(amphibianLine);
  const step5Done =
    step4Done &&
    Boolean(mesoClimateLine) &&
    mesoTemp >= 18 &&
    mesoTemp <= 38 &&
    Boolean(herbDinoLine) &&
    Boolean(carnDinoLine);

  let nextStep: LevelTwoStep = currentStep;
  if (step5Done) {
    nextStep = 6;
  } else if (step4Done) {
    nextStep = Math.max(currentStep, 5) as LevelTwoStep;
  } else if (step3Done) {
    nextStep = Math.max(currentStep, 4) as LevelTwoStep;
  } else if (step2Done) {
    nextStep = Math.max(currentStep, 3) as LevelTwoStep;
  } else if (step1Done) {
    nextStep = Math.max(currentStep, 2) as LevelTwoStep;
  } else {
    nextStep = 1;
  }

  let earthEra: EarthEra = 'primordial';
  if (step5Done || (step4Done && (Boolean(herbDinoLine) || Boolean(carnDinoLine)))) {
    earthEra = 'mesozoico';
  } else if (step3Done && (Boolean(marineLine) || Boolean(forestLine) || Boolean(amphibianLine))) {
    earthEra = 'paleozoico';
  } else if (step2Done && (Boolean(cyanoLine) || oxygenLevel > 0)) {
    earthEra = 'proterozoico';
  } else if (step1Done && (Boolean(crustLine) || Boolean(atmoLine) || Boolean(rainLine))) {
    earthEra = 'hadeano';
  }

  const diagnostics: DiagnosticItem[] = [];
  let hasError = false;

  if (axisLine && !earthAxisStable) {
    hasError = true;
    diagnostics.push({
      id: `axis-err-${Date.now()}`,
      level: 'error',
      message: `ERRO: inclinação de ${axisAngle.toFixed(1)}° instável! Mantenha entre 18° e 28° (ideal: 23.5°).`,
    });
  }

  if (crustLine && crustTemp > 100) {
    hasError = true;
    diagnostics.push({
      id: `crust-err-${Date.now()}`,
      level: 'error',
      message: `ERRO: crosta muito quente (${crustTemp}°C). Resfrie para <= 100°C para permitir água líquida.`,
    });
  }

  if (oxygenLine && oxygenLevel > 40) {
    diagnostics.push({
      id: `o2-warn-${Date.now()}`,
      level: 'warn',
      message: `AVISO: oxigênio em ${oxygenLevel}% (muito inflamável, ideal próximo de 21%).`,
    });
  }

  if (!hasMoon) {
    diagnostics.push({
      id: `moon-miss-${Date.now()}`,
      level: 'warn',
      message: 'sem satélite natural: adicione "+ Lua" e estabilize o eixo da Terra.',
    });
  } else if (step1Done) {
    diagnostics.push({
      id: `moon-ok-${Date.now()}`,
      level: 'ok',
      message: `Lua em órbita da Terra • eixo estabilizado em ${axisAngle.toFixed(1)}°`,
    });
  }

  if (formsOcean) {
    diagnostics.push({
      id: `ocean-ok-${Date.now()}`,
      level: 'ok',
      message: `oceanos formados (chuva primordial ${rainIntensity}%) • era ${earthEra.toUpperCase()}`,
    });
  }

  if (oxygenLevel >= 15) {
    diagnostics.push({
      id: `o2-ok-${Date.now()}`,
      level: 'ok',
      message: `Grande Oxidação concluída (${oxygenLevel}% de O2 na atmosfera)`,
    });
  }

  if (step4Done) {
    diagnostics.push({
      id: `paleo-ok-${Date.now()}`,
      level: 'ok',
      message: `florestas (${vegetationCoverage}%) e fauna paleozoica ativas em terra e mar`,
    });
  }

  if (step5Done) {
    diagnostics.unshift({
      id: `lvl2-done-${Date.now()}`,
      level: 'ok',
      message:
        'NÍVEL 2 CONCLUÍDO! Da Lua aos Dinossauros: a Terra atingiu a Era Mesozoica.',
    });
  } else if (!hasError) {
    const nextHintMap: Record<LevelTwoStep, string> = {
      1: 'próximo passo: crie a Lua e estabilize o eixo da Terra (23.5°)',
      2: 'próximo passo: resfrie a crosta, crie a atmosfera e forme os oceanos',
      3: 'próximo passo: crie as cianobactérias e libere oxigênio (O2)',
      4: 'próximo passo: crie trilobitas, florestas de samambaias e anfíbios',
      5: 'próximo passo: configure o clima mesozoico e crie os dinossauros',
      6: 'Nível 2 concluído!',
    };
    diagnostics.push({
      id: `lvl2-hint-${Date.now()}`,
      level: 'info',
      message: nextHintMap[nextStep],
    });
  }

  const cloudCover = step5Done
    ? 38
    : step3Done
      ? 28
      : rainLine
        ? Math.min(95, Math.max(45, rainIntensity))
        : atmoLine
          ? 60
          : 10;

  const sunIntensity = step5Done ? 82 : step3Done ? 72 : rainLine ? 35 : 55;
  const effectiveRain = step3Done ? 15 : rainIntensity;

  return {
    hasMoon,
    earthAxisStable,
    earthEra,
    earthTemperatureC: mesoTemp,
    rainIntensity: effectiveRain,
    cloudCover,
    sunIntensity,
    oxygenLevel,
    vegetationCoverage,
    hasOcean: formsOcean,
    hasMicroLife: Boolean(cyanoLine),
    hasMarineLife: Boolean(marineLine),
    hasAmphibians: Boolean(amphibianLine),
    hasHerbivoreDino: Boolean(herbDinoLine),
    hasCarnivoreDino: Boolean(carnDinoLine),
    dinosaursActive: Boolean(herbDinoLine) && Boolean(carnDinoLine),
    nextStep,
    advanced: nextStep > currentStep,
    hasError,
    diagnostics,
    summaryLog: `planetaTerra: Lua=${hasMoon ? 'sim' : 'não'} | Era=${earthEra} | O2=${oxygenLevel}%`,
  };
}
