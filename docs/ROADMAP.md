# Roadmap

- [x] Estrutura inicial, skill e regras de trabalho.
- [x] Implementar ferramentas de sprites, validador de assets, fixtures e testes.
- [x] Integrar pipeline de sprites à CI e workflow manual.
- [x] Integrar fixture de animação ao laboratório e adicionar testes Playwright.
- [x] Configurar diagnóstico independente de Actions.
- [x] Confirmar Actions Health #1 por captura do GitHub (sucesso, main, 8 s).
- [x] Separar geração e versionamento inicial do lockfile da compilação.
- [x] Confirmar package-lock.json versionado e instalação limpa sem scripts (commit fea09b0).
- [x] Corrigir assinatura de Texture.has e separar verificação de compilação.
- [x] Confirmar Build Check aprovado (confirmação do proprietário; logs não acessíveis pelo conector).
- [x] Documentar cópias independentes e disparo da CI pelo proprietário.
- [x] Validar independentemente os oito testes unitários e a geração de sprites (ver VALIDATION.md).
- [x] Implementar carregamento de sprites por catálogo, adaptador Phaser e testes de contrato.
- [x] Criar Test Check com jobs unitários e matriz Chromium desktop/mobile, relatórios e regressões.
- [x] Confirmar Test Check aprovado (run 46942386456); inspeção visual completa permanece para homologação.
- [x] Homologar configuração centralizada de runtime, validação e regressões (etapa 5; Test Check run 46946762607).
- [x] Aprovar testes automatizados do sistema de controles (etapa 6; Test Check run 46972173009); gamepad físico e inspeção visual pendentes.
- [x] Homologar gerenciamento de cenas (etapa 7: carregamento, descarregamento, transições e recuperação; Test Check 47079788296 e Game Studio CI 47079788412).
- [ ] Validar a base em uma cópia limpa, seguindo `docs/TEMPLATE.md` até o primeiro build e a primeira execução de testes, sem publicar.
## Etapas reservadas a futuros jogos (não bloqueiam a base técnica)

- [ ] Aprovar conceito e direção artística.
- [ ] Laboratório de personagem: quadro base, idle, walk/run, transições, controle.
- [ ] Laboratório de combate: apenas após aprovação de mecânicas.
- [ ] Laboratório de cenários e iluminação.
- [ ] Interface, NPCs e progressão conforme escopo aprovado.
- [ ] Vertical slice e validação de desempenho.

O protótipo técnico atual não é um personagem final nem um jogo completo.
