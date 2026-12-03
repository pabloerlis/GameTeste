---
name: game-interface
description: Construir HUD, menus e controles de jogos, temáticos, responsivos e acessíveis, protegendo o espaço jogável.
---

# game-interface

## Antes de desenhar
Registre gênero/atmosfera aprovada, ponto de vista, ações, informações críticas, informações ocasionais, entradas e modo de pausa. Determine o que o jogador precisa ver a cada segundo versus sob demanda. Se o projeto ainda não tem direção final, use tema provisório declarado.

## Procedimento
1. Esboce hierarquia: estado vital/ameaças primeiro; habilidade/objetivo conforme contexto; inventário, lore e configuração em superfícies fechadas inicialmente.
2. Use tokens CSS (cores, contraste, tamanhos, espaçamento, bordas e motion). Interface deve refletir o mundo do jogo, não painel administrativo.
3. Coloque textos e botões no DOM sobre/ao lado do canvas. Proteja centro e área de ação. Para 3D, comece com um cluster compacto de estado e prompts temporários; limite inicial de HUD persistente a aproximadamente um quarto da tela, revisável por necessidade.
4. Garanta teclado, foco visível, labels, toque com alvos confortáveis, contraste e reduced-motion. Use safe-area, resize/orientação, zoom e layout sem vazamento.
5. Defina prioridade de input. Modal bloqueia jogo/câmera quando necessário; fechar devolve foco e controle. Em 3D trate pointer lock como estado explícito e recupere após Escape.
6. Use transições apenas para mudança significativa, ameaça e recompensa; não sobrecarregue gameplay com movimento decorativo.

## Validação
Capture inicial, gameplay, menu e estado de alerta em desktop/mobile. Confirme se HUD não esconde personagem, alvo ou ações, se texto não corta e se os controles funcionam sem mouse. Registre defeitos com viewport e passos; avalie imagem real e não apenas CSS. Não implemente painéis que o usuário não pediu.
