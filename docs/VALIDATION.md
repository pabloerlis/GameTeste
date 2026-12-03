# Registro de validação da base

## 2026-12-02 — validação independente no ambiente ChatGPT

Código de referência: `b0e47a5815db83bd837005461cda00efeabd6cfb`. Os arquivos de código/teste utilizados foram conferidos por Git blob SHA contra o repositório.

| Etapa | Resultado |
|---|---|
| Python: unittest discover -s tests/python -v | 6 testes aprovados, 0 falhas |
| TypeScript: node --experimental-strip-types --test tests/unit/*.test.ts | 2 testes aprovados, 0 falhas |
| python -m tools.validate_assets | Aprovado, manifesto de produção vazio (0 assets) |
| python -m tools.prepare_lab | Aprovado, seis frames sintéticos gerados |
| Inspeção do contact sheet | Seis poses visíveis sobre os dois fundos, sem corte aparente; não equivale a playtest no navegador |
| npm / instalação de dependências | Bloqueada por DNS EAI_AGAIN no acesso a registry.npmjs.org |
| Typecheck, build Phaser e Playwright | Não executados |
| GitHub Actions | Nenhum run encontrado na consulta por SHA/evento |
| package-lock.json | Ausente na consulta |

Ambiente independente: Node 22.16.0, Python 3.13, Pillow 12.3.0 (CI configurada com Python 3.12 e Pillow 12.1.1). Não confundir resultados locais com homologação de Actions.

### Evidência de identidade dos arquivos testados
- tools/sprites.py: f2ea07896197004df0b125244ea274afb0525950
- tools/validate_assets.py: 4b3b8319fbb39fc9143ad9ff5dfd2a1562ce5080
- tools/demo_sprites.py: ff64c27b8103ec10879cb4831e8dc49a2ca647f8
- tools/prepare_lab.py: 83c897fa3d6686a755bb3c6412a1e37f16c02b45
- tests/python/test_sprites.py: 784f1d21a0bea90f3662d2f213d76d4b59dc75c1
- public/assets/manifest.json: 8688fdc7030963afee7239edcd32b92f9099fa9c
- src/systems/movement.ts: 96f367ed8eee021458974539d2d9be9d1a6a7b70
- tests/unit/movement.test.ts: a50c85b8c5238facb22daab8a90ce1f5e80b1293

### Gate para copiar a base
Ainda pendente: execução real da CI, instalação com npm ci, typecheck, build, Playwright, inspeção das evidências do navegador e confirmação de lockfile versionado. Inicie Game Studio CI com persist_lockfile=true e publish=false. Verifique configurações de Actions se não houver Run workflow. A issue #1 registra a solicitação anterior.

## 2026-12-02 — catálogo reutilizável

Referência: baa9a08c5e8ed173f531bea8bdf5cf26baa515f1. Execução independente: 6 testes Python e 6 testes Node/TypeScript, todos aprovados; geração de fixture de seis frames e validação do catálogo QA (1 asset) aprovadas. Manifesto de produção vazio validado. Arquivos novos conferidos por hash Git:
- src/assets/catalog.ts: bf063952130845620037019f285cc6dd7183e97b
- tests/unit/catalog.test.ts: 9cab19b184de55b170ab07118b5a59d449e46526
- tools/prepare_lab.py: f5467332aca2a30f90d07985d8c327bdefb31d2c

Registro npm continua inacessível por DNS no ambiente independente. Typecheck completo, adapter Phaser, BootScene, Playwright e CI ainda não homologados. Não copiar como template homologado antes da execução real.

## Etapas 1 e 2 da homologação

Etapa 1 aprovada por evidência visual do aplicativo GitHub fornecida pelo proprietário: Actions Health #1, disparado pelo commit de diagnóstico na branch main, sucesso em 8 segundos. A consulta de runs pelo conector não retornou o registro, portanto a captura é a evidência de execução.

Etapa 2: workflow Dependency Lockfile separado para gerar e verificar a instalação sem scripts antes de gravar package-lock.json. Confirmação do arquivo e do resultado do workflow ainda pendente. A compilação e os testes integrados ficam para as etapas seguintes.

Etapa 2 concluída: proprietário confirmou execução bem-sucedida; commit automático `fea09b0e7a7d3f1b900e1f298bf1beaf531536f3` contém package-lock.json v3, 74 entradas incluindo raiz, versões compatíveis com package.json e integridade presente nos pacotes. Etapa 3: correção de Texture.has(String(i)) conforme assinatura Phaser 3.90, workflow Build Check isolado; execução ainda pendente de evidência. Playwright e testes unitários não são executados por este workflow.

## Etapas 3 e 4
Etapa 3: Build Check do commit `7f0394ba264feceb73850206537ef35ff447de82` bem-sucedido conforme confirmação do proprietário. A consulta do conector não retornou os logs, logo não foi uma verificação independente. Etapa 4: Test Check executa 7 testes Python, 7 testes TypeScript e 5 cenários Playwright em dois projetos (9 execuções previstas e 1 skip intencional de toque em desktop). Resultado real pendente. A aprovação automática não substitui a revisão visual.

### Test Check #1 — incompatibilidade do runner
Capturas fornecidas pelo proprietário: testes unitários aprovados em 14 s; desktop e mobile falharam antes do Playwright, na instalação do Chromium, pois ubuntu-latest passou a Ubuntu 26.04 e Playwright 1.56.1 não oferece suporte a essa plataforma. Fixados os jobs que instalam Chromium em ubuntu-24.04 tanto no Test Check quanto na CI integrada. Sem alteração do lockfile ou dos testes. Nova execução pendente.

### Test Check #2 — aprovação após correção
Commit `86512a8543cbdf52a20c9175d87c2e487640d639`: Test Check run 46942386456 concluído com sucesso; jobs unitários, desktop e mobile aprovados. Game Studio CI run 46942386468: validate aprovado; deploy ignorado intencionalmente. Confirmado via API de listagem de runs e jobs. Evidências visuais ainda não inspecionadas.

## Etapa 5 — configuração centralizada
Extração dos parâmetros de runtime sem alterar os padrões do laboratório. Testes novos de imutabilidade, integração com movimento e rejeição de valores inválidos. Aguardando CI do commit correspondente.

Etapa 5 aprovada em 2026-12-02: commit `56fd71cb70ed6be31111fe03a7b95228b51717ff`; Build Check 46946762478, Test Check 46946762607 (unit, desktop e mobile aprovados), Game Studio CI 46946762447 e 46947841003 concluídos com sucesso. Deploy ignorado intencionalmente. Verificado via API de runs e jobs. Inspeção visual permanece pendente.

## Etapa 6 — controles unificados
Implementação do estado de entradas independente da engine, adaptador DOM/Gamepad, mapeamento centralizado e testes de unidade e browser (gamepad simulado). CI e teste físico pendentes. Sem publicação.

Etapa 6 aprovada na CI em 2026-12-02: commit `be1c6809b26023fd2f5ad0c3456d902530861a07`; Build Check 46972173012, Test Check 46972173009 (unit, desktop e mobile aprovados), Game Studio CI 46972173018 concluídos com sucesso. Deploy ignorado intencionalmente. Verificado via API de runs e jobs. Gamepad físico e inspeção visual permanecem pendentes; testes de navegador simulam o Gamepad API.

## Etapa 7 — gerenciamento de cenas
Contrato de ciclo de vida, transição Boot/Lab, recuperação de erro e descarregamento de recursos exclusivos. No commit `8f6d0c552d0884083a886298130df460db4bce74`, [Build Check](https://github.com/pabloerlis/MyGame/actions/runs/46980296186), [Test Check](https://github.com/pabloerlis/MyGame/actions/runs/46980296176) e [Game Studio CI](https://github.com/pabloerlis/MyGame/actions/runs/46980296170) passaram; o deploy foi ignorado. Nos relatórios Playwright: 9 testes aprovados no desktop e 10 no mobile, sem falhas ou instabilidade; o cenário de toque foi ignorado intencionalmente no desktop.

A revisão das capturas de boot, movimento, falha de catálogo e recarga confirmou o fluxo visual no mobile e identificou que, no desktop (1280 × 720), o diagnóstico de falha ficava abaixo da área visível. A correção limita o tamanho do canvas pela altura disponível, sem distorcer a proporção configurada. A regressão exige mensagem, diagnóstico e botão de recarga inteiramente visíveis sem rolar, além de verificar a recuperação. Na correção `f74796124bf58fd8e64010a84bf2ffb4908de3cd`, [Build Check](https://github.com/pabloerlis/MyGame/actions/runs/47079405073) e [Test Check](https://github.com/pabloerlis/MyGame/actions/runs/47079405021) passaram. As novas capturas confirmam o diagnóstico e a recarga visíveis em desktop e mobile.

A [CI integrada inicial](https://github.com/pabloerlis/MyGame/actions/runs/47079405122) aprovou todos os cenários de cenas, mas falhou no teste desktop de gamepad simulado: o primeiro eixo foi enviado sem aguardar que o adaptador lesse uma amostra neutra. O teste agora aguarda uma leitura real do mock em neutro antes do primeiro movimento e após o reset, sem alterar o controle em runtime. O teste passou em 16 repetições locais (8 desktop e 8 mobile). No commit `3eebad1a299475bde99151c6bbc414dd5e72f71e`, o [Test Check](https://github.com/pabloerlis/MyGame/actions/runs/47079788296) e a [Game Studio CI](https://github.com/pabloerlis/MyGame/actions/runs/47079788412) passaram, com o artefato `game-web` disponível e sem deploy. Etapa 7 concluída. Isso não certifica gamepad físico nem a inicialização a partir de uma cópia nova do repositório.
