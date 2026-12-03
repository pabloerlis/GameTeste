---
name: game-design
description: Transformar ideias em requisitos jogáveis, loops, fatias verticais, mecânicas, progressão e critérios de balanceamento.
---

# game-design

## Escopo
O usuário escolhe fantasia, estilo e prioridades. Não fixe gênero ou regras finais por conta própria. Um laboratório não precisa de história ou mapa completo.

## Método
1. Defina objetivo da experiência em uma frase, ações do jogador, feedback e condição de encerramento/reset. Para laboratório, escolha uma ação e um resultado observável.
2. Especifique loop em termos de entrada, estado, ação, consequência, recompensa/custo e repetição; identifique decisões significativas e estados inválidos.
3. Modele mecânicas com tabelas ou fórmulas e unidades, parâmetros externos e hipóteses explícitas. Para combate, defina janelas, alcance, cooldown, risco, hit feedback e condições de acerto; para progressão, curva e fontes/sumidouros somente se solicitados.
4. Faça protótipo mínimo com uma arena/cena e poucos estados. Adicione conteúdo por dados, sem reescrever sistemas. Antes de escalar, valide legibilidade, controle e equilíbrio.
5. Use métricas adequadas (tempo de ação, taxa de sucesso, dano por segundo, latência, duração da sessão) e simulação determinística quando possível. Não trate números arbitrários como balanceamento concluído.
6. Registre decisões em roadmap/design doc: problema, alternativas, escolha, critério, evidências e pontos abertos.

## Aceitação
O jogador entende ação e consequência, regras são testáveis, feedback corresponde ao estado, parâmetros podem ser ajustados, protótipo não adiciona escopo não autorizado. Avaliação de diversão e estética requer playtest humano.
