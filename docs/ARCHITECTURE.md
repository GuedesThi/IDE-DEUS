# Arquitetura — IDE de Deus

## Estrutura Atual de Pastas (`src/`)

```text
src/
├── engine/               # Lógica pura (sem React/DOM, exceto saveSystem que usa localStorage/Blob)
│   ├── types.ts          # Tipos do mundo, planetas, diagnósticos e estado visual
│   ├── initialWorld.ts   # Estado inicial do universo vazio (vácuo cósmico) e módulos
│   ├── levelOne.ts       # Blocos index.genesis e avaliador das 3 etapas do Nível 1
│   ├── saveSystem.ts     # Persistência local, exportação .world.json e importação JSON
│   ├── dslParser.ts      # Protótipo inicial de parser (referência para Nível 2+)
│   ├── missions.ts       # Protótipo inicial de missões (referência para Nível 2+)
│   └── languages.ts      # Protótipo antigo multi-linguagem (não usado no fluxo atual)
├── renderers/            # Renderizadores Canvas 2D puros
│   ├── orbitCanvas.ts    # GPS Orbital 2D + hit-test de Sol e planetas (getOrbitBodyAtPoint)
│   ├── horizonCanvas.ts  # Telemetria 2D (vácuo, visão do sistema, close solar, horizonte planetário)
│   └── radarCanvas.ts    # Mapa de Pixels ASCII (ondas solares, continentes/água, mira +)
├── audio/
│   └── soundEngine.ts    # Web Audio API procedural (clique, execução, sucesso, erro, mudo)
├── components/           # UI React da IDE
│   ├── TopBar.tsx        # ARQUIVOS, EXECUTAR, DELETAR, Meu_Mundo.world, SALVAR/SAVES
│   ├── CodeEditor.tsx    # Editor híbrido por blocos + edição livre + cursor Matrix + syntax highlight
│   ├── CanvasView.tsx    # Wrapper responsivo de <canvas> com suporte a mouse e touch
│   ├── ConsolePanel.tsx  # Diagnósticos em PT-BR + botão HISTÓRICO
│   ├── FoldersPanel.tsx  # Módulos do Universo (/sistemaSolar e futuros níveis)
│   ├── SavesModal.tsx    # Modal para salvar, baixar, carregar, excluir e importar saves JSON
│   └── BottomDock.tsx    # Barra inferior de atalhos
├── App.tsx               # Estado global da IDE e integração entre editor, visores e saves
├── main.tsx              # Ponto de entrada React
└── index.css             # Tema retrô-futurista e layout responsivo mobile (@media max-width: 960px)
```

## Fluxo Principal de Execução
1. O jogador adiciona blocos em `index.genesis` pelos botões ou edita valores diretamente no `CodeEditor`.
2. Ao clicar em **EXECUTAR**, `evaluateGenesisLevelOne` valida o código, calcula massa solar, planetas e etapa do Nível 1.
3. `App.tsx` atualiza `WorldVisualState`, toca o feedback sonoro em `soundEngine` e registra no `ConsolePanel` / histórico.
4. `CanvasView` repassa o `WorldVisualState` para `horizonCanvas`, `radarCanvas` e `orbitCanvas` em `requestAnimationFrame`, tratando mouse e touch.
5. `SavesModal` e `saveSystem` serializam/restauram o estado completo via `localStorage` e arquivos `.world.json`.
