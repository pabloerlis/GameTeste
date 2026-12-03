---
name: react-three-runtime
description: Integrar jogo 3D a aplicações React com React Three Fiber, estado de alta frequência separado e HUD acessível.
---

# react-three-runtime

## Quando aplicar
Apenas se arquitetura React for uma escolha aprovada, por exemplo editor, menu complexo ou aplicação com UI compartilhada. Para TS/Vite sem React use three-runtime. Não instale React só por conveniência.

## Dependências candidatas
Three + @react-three/fiber; Drei para controles e helpers; @react-three/rapier se física exigir; @react-three/postprocessing sob orçamento; @react-three/a11y se compatível com a interação. Confirme versões e peer dependencies antes de adicionar.

## Contratos
Componente raiz possui Canvas e lifecycle. Componentes declaram apresentação, não regras. Estado de jogo é externo e serializável; estado UI recebe snapshots/eventos de baixa frequência, com seletores. Use refs e useFrame para interpolação e atualização visual frequente, sem setState global por frame. Não duplique autoridade entre React, física e domínio.
Isole câmera, controles, loaders e recursos. Use Suspense/fallback apropriado, boundary de erro e cleanup; cuide do cache compartilhado ao descartar. HUD em DOM; bloqueie input de câmera sob menus e restaure foco após fechar. Não envolva canvas em cartões que reduzam a área jogável.

## Validação
Verifique render inicial, carregamento, resize, sincronização HUD/estado, transições, remoção/remontagem sem vazamentos, teclado/toque, erros React/WebGL e número de renders desnecessários. Aplique métricas e screenshots de game-quality. Preserve alternativa imperativa quando componente declarativo não resolve o requisito.
