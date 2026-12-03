import Phaser from 'phaser';
import { SceneFlow, type SceneKey } from '../systems/sceneFlow';

// One lifecycle per game instance, retained across scene shutdown/restart.
const flows = new WeakMap<Phaser.Game, SceneFlow>();
export function sceneFlow(scene: Phaser.Scene): SceneFlow {
  let flow = flows.get(scene.game);
  if (!flow) { flow = new SceneFlow(); flows.set(scene.game, flow); }
  return flow;
}
export function reflectScene(flow: SceneFlow): void {
  const state = flow.state;
  const body = document.body;
  body.dataset.scene = state.scene;
  body.dataset.phase = state.phase;
  body.dataset.ready = state.phase === 'error' ? 'error' : String(flow.playable);
  const status = document.getElementById('scene-status')!;
  status.textContent = state.phase === 'error' ? 'Falha no carregamento. Tente recarregar.' :
    flow.playable ? 'Laboratório pronto' : state.scene === 'boot' ? 'Carregando catálogos…' : 'Carregando laboratório…';
  for (const id of ['left', 'right', 'reset'])
    (document.getElementById(id) as HTMLButtonElement).disabled = !flow.playable;
  const reload = document.getElementById('reload') as HTMLButtonElement;
  reload.disabled = !flow.canReload;
  if (!flow.playable) {
    delete body.dataset.animation;
    delete body.dataset.frame;
    delete body.dataset.fixture;
    document.getElementById('status')!.textContent = state.error ?? 'Carregando';
  }
}
export function bindSceneReload(scene: Phaser.Scene, key: SceneKey, flow: SceneFlow): void {
  const controller = new AbortController();
  document.getElementById('reload')!.addEventListener('click', () => {
    if (!flow.reload()) return;
    reflectScene(flow); // Guard against duplicate requests before Phaser processes its queue.
    if (key === 'boot') scene.scene.restart();
    else scene.scene.start('boot');
  }, { signal: controller.signal });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => controller.abort());
}
