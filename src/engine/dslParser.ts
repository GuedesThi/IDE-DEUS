export interface ParsedStyleBlock {
  selector: string;
  properties: Record<string, string>;
}

export interface ParsedGenesisResult {
  variables: Record<string, number | string>;
  styles: Record<string, ParsedStyleBlock>;
  shownItems: string[];
  humanThought: string | null;
  consoleAlerts: string[];
  syntaxErrors: string[];
}

function stripPromptPrefix(line: string): string {
  return line.replace(/^\s*>\s?/, '').trim();
}

function parseNumericValue(
  raw: string,
  variables: Record<string, number | string>,
): number | string {
  const cleaned = raw.trim().replace(/^["']|["']$/g, '');

  // Handle multiplication expressions like "chuva * 5000"
  const mulMatch = cleaned.match(/^([a-zA-ZÀ-ÿ_][\wÀ-ÿ]*)\s*\*\s*(-?\d+(?:[.,]\d+)?)$/);
  if (mulMatch) {
    const varVal = variables[mulMatch[1]];
    const factor = Number(mulMatch[2].replace(',', '.'));
    if (typeof varVal === 'number' && !Number.isNaN(factor)) {
      return varVal * factor;
    }
  }

  // Handle percentages or unit-prefixed numbers like "60%", "1.00 UA", "1 gota de água"
  const numMatch = cleaned.match(/^(-?\d+(?:[.,]\d+)?)\s*(%|UA|km\/h|mm|gota.*)?$/i);
  if (numMatch) {
    const n = Number(numMatch[1].replace(',', '.'));
    if (!Number.isNaN(n)) return n;
  }

  return cleaned;
}

function evaluateCondition(
  cond: string,
  variables: Record<string, number | string>,
): boolean {
  const c = cond.replace(/^\(|\)$/g, '').trim();

  if (c === 'choverMuito') {
    const v = variables['muitaChuva'];
    return typeof v === 'number' && v >= 5000;
  }

  if (c === 'clima.muitaChuva') {
    const v = variables['muitaChuva'];
    return typeof v !== 'number' || v >= 5000;
  }

  // Support compound && conditions like "sol >= 60% && agua >= 60%"
  const parts = c.split('&&').map((p) => p.trim());
  if (parts.length > 1) {
    return parts.every((part) => evaluateCondition(part, variables));
  }

  const cmpMatch = c.match(
    /^([a-zA-ZÀ-ÿ_][\wÀ-ÿ]*)\s*(>=|<=|>|<|==)\s*(-?\d+(?:[.,]\d+)?)\s*%?$/,
  );
  if (cmpMatch) {
    const [, varName, op, rhsStr] = cmpMatch;
    const lhs = variables[varName];
    const rhs = Number(rhsStr.replace(',', '.'));
    if (typeof lhs !== 'number') return false;
    switch (op) {
      case '>=':
        return lhs >= rhs;
      case '<=':
        return lhs <= rhs;
      case '>':
        return lhs > rhs;
      case '<':
        return lhs < rhs;
      case '==':
        return lhs === rhs;
    }
  }

  return false;
}

export function parseGenesisCode(code: string): ParsedGenesisResult {
  const variables: Record<string, number | string> = {};
  const styles: Record<string, ParsedStyleBlock> = {};
  const shownItems: string[] = [];
  const consoleAlerts: string[] = [];
  const syntaxErrors: string[] = [];
  let humanThought: string | null = null;

  const lines = code.split(/\r?\n/);
  let inStyleTag = false;
  let currentSelector: string | null = null;
  let braceDepth = 0;

  // Track conditional branch execution stack: null = normal, true = executing, false = skipping
  const branchStack: Array<{ active: boolean; matched: boolean }> = [];

  const isExecuting = () => branchStack.every((b) => b.active);

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const line = stripPromptPrefix(rawLine);
    if (!line || line.startsWith('//')) return;

    if (line === '<estilo>') {
      if (inStyleTag) {
        syntaxErrors.push(`linha ${lineNum}: tag <estilo> já está aberta`);
      }
      inStyleTag = true;
      return;
    }

    if (line === '</estilo>') {
      if (!inStyleTag) {
        syntaxErrors.push(`linha ${lineNum}: </estilo> sem abertura <estilo>`);
      }
      inStyleTag = false;
      currentSelector = null;
      return;
    }

    if (inStyleTag) {
      const openSel = line.match(/^([a-zA-ZÀ-ÿ_][\wÀ-ÿ]*)\s*\{$/);
      if (openSel) {
        currentSelector = openSel[1];
        styles[currentSelector] = styles[currentSelector] ?? {
          selector: currentSelector,
          properties: {},
        };
        return;
      }

      if (line === '}') {
        currentSelector = null;
        return;
      }

      const propMatch = line.match(/^([a-zA-ZÀ-ÿ_][\wÀ-ÿ]*)\s*:\s*(.+?);?$/);
      if (propMatch && currentSelector) {
        styles[currentSelector].properties[propMatch[1]] = propMatch[2].trim();
        return;
      }

      syntaxErrors.push(`linha ${lineNum}: propriedade de <estilo> inválida ("${line}")`);
      return;
    }

    // Handle "} senão {"
    const elseMatch = line.match(/^\}\s*sen[aã]o\s*\{$/i);
    if (elseMatch) {
      const top = branchStack[branchStack.length - 1];
      if (!top) {
        syntaxErrors.push(`linha ${lineNum}: "senão" sem bloco "se" correspondente`);
      } else {
        top.active = !top.matched;
      }
      return;
    }

    // Handle "se ... {"
    const ifMatch = line.match(/^se\s+(.+?)\s*\{$/i);
    if (ifMatch) {
      braceDepth++;
      const parentActive = isExecuting();
      const condResult = parentActive ? evaluateCondition(ifMatch[1], variables) : false;
      branchStack.push({ active: parentActive && condResult, matched: condResult });
      return;
    }

    if (line === '}') {
      if (braceDepth <= 0) {
        syntaxErrors.push(`linha ${lineNum}: chave "}" inesperada`);
      } else {
        braceDepth--;
        branchStack.pop();
      }
      return;
    }

    if (!isExecuting()) return;

    // Variable declaration: "variável nome = valor"
    const varMatch = line.match(/^vari[aá]vel\s+([a-zA-ZÀ-ÿ_][\wÀ-ÿ]*)\s*=\s*(.+)$/i);
    if (varMatch) {
      const [, name, expr] = varMatch;
      variables[name] = parseNumericValue(expr, variables);
      return;
    }

    // mostrar (a + b + c)
    const showMatch = line.match(/^mostrar\s*\((.+)\)\s*;?$/i);
    if (showMatch) {
      const items = showMatch[1]
        .split('+')
        .map((s) => s.trim())
        .filter(Boolean);
      shownItems.push(...items);
      return;
    }

    // alertar.pensamentoDoHumano ("...")
    const thoughtMatch = line.match(/^alertar\.pensamentoDoHumano\s*\(\s*["'](.+?)["']\s*\)\s*;?$/i);
    if (thoughtMatch) {
      humanThought = thoughtMatch[1];
      return;
    }

    // alertar.console ("...")
    const consoleMatch = line.match(/^alertar\.console\s*\(\s*["'](.+?)["']\s*\)\s*;?$/i);
    if (consoleMatch) {
      consoleAlerts.push(consoleMatch[1]);
      return;
    }

    syntaxErrors.push(`linha ${lineNum}: comando não reconhecido ("${line}")`);
  });

  if (inStyleTag) {
    syntaxErrors.push('bloco <estilo> aberto sem fechamento </estilo>');
  }
  if (braceDepth > 0) {
    syntaxErrors.push('bloco "se/senão" aberto sem chave de fechamento "}"');
  }

  return {
    variables,
    styles,
    shownItems,
    humanThought,
    consoleAlerts,
    syntaxErrors,
  };
}
