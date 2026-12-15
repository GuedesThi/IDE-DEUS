export type LanguageId =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'java'
  | 'php'
  | 'c'
  | 'cpp';

export interface LanguageSpec {
  id: LanguageId;
  label: string;
  fileExt: string;
  commentPrefix: string;
  skeleton: string;
  insertBeforeEndMarker?: string;
  buildSunCall: (name: string, mass: number) => string;
  buildPlanetCall: (name: string, au: number) => string;
  starters: {
    step1Sun: string;
    step2Rocky: string;
    step3Giants: string;
  };
}

export const SUPPORTED_LANGUAGES: LanguageSpec[] = [
  {
    id: 'typescript',
    label: 'TypeScript',
    fileExt: 'sistemaSolar.ts',
    commentPrefix: '//',
    skeleton: `// API do Universo (Nível 1):
//   criarSol(nome: string, massaSolar: number)
//   criarPlaneta(nome: string, distanciaUA: number)
//
// Clique nos botões acima ou digite os comandos abaixo e clique em EXECUTAR:

`,
    buildSunCall: (name, mass) => `criarSol("${name}", ${mass.toFixed(1)});`,
    buildPlanetCall: (name, au) => `criarPlaneta("${name}", ${au.toFixed(2)});`,
    starters: {
      step1Sun: `criarSol("Sol", 1.0);`,
      step2Rocky: `criarPlaneta("Mercúrio", 0.39);
criarPlaneta("Vênus", 0.72);
criarPlaneta("Terra", 1.00);
criarPlaneta("Marte", 1.52);`,
      step3Giants: `criarPlaneta("Júpiter", 5.20);
criarPlaneta("Saturno", 9.58);
criarPlaneta("Urano", 19.18);
criarPlaneta("Netuno", 30.07);`,
    },
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    fileExt: 'sistemaSolar.js',
    commentPrefix: '//',
    skeleton: `// API do Universo (Nível 1):
//   criarSol(nome, massaSolar)
//   criarPlaneta(nome, distanciaUA)
//
// Clique nos botões acima ou digite os comandos abaixo e clique em EXECUTAR:

`,
    buildSunCall: (name, mass) => `criarSol("${name}", ${mass.toFixed(1)});`,
    buildPlanetCall: (name, au) => `criarPlaneta("${name}", ${au.toFixed(2)});`,
    starters: {
      step1Sun: `criarSol("Sol", 1.0);`,
      step2Rocky: `criarPlaneta("Mercúrio", 0.39);
criarPlaneta("Vênus", 0.72);
criarPlaneta("Terra", 1.00);
criarPlaneta("Marte", 1.52);`,
      step3Giants: `criarPlaneta("Júpiter", 5.20);
criarPlaneta("Saturno", 9.58);
criarPlaneta("Urano", 19.18);
criarPlaneta("Netuno", 30.07);`,
    },
  },
  {
    id: 'python',
    label: 'Python',
    fileExt: 'sistema_solar.py',
    commentPrefix: '#',
    skeleton: `# API do Universo (Nível 1):
#   criar_sol(nome: str, massa_solar: float)
#   criar_planeta(nome: str, distancia_ua: float)
#
# Clique nos botões acima ou digite os comandos abaixo e clique em EXECUTAR:

`,
    buildSunCall: (name, mass) => `criar_sol("${name}", ${mass.toFixed(1)})`,
    buildPlanetCall: (name, au) => `criar_planeta("${name}", ${au.toFixed(2)})`,
    starters: {
      step1Sun: `criar_sol("Sol", 1.0)`,
      step2Rocky: `criar_planeta("Mercúrio", 0.39)
criar_planeta("Vênus", 0.72)
criar_planeta("Terra", 1.00)
criar_planeta("Marte", 1.52)`,
      step3Giants: `criar_planeta("Júpiter", 5.20)
criar_planeta("Saturno", 9.58)
criar_planeta("Urano", 19.18)
criar_planeta("Netuno", 30.07)`,
    },
  },
  {
    id: 'java',
    label: 'Java',
    fileExt: 'SistemaSolar.java',
    commentPrefix: '//',
    skeleton: `// API do Universo (Nível 1):
//   criarSol(String nome, double massaSolar)
//   criarPlaneta(String nome, double distanciaUA)
public class SistemaSolar {
  public static void main(String[] args) {
    // Adicione os comandos aqui:
  }
}`,
    insertBeforeEndMarker: '  }\n}',
    buildSunCall: (name, mass) => `    criarSol("${name}", ${mass.toFixed(1)});`,
    buildPlanetCall: (name, au) => `    criarPlaneta("${name}", ${au.toFixed(2)});`,
    starters: {
      step1Sun: `    criarSol("Sol", 1.0);`,
      step2Rocky: `    criarPlaneta("Mercúrio", 0.39);
    criarPlaneta("Vênus", 0.72);
    criarPlaneta("Terra", 1.00);
    criarPlaneta("Marte", 1.52);`,
      step3Giants: `    criarPlaneta("Júpiter", 5.20);
    criarPlaneta("Saturno", 9.58);
    criarPlaneta("Urano", 19.18);
    criarPlaneta("Netuno", 30.07);`,
    },
  },
  {
    id: 'php',
    label: 'PHP',
    fileExt: 'sistema_solar.php',
    commentPrefix: '//',
    skeleton: `<?php
// API do Universo (Nível 1):
//   criarSol(string $nome, float $massaSolar)
//   criarPlaneta(string $nome, float $distanciaUA)
//
// Clique nos botões acima ou digite abaixo e clique em EXECUTAR:

`,
    buildSunCall: (name, mass) => `criarSol("${name}", ${mass.toFixed(1)});`,
    buildPlanetCall: (name, au) => `criarPlaneta("${name}", ${au.toFixed(2)});`,
    starters: {
      step1Sun: `criarSol("Sol", 1.0);`,
      step2Rocky: `criarPlaneta("Mercúrio", 0.39);
criarPlaneta("Vênus", 0.72);
criarPlaneta("Terra", 1.00);
criarPlaneta("Marte", 1.52);`,
      step3Giants: `criarPlaneta("Júpiter", 5.20);
criarPlaneta("Saturno", 9.58);
criarPlaneta("Urano", 19.18);
criarPlaneta("Netuno", 30.07);`,
    },
  },
  {
    id: 'c',
    label: 'C',
    fileExt: 'sistema_solar.c',
    commentPrefix: '//',
    skeleton: `// API do Universo (Nível 1):
//   criarSol(const char* nome, double massaSolar)
//   criarPlaneta(const char* nome, double distanciaUA)
int main(void) {
  // Adicione os comandos aqui:
  return 0;
}`,
    insertBeforeEndMarker: '  return 0;\n}',
    buildSunCall: (name, mass) => `  criarSol("${name}", ${mass.toFixed(1)});`,
    buildPlanetCall: (name, au) => `  criarPlaneta("${name}", ${au.toFixed(2)});`,
    starters: {
      step1Sun: `  criarSol("Sol", 1.0);`,
      step2Rocky: `  criarPlaneta("Mercúrio", 0.39);
  criarPlaneta("Vênus", 0.72);
  criarPlaneta("Terra", 1.00);
  criarPlaneta("Marte", 1.52);`,
      step3Giants: `  criarPlaneta("Júpiter", 5.20);
  criarPlaneta("Saturno", 9.58);
  criarPlaneta("Urano", 19.18);
  criarPlaneta("Netuno", 30.07);`,
    },
  },
  {
    id: 'cpp',
    label: 'C++',
    fileExt: 'sistema_solar.cpp',
    commentPrefix: '//',
    skeleton: `// API do Universo (Nível 1):
//   criarSol(const std::string& nome, double massaSolar)
//   criarPlaneta(const std::string& nome, double distanciaUA)
int main() {
  // Adicione os comandos aqui:
  return 0;
}`,
    insertBeforeEndMarker: '  return 0;\n}',
    buildSunCall: (name, mass) => `  criarSol("${name}", ${mass.toFixed(1)});`,
    buildPlanetCall: (name, au) => `  criarPlaneta("${name}", ${au.toFixed(2)});`,
    starters: {
      step1Sun: `  criarSol("Sol", 1.0);`,
      step2Rocky: `  criarPlaneta("Mercúrio", 0.39);
  criarPlaneta("Vênus", 0.72);
  criarPlaneta("Terra", 1.00);
  criarPlaneta("Marte", 1.52);`,
      step3Giants: `  criarPlaneta("Júpiter", 5.20);
  criarPlaneta("Saturno", 9.58);
  criarPlaneta("Urano", 19.18);
  criarPlaneta("Netuno", 30.07);`,
    },
  },
];

export function getLanguageSpec(id: LanguageId): LanguageSpec {
  return SUPPORTED_LANGUAGES.find((l) => l.id === id) ?? SUPPORTED_LANGUAGES[0];
}
