# MyGame — Game Studio

Laboratório de desenvolvimento de jogos 2D via ChatGPT (modo Chat), GitHub e GitHub Actions. Não requer Codex, editor local ou API de IA paga.

## Base reutilizável
A estrutura é ponto de partida para jogos independentes; veja [procedimento para criar cópias](docs/TEMPLATE.md).

## Fluxo
1. No chat, descreva uma tarefa e peça para ler AGENTS.md e a skill do projeto.
2. O agente lê as skills especialistas locais, consulta código e documentação, implementa e registra commits.
3. Actions instala dependências, verifica tipos, roda testes e compila.
4. Consulte Actions para baixar o jogo compilado e evidências (screenshots e relatório Playwright).
5. Para publicar no navegador, configure Settings > Pages > Source: GitHub Actions e execute manualmente o workflow com publish=true. A publicação é opcional; não é realizada por padrão.

## Stack
Phaser 3, TypeScript, Vite, Playwright e Node.js 22. A cena inicial é apenas um laboratório técnico; gênero, câmera definitiva, história e estilo ainda dependem de aprovação.

## Desenvolvimento
```sh
python -m pip install -r requirements-tools.txt
python -m tools.prepare_lab
npm install
npm run dev
npm run check
npm run test:unit
npm run build
npx playwright install chromium
npm run test:e2e
```
O workflow [Dependency Lockfile](.github/workflows/dependency-lockfile.yml) gera o lockfile inicial, verifica uma instalação limpa com npm ci --ignore-scripts e o registra na branch padrão. Se já existir, verifica sem reescrever. Game Studio CI exige o lockfile versionado e executa npm ci normal, compilação e testes separadamente. Veja [inicialização e cópias](docs/TEMPLATE.md).

## Referências
- [Regras para agentes](AGENTS.md)
- [Skill local Game Studio Chat](.agents/skills/game-studio-chat/SKILL.md)
- [Biblioteca local de skills (11)](.agents/skills/README.md)
- [Catálogo oficial Game Studio](docs/UPSTREAM.md)
- [Roadmap](docs/ROADMAP.md)
- [Direção artística](docs/ART.md)

## Ferramentas de produção
- [Pipeline de sprites](docs/SPRITE_PIPELINE.md): referência, normalização, atlas, preview e registro de assets.
- [Sprite Workshop](.github/workflows/sprite-workshop.yml): processamento manual de PNGs no GitHub Actions.

O laboratório usa uma sequência geométrica sintética gerada durante a CI para verificar idle/walk e controles; não é um personagem final. Para execução fora da CI, rode a preparação antes de iniciar ou compilar.

## Verificação isolada de compilação
[Build Check](.github/workflows/build-check.yml) instala dependências versionadas, verifica TypeScript, prepara assets, compila Vite e valida o conteúdo do dist sem executar testes Playwright ou publicar.

## Testes automatizados
[Test Check](.github/workflows/test-check.yml) executa testes unitários e Playwright em Chromium desktop e mobile em jobs independentes. Os relatórios HTML, JSON, JUnit, logs unitários e screenshots/traces são publicados como artefatos. Não publica o jogo.

## Estado de validação
Consulte [VALIDATION.md](docs/VALIDATION.md) para evidências, resultados e bloqueios da homologação da base.

- [Catálogo de sprites em runtime](docs/ASSET_RUNTIME.md): carregamento e animação por metadados.

- [Configuração centralizada do runtime](docs/CONFIGURATION.md): parâmetros validados e como adaptar a base.

- [Sistema de controles](docs/CONTROLS.md): teclado, mouse, toque e gamepad.

- [Gerenciamento de cenas](docs/SCENES.md): ciclo de vida, transições e recuperação.

## Estudo isométrico: Vigia das Ruínas

Após iniciar o laboratório, abra [`iso.html`](iso.html) no mesmo servidor. É uma tela independente para avaliar e exportar oito animações do sprite de 80 px, além de contraste, encaixe no piso e zoom, sem alterar o laboratório original. Veja [decisões e escopo](docs/ISO_CHARACTER.md).

## Fronteira do Vigia

Aventura experimental isométrica 3D da branch `fronteira-do-vigia`. A sala de treino
original é o ponto de partida de um mapa de 38 × 38 unidades. Explore três regiões,
reúna seus selos e abra o Portão do Véu. O HTML independente é
`dist/fronteira-do-vigia.html` e integra o artefato `game-web` da CI.
Os controles e o build manual estão em [world/LEIA-ME.txt](world/LEIA-ME.txt).
