# Catálogo e integração de sprites
O manifesto de produção é carregado no BootScene. O catálogo de QA separado é criado por tools.prepare_lab; o laboratório nunca registra fixture em produção. Cada jogo derivado pode consultar o Map<string, SpriteAsset> em registry.get('sprite-catalog'), escolher uma chave e chamar queueSprite na fase de preload, installAnimation ou createActor após carregamento. O adaptador usa dimensões, pivô, repetição e duração por frame do manifesto. Não é necessário embutir caminhos ou tempos na cena.

A seleção do personagem e a máquina de estados continuam específicas de cada jogo. O adaptador não gera arte nem cria automaticamente transições entre ações. O formato atual é atlas PNG horizontal com quadros uniformes. Valide origem/licença e checksum com tools.validate_assets antes de usar o asset; o catálogo TypeScript verifica estrutura necessária ao runtime. A chave qa-walk é reservada à fixture. O endereço é relativo ao jogo, compatível com subpastas do Pages.

## Testes
catalog.test.ts cobre leitura de geometria e tempos, caminhos relativos, valores inválidos e chaves duplicadas. O Playwright existente exercita o catálogo sintético, o carregamento e a animação no navegador. Build e integração Phaser precisam de validação real em CI.
