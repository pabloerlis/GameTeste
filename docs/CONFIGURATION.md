# Configuração centralizada

A fonte de verdade dos parâmetros de runtime é [src/config/game.ts](../src/config/game.ts).
O módulo não importa Phaser, DOM ou bibliotecas externas e valida os parâmetros ao inicializar.

| Seção | Responsabilidade |
|---|---|
| viewport | Resolução lógica, cor de fundo e modo pixel art |
| movement | Posição inicial, velocidade em px/s, margem lateral e limite de delta em ms |
| controls | Teclas de direção/reset e deadzone do gamepad |
| lab | Altura do chão, cores e espessura da linha |
| assets | Caminhos relativos dos catálogos e chave reservada da fixture QA |

Edite GAME_CONFIG para adaptar uma cópia independente. Não replique os valores em cenas ou sistemas.
O layout do canvas deriva a proporção da resolução lógica. Os exports antigos de movement.ts
são aliases compatíveis, sem valores duplicados. A animação usa a chave do asset carregado.
Os metadados de produção continuam nos manifestos; a fixture Python gera seu contrato
sintético independentemente e o teste de boot verifica essa integração.
Se alterar o identificador ou caminho da fixture, ajuste também seu produtor Python e os testes.
Configurações de ferramentas (Vite, Playwright, CI) permanecem em seus respectivos arquivos;
não são parâmetros do jogo. Estilos do HUD permanecem em CSS.
Os testes de regressão podem manter valores esperados explícitos para detectar mudanças acidentais.

Validação: npm run test:unit, npm run check, npm run build e npm run test:e2e.
Sem novas dependências, configurações remotas, segredos ou alterações de direção artística.
