# Arquitetura — IDE de Deus (v0.1)

## Estrutura de Pastas Planejada

```text
src/
├── engine/           # Lógica pura (sem React/DOM)
│   ├── dslParser.ts      # Parser da linguagem index.genesis (variáveis, <estilo>, se/senão)
│   ├── worldState.ts     # Estado do sistema solar, clima, vegetação e entidades
│   ├── missions.ts       # Definição das missões da campanha e validação de objetivos
│   └── diagnostics.ts    # Geração de logs e erros em PT-BR para o Console
├── renderers/        # Renderizadores Canvas 2D puros
│   ├── orbitCanvas.ts    # Sistema Solar 2D em UA (órbitas magenta, planetas verdes)
│   ├── horizonCanvas.ts  # Esfera de telemetria / clima (céu, solo, chuva, sol)
│   └── radarCanvas.ts    # Terminal matricial ASCII verde com mira amarela
├── audio/            # Web Audio API procedural
│   └── soundEngine.ts    # Tecla, executar, erro, sucesso, clique de UI
├── components/       # UI React da IDE
│   ├── TopBar.tsx
│   ├── CodeEditor.tsx    # Editor híbrido (texto + snippets + sliders inline)
│   ├── ConsolePanel.tsx  # Diagnósticos + botão HISTÓRICO
│   ├── FoldersPanel.tsx  # Pastas Mais Usadas
│   └── BottomDock.tsx
├── App.tsx           # Composição do layout da IDE e estado global
└── index.css         # Tema retrô-futurista (preto, magenta, âmbar, monospace)
```

## Fluxo de Dados
1. Usuário altera código no `CodeEditor` (texto, snippet ou slider).
2. Ao clicar em **EXECUTAR**, `dslParser.ts` interpreta o código da pasta ativa e produz um novo `WorldState` + lista de `Diagnostic[]`.
3. `missions.ts` verifica se os critérios da missão ativa foram atingidos e atualiza o progresso das pastas.
4. `soundEngine.ts` toca o feedback sonoro correspondente (sucesso, execução ou erro).
5. Os componentes de Canvas (`orbitCanvas`, `horizonCanvas`, `radarCanvas`) animam continuamente em `requestAnimationFrame` lendo o `WorldState` atual.
