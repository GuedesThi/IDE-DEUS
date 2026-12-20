# Mini GDD — IDE de Deus

## 1. Visão Geral
- **Título:** IDE de Deus (`Meu_Mundo.world`)
- **Gênero:** Puzzle / Simulação em formato de IDE retrô-futurista
- **Plataforma:** Web responsiva (Desktop e Mobile com suporte a mouse e touch)
- **Idioma:** 100% PT-BR

## 2. Fantasia, Linguagem e Estética
O jogador opera uma IDE divina de alto contraste (fundo preto `#000000`, bordas magenta `#E91E63`, destaques âmbar `#F5B82E`, telemetria ciano/verde `#00C4C7`, `#27FF6B`), programando na linguagem própria **`index.genesis`** através de blocos clicáveis e edição direta no terminal.

### Regras da Linguagem `index.genesis`
- **Classes:** inicial maiúscula (`Estrela`, `Planeta`).
- **Variáveis e funções:** `snake_case` com `_` (`estrela_sol`, `criar_estrela`, `criar_planeta`, `planeta_terra`).
- **Métodos de edição dinâmica:** `estrela_sol.massa(1.0)` e `planeta_<nome>.orbita(1.00 UA)`.
- **Visual do terminal:** fonte Linux/Matrix (`--font-terminal`), comentários em cinza escuro (`#63636e`), cursor bloco verde neon piscando sem atraso e syntax highlighting por tipo de token.

### Layout Principal
1. **Barra Superior (`TopBar`):** `ARQUIVOS`, `EXECUTAR`, `DELETAR`, título `Meu_Mundo.world` e `SALVAR/SAVES`.
2. **Editor `index.genesis (/sistemaSolar)`:** banner da etapa atual, botões construtores de blocos, botões `Remover último bloco` e `Remover linha atual`, e terminal editável.
3. **Esfera de Telemetria 2D:**
   - **Vácuo inicial:** espaço escuro com estrelas distantes em parallax.
   - **Sem astro focado (com astros criados):** visão de longe do Sistema Solar com o Sol e todos os planetas orbitando em suas cores reais.
   - **Sol focado:** bola de fogo pulsante em espaço escuro.
   - **Planeta focado:** horizonte nas cores reais do planeta com o Sol no céu (tamanho aparente proporcional à distância em UA).
   - **Controles:** arrastar (mouse/touch) gira a visão e atualiza os números ao redor; scroll dá zoom (`0.4x`–`3.0x`); duplo clique centraliza.
4. **Mapa de Pixels ASCII:**
   - **Sol focado:** ondas de fogo/plasma em caracteres ASCII.
   - **Planeta focado:** superfície em caracteres (ex.: Terra com continentes verdes e água azul-ciano; Marte, Vênus, Mercúrio e gigantes gasosos com padrões próprios).
   - **Controles:** arrastar (mouse/touch) move o mapa e a mira `+` acompanha a direção; ao soltar, a mira retoma movimento autônomo; scroll dá zoom (`0.5x`–`3.0x`); etiqueta de status com fundo escuro legível.
5. **Console de Diagnóstico + `HISTÓRICO`:** status em PT-BR e modal de log de execuções.
6. **Módulos do Universo:** `/sistemaSolar` ativo no Nível 1; `/clima`, `/vegetação`, `/animais` e `/seresHumanos` bloqueados para os próximos níveis.
7. **GPS Orbital 2D:** exibe o Sol e planetas em órbita. Hover mostra o nome; clique alterna foco nos visores e exibe `[ Terminal ]` para gerar comando de edição do astro selecionado.
8. **Dock Inferior:** atalhos visuais rápidos.

## 3. Campanha e Sistema de Saves
- **Nível 1 (Formar o Sistema Solar):**
  1. **Etapa 1/3:** criar o Sol (`estrela_sol`). Limite estável no Sistema Solar: massa `<= 2.50`.
  2. **Etapa 2/3:** criar os 4 planetas rochosos (`Mercúrio`, `Vênus`, `Terra`, `Marte`).
  3. **Etapa 3/3:** criar os 4 gigantes (`Júpiter`, `Saturno`, `Urano`, `Netuno`).
- **Sistema de Saves (`SALVAR/SAVES`):** lista persistida em `localStorage`, exportação automática para arquivo `.world.json` no PC, importação de arquivo `.json` e controle de mudo do áudio (`SOM: ATIVO / MUDO`).
- **Áudio:** Web Audio API procedural (clique de tecla, execução, erro e acorde de sucesso).

## 4. Próximos Níveis (Planejado)
- **Nível 2+:** desbloquear o interior dos planetas (`/clima`, `/vegetação`, `/animais`, `/seresHumanos`).
