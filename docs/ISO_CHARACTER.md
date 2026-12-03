# Estudo 01: Vigia das Ruínas

Protótipo estático em `iso.html` no GameTeste, separado da cena original. Não introduz movimento, colisão, câmera dinâmica, animação ou direção artística final.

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

Se a leitura for aprovada, a próxima fatia é um ciclo curto de caminhada nessa mesma direção, com canvas e pivô fixos, antes de desenhar as outras direções.
