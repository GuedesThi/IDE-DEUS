# Mini GDD — IDE de Deus

## 1. Visão Geral
- **Título:** IDE de Deus (`Meu_Mundo.world`)
- **Gênero:** Puzzle / Simulação em formato de IDE retrô-futurista
- **Plataforma inicial:** Web (desktop browser), com arquitetura limpa para futura adaptação desktop/mobile.
- **Idioma:** 100% PT-BR.

## 2. Fantasia e Estética
O jogador opera uma interface de desenvolvimento divina de alto contraste (preto puro, bordas magenta, barras de status amarelas e monitores verdes/ciano), escrevendo e corrigindo código em uma linguagem fictícia em português (`index.genesis`) para criar o Sistema Solar, o clima, a vegetação e a vida.

### Layout Principal (baseado no conceito visual)
1. **Barra Superior:** `ARQUIVOS`, `EXECUTAR`, `DELETAR`, título `Meu_Mundo.world`, `NOVAS FUNÇÕES`, `TERMINAL`, `MAPA`, `CONFIGURAÇÕES`.
2. **Editor Principal (`index.genesis`):** mostra o arquivo da pasta ativa (ex.: `/clima`, `/sistemaSolar`, `/vegetação`), com edição de texto + snippets clicáveis + sliders de propriedades.
3. **Esfera de Telemetria / Horizonte 2D:** indicador visual do planeta/clima atual (céu ciano, solo verde, inclinação, nuvens, chuva).
4. **Monitor ASCII / Radar:** grade matricial verde com mira amarela exibindo densidade/atividade dos elementos ativos.
5. **Console de Diagnóstico + `HISTÓRICO`:** status geral (`O PROGRAMA ESTÁ RODANDO SEM NENHUM ERRO.....` ou alertas) e linhas de diagnóstico com barras amarelas (ex.: *"a var arvore precisa de mais var sol e var agua"*).
6. **Pastas Mais Usadas:** lista rápida de módulos do mundo (`/sistemaSolar`, `/clima`, `/vegetação`, `/animais`, `/seresHumanos`) com status de conclusão.
7. **Visualizador Orbital 2D:** sistema solar em perspectiva 2D com órbitas magenta, planetas verdes e etiquetas em Unidades Astronômicas (`0.39 UA`, `1.00 UA`, `9.58 UA`, etc.).
8. **Dock Inferior:** atalhos rápidos em blocos magenta e amarelo.

## 3. Core Loop (Campanha Guiada)
1. O jogador seleciona uma pasta com bug ou objetivo pendente (ex.: `/sistemaSolar`, `/clima`, `/vegetação`).
2. Lê os diagnósticos no console para entender o que falta ou está quebrado.
3. Edita o código `index.genesis` (digitando, usando snippets clicáveis ou ajustando sliders em `<estilo>`).
4. Clica em **EXECUTAR**: o interpretador avalia o código, toca o som de execução/sucesso/erro, atualiza os 3 visualizadores 2D e verifica os critérios da missão.
5. Ao concluir, a pasta é marcada como `(finalizado)` e desbloqueia a próxima etapa da criação.

## 4. Áudio (Web Audio API)
Sons procedurais sintetizados sem arquivos externos:
- Clique sutil de tecla mecânica/terminal ao digitar ou clicar em snippets.
- Som de compilação/execução ao clicar em `EXECUTAR`.
- Bipe grave de erro quando há falha de sintaxe ou regra da missão.
- Acorde/bipe positivo quando uma missão é concluída.
- Botão de mudo/volume em `CONFIGURAÇÕES`.

## 5. Escopo da Versão 0.1 (MVP)
- **Fatia 0:** Estrutura Vite + React + TS + layout completo da IDE fiel ao conceito visual.
- **Fatia 1:** Interpretador `index.genesis` (variáveis, blocos `<estilo>...</estilo>`, condicionais simples `se ... senão ...`, funções `mostrar(...)` e `alertar.pensamentoDoHumano(...)`) + editor híbrido + console de diagnóstico.
- **Fatia 2:** 3 visualizadores Canvas 2D animados e reativos ao estado do mundo (Órbita em UA, Esfera de Horizonte/Clima e Radar ASCII).
- **Fatia 3:** Primeiras 3 missões jogáveis da campanha + sistema de áudio procedural:
  1. **`/sistemaSolar`:** estabilizar a órbita da Terra em `1.00 UA` e ativar os planetas principais.
  2. **`/clima`:** configurar `chuva` (velocidade/tamanho) e `muitaChuva = chuva * 5000` para disparar `ceuNublado + muitaChuva` e o pensamento humano.
  3. **`/vegetação`:** resolver o diagnóstico *"a var arvore precisa de mais var sol e var agua"* equilibrando os parâmetros.
- **Fora do escopo v0.1:** salvamento em nuvem, backend, gráficos 3D (WebGL/Three.js), empacotamento desktop/mobile.
