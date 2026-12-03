import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game';
import { parseCatalog } from '../assets/catalog';
import { bindSceneReload, reflectScene, sceneFlow } from './sceneRuntime';

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  init() {
    const flow = sceneFlow(this);
    reflectScene(flow);
    bindSceneReload(this, 'boot', flow);
    this.registry.remove('sprite-catalog');
    this.registry.remove('lab-fixture');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      // Parsed metadata is in the registry; raw boot JSON is not needed by LabScene.
      for (const key of ['production-catalog', 'lab-catalog'])
        if (this.cache.json.exists(key)) this.cache.json.remove(key);
    });
  }
  preload() {
    this.load.json('production-catalog', GAME_CONFIG.assets.productionCatalog);
    this.load.json('lab-catalog', GAME_CONFIG.assets.labCatalog);
  }
  create() {
    const flow = sceneFlow(this);
    try {
      const production = parseCatalog(this.cache.json.get('production-catalog'));
      const lab = parseCatalog(this.cache.json.get('lab-catalog'));
      if (production.has(GAME_CONFIG.assets.fixtureKey)) throw new Error('Reserved QA fixture key');
      const fixture = lab.get(GAME_CONFIG.assets.fixtureKey);
      if (!fixture) throw new Error('Missing QA fixture');
      this.registry.set('sprite-catalog', production);
      this.registry.set('lab-fixture', fixture);
      flow.complete('boot');
      if (flow.enterLab()) {
        reflectScene(flow);
        this.scene.start('lab');
      }
    } catch (error) {
      flow.fail('boot', 'Erro no catálogo: ' + String(error));
      reflectScene(flow);
      console.error(error);
    }
  }
}
