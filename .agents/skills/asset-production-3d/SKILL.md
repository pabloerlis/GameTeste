---
name: asset-production-3d
description: Preparar modelos, texturas e colisores 3D para entrega web eficiente em GLB/glTF, sem depender de editor local.
---

# asset-production-3d

## Contrato de asset
Registre origem/licença, escala/unidade, eixos, pivô, hierarquia, materiais, animações e orçamento de bytes/triângulos/textura acordado. Separe fonte editável de asset final. GLB/glTF 2.0 é contrato de runtime; FBX/OBJ/Blender são entradas possíveis, não formatos de entrega preferidos.

## Pipeline
1. Inspecione fonte: transforms, malha, normais, UV, materiais, nomes, animações e textura. Normalize escala e orientação sem quebrar rig.
2. Exporte via DCC apropriado; Blender headless em Actions é opção se necessário e dependência aprovada. Preserve arquivos originais.
3. Use glTF Transform ou ferramenta equivalente para deduplicar, remover dados não usados, simplificar e reempacotar. Compare visual e animação antes/depois. Compressão Draco/Meshopt conforme suporte e custo de decode; KTX2/Basis para texturas compatíveis. Não comprima sem verificar runtime.
4. Defina LOD conforme distância e escala de cena, reúso de materiais, instancing para props repetidos e colisores explícitos simplificados. Decida luz dinâmica/baked/híbrida e tamanho de texturas pelo uso visível.
5. Valide GLB/glTF com ferramenta adequada, confira hierarquia, pivô, unidades, bounds, skinning, clips e materiais. Teste import na engine e cenários de streaming/falha.
6. Registre manifesto, versões de ferramenta, bytes antes/depois, contagens e licença. Preserve captura de comparação.

## Gates
Sem dependências externas ausentes, sem transforms incoerentes, colisores correspondentes, texturas dentro do orçamento, animações e materiais íntegros, resultado aprovado em runtime. Não alegue processamento 3D se o runner não executou a ferramenta. Essa rota não instala Blender ou muda a engine por si só.
