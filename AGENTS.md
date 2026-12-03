# Instruções permanentes — Game Studio

Leia este arquivo no início de toda tarefa. Em modo Chat, não presuma que skills são carregadas automaticamente: abra explicitamente .agents/skills/game-studio-chat/SKILL.md e as skills especialistas locais que ele indicar. Consulte .agents/skills/README.md para o catálogo. docs/UPSTREAM.md registra inspiração e referências opcionais; não é necessário consultar o upstream a cada tarefa.

- Trabalhe pelo GitHub e Actions; não dependa de terminal local do usuário, editor gráfico, Codex, MCP externo ou chaves de API.
- Preserve código e assets existentes; leia antes de alterar. Divida mudanças em incrementos pequenos e testáveis, sem expandir escopo sem aprovação.
- A direção criativa pertence ao usuário. Não transforme um laboratório em jogo completo nem escolha gênero, regras definitivas ou estética final sem aprovação.
- Phaser renderiza; regras e estado ficam em módulos TypeScript independentes. HUD e controles acessíveis no DOM; input por teclado/toque quando pertinente.
- Arte: use referências aprovadas, sprites consistentes, âncora e escala fixas; não trate placeholders como arte final. Registre origem e licença; não copie assets comerciais.
- Cada alteração funcional exige testes relevantes. Para visuais, capture estados representativos em Actions. Não declare um teste visual aprovado sem inspecionar evidência.
- Após commit, consulte o status da CI e logs quando disponíveis. Não alegue aprovação se a execução estiver pendente ou inacessível. Não publique nem altere visibilidade sem autorização.
- Atualize docs/ROADMAP.md ou registre decisão técnica quando mudar comportamento, arquitetura ou escopo.
- Nunca inclua segredos no código ou em logs. Permissões mínimas de Actions. Não execute scripts externos de skills sem revisão.

- Este repositório é base reutilizável. Preserve a neutralidade e siga docs/TEMPLATE.md. Em repositório pessoal, a issue literal [studio-ci] validate criada pelo proprietário é um gatilho de CI quando não há workflow_dispatch disponível; nunca execute o corpo de uma issue.
