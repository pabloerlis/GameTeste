---
name: phaser-development
description: Implementar sistemas e cenas Phaser 2D, controles, animação, câmera e combate com TypeScript e Vite.
---

# phaser-development

## Organização
Reutilize a arquitetura atual. Introduza Boot/Preload para carregar recursos, cena de laboratório/jogo para apresentar o mundo, menu e overlay de diagnóstico somente quando necessários. O ciclo de vida da cena deve criar e remover listeners, timers, tweens e objetos; reiniciar não pode duplicá-los.

## Implementação
1. Defina a regra em src/systems, com teste puro. Use unidades explícitas: px, segundos, ticks.
2. Traduza inputs em ações. Controle movimentos diagonais, limites, aceleração, pausa, perda de foco e toque conforme o modo.
3. Conecte a cena ao estado por uma fronteira única. Use delta limitado ou timestep fixo conforme o sistema. Não misture milissegundos e segundos.
4. Escolha física conscientemente: Arcade para colisões simples; Matter apenas se formas/constraints complexas forem exigidas. Defina hitbox e hurtbox separadas da silhueta visual. Evite que um ataque conte múltiplas vezes por alvo sem intenção.
5. Máquina de estados de animação: idle, walk/run, attack, hurt, death conforme requisitos. Derive transições do domínio, especifique prioridade, cancelamento, loops e eventos. Trave eventos de dano na janela de ataque, não na taxa de renderização.
6. Câmera: fixa, follow, salas ou pan tático. Defina zoom, limites, snapping e parallax. Em pixel art use nearest-neighbor, coordenadas/pivôs coerentes e escala inteira quando viável; teste resize.
7. HUD no DOM por padrão para textos, menus e configurações; canvas para mundo. Efeitos como shake, hit-stop, flash e partículas devem esclarecer impacto e preservar controle.
8. Carregue assets por chaves do manifesto; erros de carregamento precisam de diagnóstico e fallback explícito.

## Gates
Build/typecheck, teste de regra, Playwright de boot/ação/reset, evidência em desktop e mobile. Compare animação quadro a quadro e colisões em overlay de debug. Verifique não acumular listeners e objetos após reinícios. Não chame um retângulo provisório de personagem final.

## Adaptador de sprites do template
Use src/assets/catalog.ts e src/assets/phaserSprites.ts para carregar e animar assets registrados. O BootScene fornece os catálogos; não repita paths, geometria, pivôs e temporização no código da cena. Consulte docs/ASSET_RUNTIME.md.
