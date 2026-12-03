# Sistema de controles — etapa 6

A cena consome apenas ControlFrame (axis horizontal entre -1 e 1, reset por evento).
src/systems/controls.ts agrega fontes de entrada sem Phaser ou DOM.
src/input/browserControls.ts conecta teclado, Pointer Events e Gamepad API, com limpeza de listeners no shutdown.
Os atalhos e deadzone ficam em src/config/game.ts.

| Dispositivo | Movimento | Reiniciar |
|---|---|---|
| Teclado | Setas esquerda/direita ou A/D | R |
| Mouse | Segurar botão de direção na tela | Botão Reiniciar |
| Touchscreen | Segurar botão de direção; múltiplos ponteiros independentes | Botão Reiniciar |
| Gamepad (standard mapping) | Analógico esquerdo proporcional ou D-pad | Start/Menu (botão 9) |

Space/Enter com foco em um botão de direção também permitem movimento. O botão de reset mantém o comportamento nativo.
Entrada digital de teclado ou ponteiro tem prioridade sobre gamepad; direções digitais opostas cancelam.
No gamepad, D-pad tem prioridade sobre analógico; a deadzone padrão é 20% com reescala até 100%.
Ao perder foco, ocultar página ou reiniciar, limpe entradas e exija neutralidade do gamepad antes de voltar a mover.
O reset do gamepad é disparado na borda da pressão. Desconexão remove sua contribuição no próximo frame.
A API pode exigir contexto seguro (HTTPS/localhost), interação física e suporte do navegador.
Mapeamento não standard, remapeamento em UI e ações de gêneros futuros não são definidos nesta etapa.

Testes: npm run test:unit e npm run test:e2e. A CI simula o Gamepad API em Chromium, não substitui teste com controle físico.
A compatibilidade de dispositivos reais e inspeção visual permanecem pendentes de homologação humana.
