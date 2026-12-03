---
name: game-studio-chat
description: Orquestrar tarefas de jogos web, selecionar especialistas locais e controlar o ciclo de entrega por Chat e GitHub Actions.
---

# game-studio-chat

## Contrato de entrada
Leia AGENTS.md, README, roadmap, código afetado e última CI. Especifique objetivo do jogador, resultado observável, restrições, dependências e como provar a entrega. Diferencie ideia, protótipo, produção e correção. Não invente decisões criativas: se não forem necessárias, deixe em aberto; se forem necessárias, use protótipo reversível e documente.

## Roteador
Abra a skill local mais específica e as dependências necessárias, não todas de uma vez:
- Estrutura, decisões técnicas, salvamento, controles: ../game-architecture/SKILL.md.
- Phaser, cenas, combate, movimento, física 2D: ../phaser-development/SKILL.md.
- Sprites, animações, efeitos pixel art: ../sprite-production/SKILL.md.
- HUD, menus, UX e acessibilidade: ../game-interface/SKILL.md.
- Testes, screenshots, reprodução de bugs: ../game-quality/SKILL.md.
- Three.js imperativo: ../three-runtime/SKILL.md.
- 3D dentro de React: ../react-three-runtime/SKILL.md.
- Modelos e materiais 3D: ../asset-production-3d/SKILL.md.
- Commits, CI, artefatos e distribuição: ../github-delivery/SKILL.md.
- Loop, mecânicas, conteúdo e balanceamento: ../game-design/SKILL.md.

## Método
1. Identifique versão atual e escolha uma fatia vertical mínima. Para laboratório, valide um componente isolado antes de combinar sistemas.
2. Defina critério de aceitação funcional e visual, estado inicial, entradas e resultado.
3. Consulte especialistas; mantenha contrato de interfaces entre estado, apresentação e assets.
4. Implemente e teste. Mantenha mudanças pequenas; sem dependências novas sem motivo.
5. Envie commit atômico e consulte a execução correspondente. Inspecione resultados, corrija falhas e registre o que de fato foi validado.
6. Entregue referências ao commit, artefatos e limitações. Não confunda CI verde com qualidade visual aprovada.

## Escolha de tecnologia
Phaser/TS/Vite é a base 2D atual. Three.js é opção 3D fora de React; R3F quando a aplicação depende de React. Não migre a engine sem autorização. Para novos experimentos, prefira módulo isolado. Acessibilidade e QA se aplicam a todas as rotas.

## Finalização
Critérios atendidos, regressões cobertas, documentação atualizada, evidências disponíveis, publicação apenas com autorização. Em Chat, carregue explicitamente cada SKILL.md; não presuma agente autônomo ou execução em segundo plano.
