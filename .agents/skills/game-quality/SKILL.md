---
name: game-quality
description: Planejar e executar QA de gameplay, testes de regressão, inspeção visual, responsividade e diagnóstico de desempenho via Actions.
---

# game-quality

## Matriz
Separe teste unitário de regra, integração, fluxo Playwright, verificação visual e avaliação humana de sensação de jogo. Teste comportamento e não detalhes frágeis da implementação. Identifique cenário, seed, versão e estado inicial.

## Procedimento
- Boot: tela acionável, canvas renderizado, assets carregados, erros JS e rede monitorados.
- Jogabilidade: ações principais, movimento, colisão, reset, morte/falha, pausa/retomada, transições e entradas simultâneas conforme escopo.
- Regressão: para bug, reproduza com teste que falha antes do conserto quando viável.
- Visual: capture screenshots de estados determinísticos, viewport e DPR definidos; para animação use frames ou vídeo. DOM assertions não provam pixels. Use comparação baseline com tolerância documentada e revisão humana antes de atualizar baseline.
- 2D: alinhamento, clipping, baseline, hit/hurt timing, câmera e legibilidade do cenário.
- 3D: câmera/reset, pointer lock, profundidade, luz, textura, carregamento GLB, colisores, resize, perda de contexto e fallback. Use ferramentas WebGL como SpectorJS quando disponíveis e traces para gargalos.
- Mobile: toque real, safe areas, orientação, redução de movimento, menus, perda de foco.
- Desempenho: meça tempos de frame, recursos e memória em cenários repetíveis; CI headless não representa toda GPU real.

## CI
Execute npm run check, npm run test:unit, npm run build, npm run test:e2e conforme scripts existentes. Preserve relatório, logs, screenshot, trace e vídeo quando necessário. Capture erros antes de terminar o teste; use esperas por condições, não sleeps arbitrários. Consulte execução pelo SHA e os jobs com falha. Se não houver acesso ao artefato, diga que a inspeção está pendente.

## Relatório
Cada defeito: severidade, efeito para o jogador, versão, passos, esperado/observado, evidência e provável módulo. Priorize bloqueadores de boot, crash, perda de estado e controle. Declare separadamente testes automáticos aprovados, inspeção visual e avaliação humana; nunca invente resultado.

## Test Check
Use o workflow .github/workflows/test-check.yml para validação isolada de testes. Consulte os três jobs (unit, desktop, mobile), artefatos unit-test-evidence e browser-*-evidence e relatórios. O cenário touch é intencionalmente ignorado no desktop. Não considere execução com falha ou skip inesperado aprovada. Testes de boot/erro e release/reset são regressões obrigatórias para mudanças relacionadas.

Fixe os jobs que instalam Chromium em ubuntu-24.04 enquanto Playwright 1.56.1 estiver versionado. Não use ubuntu-latest para esses jobs sem validar a compatibilidade do navegador e do sistema.
