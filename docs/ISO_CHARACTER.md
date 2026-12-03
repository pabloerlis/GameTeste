# Estudo 02: Vigia das Ruínas

Laboratório de animação em `iso.html` no GameTeste, separado da cena original. Não introduz deslocamento jogável, combate, colisão ou direção artística final.

| Propriedade | Valor neste protótipo |
|---|---|
| Projeção | Piso 2:1, tile de 56 × 28 px e altura de 8 px nas bordas |
| Resolução lógica | 384 × 240 px, Phaser Canvas, filtragem pixelada |
| Sprite | PNG RGBA de 64 × 88 px, 80 px de altura útil, uma pose em três quartos |
| Pivô | (32, 83) no sprite, assentado no centro do tile (2, 2) |
| Comparação | Ardósia e sombra; zoom 2× da câmera; marcador dos pés |
| Origem do asset | Gerado para este estudo a partir do conceito original do Vigia, com recorte alfa e normalização nearest-neighbor. Nenhum arquivo de referência de terceiros foi incluído. |
| Uso | Asset experimental do projeto; fora do catálogo de produção. Nenhuma licença aberta de redistribuição é declarada aqui. |

Rode `npm run dev` e acesse `/iso.html`, ou sirva o resultado de `npm run build`. Compare a silhueta nos dois pisos em escala normal antes de ativar o zoom. O lampião deve continuar distinguível da armadura, e os pés precisam assentar no mesmo ponto. Playwright verifica carregamento, pixels âmbar, sombra, pivô, zoom e ausência de largura excedente em Chromium desktop e mobile.

## Conjunto de animações

Os quadros são compostos a partir do sprite original de 80 px. Tronco, braços e pernas usam a mesma textura base, com poses e tempos definidos em TypeScript. A direção é sudeste visual (baixo e direita). Repouso, caminhada e corrida repetem; ataque, defesa, esquiva, dano e queda tocam uma vez. A queda mantém a pose final. Caminhada e corrida são no lugar; não há hitbox, deslocamento real ou lógica de combate.

O seletor de animação, pausa, reinício e deslizador de quadros permitem revisar cada ciclo. O modo de movimento reduzido abre pausado. Os botões de exportação geram o atlas RGBA e metadados JSON, com quadros de 160 × 128 px, 86 quadros em oito linhas, pivô (80, 105) e duração por clipe. O PNG e o JSON são gerados juntos a partir das mesmas poses e o formato de quadros pode ser lido com `Phaser.Loader.atlas`. Os outros ângulos da câmera e quadros pintados individualmente não fazem parte desta etapa.
