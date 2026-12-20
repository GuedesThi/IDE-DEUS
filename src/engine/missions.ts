import { parseGenesisCode } from './dslParser';
import type { DiagnosticItem, FolderId, WorldVisualState } from './types';

export interface MissionDefinition {
  folderId: FolderId;
  title: string;
  objective: string;
  hint: string;
}

export interface ExecutionResult {
  missionCompleted: boolean;
  hasError: boolean;
  diagnostics: DiagnosticItem[];
  nextVisualState: Partial<WorldVisualState>;
  summaryLog: string;
}

export const MISSIONS: Record<FolderId, MissionDefinition> = {
  sistemaSolar: {
    folderId: 'sistemaSolar',
    title: 'Missão 1: Calibrar Órbita Terrestre',
    objective: 'Ajuste a distância da Terra para 1.00 UA (entre 0.95 e 1.05 UA) e defina orbita: estavel.',
    hint: 'No bloco terra { ... }, altere distancia para 1.00 UA e orbita para estavel.',
  },
  planetaTerra: {
    folderId: 'planetaTerra',
    title: 'Nível 2: Evolução da Terra',
    objective: 'Crie a Lua e guie a Terra da Era Hadeana até a Era dos Dinossauros.',
    hint: 'Siga as 5 etapas em /planetaTerra usando os blocos index.genesis.',
  },
  clima: {
    folderId: 'clima',
    title: 'Missão 2: Ciclo da Chuva',
    objective: 'Faça muitaChuva atingir >= 5000 (ex: chuva * 5000) para ativar ceuNublado + muitaChuva.',
    hint: 'Altere "variável muitaChuva = chuva * 100" para "chuva * 5000" ou use o slider.',
  },
  vegetacao: {
    folderId: 'vegetacao',
    title: 'Missão 3: Equilíbrio da Floresta',
    objective: 'Resolva o alerta da var arvore deixando sol >= 60% e agua >= 60%.',
    hint: 'Aumente as variáveis sol e agua para pelo menos 60% e clique em EXECUTAR.',
  },
  animais: {
    folderId: 'animais',
    title: 'Módulo /animais',
    objective: 'Fauna estabilizada após remoção da var dinossauro.',
    hint: 'Experimente ajustar a atividade da fauna em <estilo>.',
  },
  seresHumanos: {
    folderId: 'seresHumanos',
    title: 'Módulo /seresHumanos',
    objective: 'Consciência humana conectada aos eventos climáticos.',
    hint: 'Altere a curiosidade ou a mensagem em alertar.pensamentoDoHumano.',
  },
};

function parseAU(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const m = raw.match(/(-?\d+(?:[.,]\d+)?)/);
  if (!m) return fallback;
  const val = Number(m[1].replace(',', '.'));
  return Number.isNaN(val) ? fallback : val;
}

export function evaluateFolderExecution(
  folderId: FolderId,
  code: string,
  currentState: WorldVisualState,
): ExecutionResult {
  const parsed = parseGenesisCode(code);
  const diagnostics: DiagnosticItem[] = [];
  const nextVisualState: Partial<WorldVisualState> = {
    activeFolder: folderId,
  };

  if (parsed.syntaxErrors.length > 0) {
    parsed.syntaxErrors.forEach((err, i) => {
      diagnostics.push({
        id: `syn-${Date.now()}-${i}`,
        level: 'error',
        message: `erro de sintaxe: ${err}`,
      });
    });

    return {
      missionCompleted: false,
      hasError: true,
      diagnostics,
      nextVisualState,
      summaryLog: `${folderId}: falha de sintaxe (${parsed.syntaxErrors.length} erro(s))`,
    };
  }

  parsed.consoleAlerts.forEach((msg, i) => {
    diagnostics.push({
      id: `alert-${Date.now()}-${i}`,
      level: 'warn',
      message: msg,
    });
  });

  if (parsed.humanThought) {
    nextVisualState.humanThought = parsed.humanThought;
  }

  if (folderId === 'sistemaSolar') {
    const terraStyle = parsed.styles['terra']?.properties ?? {};
    const distAU = parseAU(terraStyle['distancia'], 2.35);
    const orbita = (terraStyle['orbita'] ?? '').toLowerCase();
    const hasTerraShown =
      parsed.shownItems.length === 0 || parsed.shownItems.includes('terra');

    const updatedPlanets = currentState.planets.map((p) => {
      if (p.name === 'Terra') {
        return { ...p, distanceAU: distAU, active: hasTerraShown };
      }
      const key = p.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const active =
        parsed.shownItems.length === 0 ||
        parsed.shownItems.some((item) => item.toLowerCase() === key);
      return { ...p, active };
    });

    nextVisualState.planets = updatedPlanets;

    const distOk = distAU >= 0.95 && distAU <= 1.05;
    const orbitaOk = orbita === 'estavel' || orbita === 'estável';

    if (!distOk) {
      diagnostics.push({
        id: `sol-dist-${Date.now()}`,
        level: 'error',
        message: `terra.distancia em ${distAU.toFixed(2)} UA está fora da zona habitável (alvo: 1.00 UA)`,
      });
    }
    if (!orbitaOk) {
      diagnostics.push({
        id: `sol-orb-${Date.now()}`,
        level: 'warn',
        message: 'terra.orbita precisa estar definida como "estavel"',
      });
    }

    const completed = distOk && orbitaOk && hasTerraShown;
    if (completed) {
      diagnostics.unshift({
        id: `sol-ok-${Date.now()}`,
        level: 'ok',
        message: 'órbita da Terra calibrada em 1.00 UA! /sistemaSolar finalizado',
      });
    }

    return {
      missionCompleted: completed,
      hasError: !completed,
      diagnostics,
      nextVisualState,
      summaryLog: completed
        ? '/sistemaSolar: órbita estabilizada em 1.00 UA'
        : `/sistemaSolar: distância atual ${distAU.toFixed(2)} UA`,
    };
  }

  if (folderId === 'clima') {
    const muitaChuva =
      typeof parsed.variables['muitaChuva'] === 'number'
        ? parsed.variables['muitaChuva']
        : 0;
    const isRainingHeavy = parsed.shownItems.includes('muitaChuva');

    nextVisualState.rainIntensity = isRainingHeavy ? 85 : 15;
    nextVisualState.cloudCover = isRainingHeavy ? 82 : 20;
    nextVisualState.sunIntensity = isRainingHeavy ? 25 : 85;

    if (isRainingHeavy && muitaChuva >= 5000) {
      diagnostics.unshift({
        id: `cli-ok-${Date.now()}`,
        level: 'ok',
        message: 'a var muitaChuva está pronta para ser usada em index.mundo (/clima finalizado)',
      });
      return {
        missionCompleted: true,
        hasError: false,
        diagnostics,
        nextVisualState,
        summaryLog: `/clima: muitaChuva = ${muitaChuva} (chuva ativa)`,
      };
    }

    diagnostics.push({
      id: `cli-warn-${Date.now()}`,
      level: 'warn',
      message: `muitaChuva está em ${muitaChuva} — aumente para >= 5000 para choverMuito`,
    });

    return {
      missionCompleted: false,
      hasError: true,
      diagnostics,
      nextVisualState,
      summaryLog: `/clima: muitaChuva insuficiente (${muitaChuva})`,
    };
  }

  if (folderId === 'vegetacao') {
    const sol = typeof parsed.variables['sol'] === 'number' ? parsed.variables['sol'] : 0;
    const agua = typeof parsed.variables['agua'] === 'number' ? parsed.variables['agua'] : 0;
    const forestActive = parsed.shownItems.includes('florestaDensa');

    nextVisualState.sunIntensity = Math.min(100, Math.max(0, sol));
    nextVisualState.rainIntensity = Math.min(100, Math.max(0, agua));

    if (sol >= 60 && agua >= 60 && forestActive) {
      diagnostics.unshift({
        id: `veg-ok-${Date.now()}`,
        level: 'ok',
        message: 'florestaDensa germinada com sucesso! (/vegetação finalizado)',
      });
      return {
        missionCompleted: true,
        hasError: false,
        diagnostics,
        nextVisualState,
        summaryLog: `/vegetação: sol=${sol}%, agua=${agua}% (florestaDensa)`,
      };
    }

    if (diagnostics.length === 0) {
      diagnostics.push({
        id: `veg-warn-${Date.now()}`,
        level: 'warn',
        message: 'a var arvore precisa de mais var sol e var agua (>= 60%)',
      });
    }

    return {
      missionCompleted: false,
      hasError: true,
      diagnostics,
      nextVisualState,
      summaryLog: `/vegetação: sol=${sol}%, agua=${agua}% (insuficiente)`,
    };
  }

  diagnostics.unshift({
    id: `mod-ok-${Date.now()}`,
    level: 'ok',
    message: `módulo /${folderId} executado sem erros`,
  });

  return {
    missionCompleted: true,
    hasError: false,
    diagnostics,
    nextVisualState,
    summaryLog: `/${folderId}: executado sem erros`,
  };
}
