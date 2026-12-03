---
name: sprite-production
description: Produzir e validar sprites e animações 2D consistentes, particularmente pixel art detalhada, com processamento reproduzível.
---

# sprite-production

## Entrada obrigatória
Obtenha quadro base aprovado, direção, resolução lógica, pivô, baseline, estilo/paleta e escala. Para MyGame, proporções humanas naturais e estética madura são proposta de trabalho, não autorização para fixar gênero. Registre licença e origem; não use arte de jogos comerciais sem permissão.

## Processo
1. Especifique ação, direção, quantidade de frames, tempo de cada frame, loop, pose inicial/final e eventos (impacto, contato de pé). Planeje keyframes antes de gerar intermediários.
2. Crie uma folha transparente de referência, com slots uniformes e seed visível. Quando houver geração de imagem autorizada, solicite a sequência completa em uma única edição para reduzir drift. Preserve identidade, anatomia, roupa, silhueta, cores, direção e escala. Sem legendas, molduras ou cenário. Não gere frames independentes por padrão.
3. Normalize o resultado: recorte cada slot por coordenadas conhecidas; detecte alpha bounds; aplique escala comum para toda a sequência (não redimensione cada pose para ocupar o quadro); coloque cada frame no mesmo canvas com pivô e baseline coerentes. Não corte armas ou efeitos que ultrapassem o corpo. Preserve pixel clusters com nearest-neighbor quando necessário.
4. Se o primeiro frame precisa ser idêntico à pose aprovada, substitua-o pelo seed alinhado e verifique igualdade. Não aplique essa regra a ações que começam em outra pose.
5. Produza PNG transparente por frame ou atlas, contact sheet, preview animado e metadados. Inclua largura/altura, frame count, fps ou durações, pivot, facing, loop, tags de eventos, origem/licença e checksum quando útil. Registre em public/assets/manifest.json.
6. Teste em cena com fundo claro e escuro, escala real e zoom, animação em loop e transições. Compare deslocamento de pivô, comprimento de membros e volume; peça avaliação humana quando estética não for objetiva.

## Chat + Actions
A geração artística exige recurso de imagem disponível ou asset enviado pelo usuário; Actions processa, não cria arte por IA sozinho. Use as ferramentas próprias já disponíveis: python -m tools.sprites (reference, normalize, register), python -m tools.validate_assets e python -m tools.demo_sprites. Leia docs/SPRITE_PIPELINE.md para os comandos e restrições. O workflow Sprite Workshop processa entradas versionadas; o workflow principal roda os testes e gera artefatos. Não pressuponha scripts oficiais instalados nem execute código externo sem revisão. Guarde originais e resultados separadamente. Nunca use pixel art meramente ilustrativa como asset aprovado.

## Gates
Dimensões uniformes, transparência preservada, ausência de clipping, consistência anatômica e visual, baseline e pivô estáveis quando apropriado, duração correta, transições legíveis, manifesto válido e evidência em engine.
