# Gerenciamento de cenas — etapa 7

O contrato src/systems/sceneFlow.ts é independente da engine. O adaptador src/scenes/sceneRuntime.ts
mantém uma instância por jogo, sincroniza o estado do HUD e bloqueia solicitações duplicadas.
O fluxo existente BootScene -> LabScene usa o gerenciador de cenas do Phaser.

| Cena | Responsabilidade | Recursos |
|---|---|---|
| boot | Carregar e validar catálogos | JSON bruto, descartado no shutdown; metadados válidos no registry |
| lab | Carregar fixture, instanciar mundo e conectar controles | Sprite/anim QA exclusivos, listeners e objetos da cena |

Estados: loading, ready, error. Apenas lab/ready libera gameplay. Boot/ready transita para lab/loading.
Em falha, o HUD informa o erro e habilita Recarregar laboratório. O botão reinicia boot ou troca lab por boot.
O botão Reiniciar continua sendo um reset de posição, não uma troca de cena.
O descarregamento da cena usa shutdown do Phaser, elimina listeners e libera a textura e animação da fixture exclusiva.
Não remova recursos compartilhados de futuras cenas sem política explícita de propriedade e referências.
As transições são discretas, sem animação visual definida, preservando o laboratório neutro.

Testes unitários verificam transições válidas, bloqueios e falhas. Playwright testa recarga repetida,
novas requisições de assets, controles restaurados, erros de manifesto e sprite, e recuperação.
Ainda não há menus, mapas, streaming de mundo ou fades definidos; estes dependem dos futuros jogos.
