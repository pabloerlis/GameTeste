---
name: game-architecture
description: Projetar contratos de simulação, renderização, inputs, persistência, assets e desempenho antes de implementar sistemas.
---

# game-architecture

## Entregável arquitetural
Registre fantasia e ações do jogador (quando aprovadas), loop, reset/derrota, câmera, módulos, formato de dados, input, salvamento e limites de desempenho. Não expanda projeto de laboratório para jogo completo.

## Fronteiras
- Estado de domínio serializável: entidades, posição, atributos, eventos, regras, inventário, RNG, relógio e progressão. O domínio não importa Phaser, React ou Three.js.
- Sistemas recebem estado, ações e tempo; produzem novo estado/eventos. Prefira passo fixo para física ou combate que necessite determinismo; fixe semente para testes.
- Renderizador deriva sprites, meshes, animações, câmera, partículas e HUD. Objetos visuais podem ser descartados sem perder estado.
- Camada de entrada converte teclado, ponteiro, toque e gamepad em ações semânticas (mover, confirmar, cancelar, pausar, habilidade). Limpe entradas ao perder foco e bloqueie comandos de jogo sob modais.
- Manifesto resolve chaves estáveis de assets; nunca espalhe caminhos pelos sistemas. Agrupe personagens, ambiente, áudio, UI e FX.
- Save: inclua versão de esquema, migrações e recuperação de dados inválidos; grave só o estado necessário. Não serialize referências de engine.
- Debug: hooks de observação, seed e reset para testes, contadores de frames e objetos; não exponha segredos.

## Integração incremental
Adapte a estrutura existente src/systems e src/scenes antes de criar módulos vazios. Extraia regras com teste de unidade antes de ligar à apresentação. Defina contratos TypeScript e cubra limites, invariantes e eventos. Defina orçamento mensurável com alvo acordado; não invente metas de hardware. Para 3D, especifique unidades, eixos, pivôs, colisores e LOD. Escolha GLB/glTF 2.0 para entrega.

## Aceitação
Uma regra deve ser testável sem navegador; estado deve sobreviver ao reset de renderização; controles e menus não entram em conflito; dependências têm direção clara; alterações no formato persistido são compatíveis ou migradas.
