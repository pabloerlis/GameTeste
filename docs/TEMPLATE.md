# Usar esta base para criar jogos

A base preserva ferramentas, skills e laboratório sintético. Não use a fixture como arte final.

## Inicialização de uma nova cópia
1. Crie repositório independente. Opcionalmente Settings > General > Template repository no original e Use this template. Não é preciso copiar issues ou históricos de Actions.
2. Confira Settings > Actions > General no destino e habilite Actions se necessário. Não é necessário liberar escrita global: apenas o job que grava o lockfile solicita contents: write.
3. Abra Actions > Game Studio CI > Run workflow na branch padrão. Antes, confirme que package-lock.json existe: se faltar, execute Dependency Lockfile na branch padrão; depois execute Game Studio CI com publish desligado. Alternativamente, o proprietário de um repositório pessoal pode abrir a issue de título literal [studio-ci] validate pelo Chat. O corpo da issue nunca é interpretado como código. PRs e issues de terceiros não conseguem acionar escrita.
4. Quando package-lock.json estiver ausente, Dependency Lockfile gera com npm, verifica com npm ci --ignore-scripts e, somente após sucesso, grava na branch padrão. A CI principal exige o lockfile e executa npm ci normal. Se houver proteção de branch ou alterações concorrentes, não force push; use o artefato dependency-lockfile e commit/PR autorizado. Se já existir, não reescreve.
5. Confira os jobs, game-web, relatório Playwright e sprite-pipeline-evidence. O commit automático contém o lockfile verificado na instalação sem scripts; o GITHUB_TOKEN pode não disparar outra CI. Execute Game Studio CI após confirmar o commit.
6. Publicação opcional: Settings > Pages > Source: GitHub Actions; execute CI com publish=true.

## Regras para derivados
- Leia AGENTS.md e as skills pertinentes.
- Defina conceito e direção artística na cópia, não na base neutra.
- Assets definitivos precisam de origem/licença no manifesto.
- Não reutilize segredos, URLs ou identificadores de projetos anteriores. Vite usa base relativa; CI detecta branch padrão.
- Atualizações de dependências exigem novo lockfile gerado por npm e CI.
- Publicação desativada até autorização.

## Critério de base validada
CI concluída com sucesso, lockfile versionado, game-web disponível, testes Python/TS/Playwright aprovados e evidência visual inspecionada. Nenhum status é presumido por esta documentação.
