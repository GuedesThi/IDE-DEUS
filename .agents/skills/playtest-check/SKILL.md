---
name: playtest-check
description: Verifica tipos TypeScript, build de produção e funcionamento visual da IDE de Deus no navegador.
---

# Verificação de Playtest — IDE de Deus

Sempre execute estes passos após concluir uma feature ou alteração importante:

1. **Checagem de tipos e build:**
   - Rode `npx tsc --noEmit` para garantir zero erros de TypeScript.
   - Rode `npm run build` para garantir que o bundle de produção compila sem falhas.
2. **Testes unitários do motor:**
   - Rode `npm test` (quando configurado) para validar `dslParser`, `diagnostics` e `missions`.
3. **Verificação visual no navegador:**
   - Suba o servidor dev (`npm run dev`) e abra a URL local usando o subagente de browser.
   - Verifique o console do navegador (zero erros de runtime).
   - Teste o fluxo básico da missão ativa: editar código/slider, clicar em `EXECUTAR` e confirmar que o console e os visualizadores 2D reagem corretamente.
