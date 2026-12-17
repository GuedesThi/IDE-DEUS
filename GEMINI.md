# IDE de Deus — Regras do Projeto

Este repositório contém o jogo **IDE de Deus**, um simulador/puzzle em formato de IDE retrô-futurista onde o jogador programa a criação do Sistema Solar e da vida na Terra.

## Stack & Ferramentas
- **Web App:** Vite + React + TypeScript
- **Visualização 2D:** HTML5 Canvas (`2d` context) para órbita planetária, esfera de horizonte/planeta e radar/terminal ASCII
- **Áudio:** Web Audio API procedural (sem arquivos `.mp3`/`.wav` externos)
- **Testes / Build:** `npm run build`, `npx tsc --noEmit`, e testes unitários com Vitest para o motor/interpretador da DSL

## Idioma e Conteúdo
- **100% PT-BR** em toda a interface, mensagens de console, diagnósticos, missões e na linguagem fictícia `index.genesis`.
- **Regras da linguagem `index.genesis`:**
  - **Classes** começam com inicial maiúscula (`PascalCase`: `Estrela`, `Planeta`).
  - **Variáveis, instâncias e funções** com mais de uma palavra usam `snake_case` com `_` (ex.: `estrela_sol`, `criar_estrela`, `criar_planeta`, `planeta_terra`, `muita_chuva`).
  - O editor usa fonte estilo terminal Linux/Matrix (`--font-terminal`), comentários em cinza escuro (`#63636e`), cursor bloco verde neon (`#27ff6b`) e destaque de sintaxe na paleta da IDE.
- Nomes de arquivos e símbolos internos de código (TypeScript) devem ser em inglês técnico claro; textos exibidos ao jogador devem ser em PT-BR.

## Regras de Arquitetura
1. **Separação estrita entre simulação e UI:**
   - `src/engine/` (parser da DSL `index.genesis`, estado do universo, validação de missões) deve ser **puro TypeScript**, sem imports de React ou DOM.
   - `src/renderers/` cuida apenas do desenho 2D em `<canvas>` recebendo o estado imutável do mundo.
   - `src/audio/` encapsula a Web Audio API (com botão/estado de mudo respeitando autoplay do navegador).
   - `src/components/` contém apenas a interface da IDE e conecta estado ↔ editor ↔ visualizadores.
2. **Sem dependências externas desnecessárias:** não instalar bibliotecas pesadas (ex.: engines 3D, bibliotecas de áudio ou ícones gigantes) sem alinhamento prévio.
3. **Sem assets externos quebrados:** não referenciar URLs externas de imagens, fontes ou sons. Usar CSS, SVG inline e Canvas.
4. **Identidade Visual:** fundo preto puro (`#000000`), bordas e destaques magenta/rosa neon (`#E91E63`), barras e alertas amarelo âmbar (`#F5B82E`), telemetria ciano/verde (`#00D2D3`, `#2ECC71`), tipografia monoespaçada.

## Fluxo de Trabalho
- Consulte `docs/GDD.md` e `docs/ARCHITECTURE.md` antes de implementar novas features ou missões.
- Sempre valide alterações com `npx tsc --noEmit`, `npm run build` e teste visual no navegador.
- Sempre informe o usuário quando for recomendado trocar de modelo de IA ou nível de raciocínio dependendo da complexidade da tarefa atual.
