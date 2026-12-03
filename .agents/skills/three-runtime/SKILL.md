---
name: three-runtime
description: Implementar experiências 3D em TypeScript/Vite com Three.js, física, câmera, renderização e diagnóstico WebGL.
---

# three-runtime

## Ativação
Use somente quando o usuário autorizar uma rota 3D fora de React. Não mude o MyGame 2D automaticamente. Consulte game-architecture, asset-production-3d, game-interface e game-quality.

## Organização
Mantenha simulação independente de meshes. Render/app controla WebGLRenderer, scene, resize, relógio e ciclo de vida. Render/loaders concentra GLTFLoader, decoders e texturas; objects/materials definem factories; physics conecta corpos/colisores; UI fica no DOM; diagnostics contém métricas. Use módulos independentes e descarte geometria, materiais, texturas, listeners e loops ao sair.

## Implementação
Escolha câmera orbit/follow/chase/rail/first-person com fronteira explícita de entrada. Ajuste aspecto, projeção, DPR limitado e resize. Separe atualização da simulação da interpolação visual. Para física significativa, considere Rapier JS com passos fixos e colisores ajustados ao asset; use colisão simples apenas quando suficiente. Não use mesh renderizada como estado autoritativo.
Carregue GLB/glTF por GLTFLoader; adicione Draco/Meshopt ou KTX2 apenas com compatibilidade validada. Mostre progresso e falha recuperável. Use materiais padrão e iluminação coerente antes de shaders; pós-processamento opcional com custo medido. Limite HUD para preservar visão e interrompa controle de câmera sob menus.

## QA
Cena inicia, câmera funciona, interação e reset previsíveis, resize, contexto perdido/restaurado ou fallback explícito, controle não vaza em modal. Meça draw calls, triângulos, tempo de frame, textura, custo de pós-processamento. Use SpectorJS quando disponível. Capture screenshots via Playwright e teste hardware real quando necessário. Não declare 3D pronto só porque o build passou.
