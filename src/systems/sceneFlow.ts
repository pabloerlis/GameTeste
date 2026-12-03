/** Engine-independent lifecycle contract for the template's two scenes. */
export type SceneKey = 'boot' | 'lab';
export type ScenePhase = 'loading' | 'ready' | 'error';
export type SceneState = Readonly<{ scene: SceneKey; phase: ScenePhase; error?: string }>;

export class SceneFlow {
  private current: SceneState = { scene: 'boot', phase: 'loading' };
  get state(): SceneState { return { ...this.current }; }

  complete(scene: SceneKey): boolean {
    if (this.current.scene !== scene || this.current.phase !== 'loading') return false;
    this.current = { scene, phase: 'ready' };
    return true;
  }
  fail(scene: SceneKey, message: string): boolean {
    if (this.current.scene !== scene || this.current.phase !== 'loading') return false;
    this.current = { scene, phase: 'error', error: message };
    return true;
  }
  enterLab(): boolean {
    if (this.current.scene !== 'boot' || this.current.phase !== 'ready') return false;
    this.current = { scene: 'lab', phase: 'loading' };
    return true;
  }
  get canReload(): boolean {
    return this.current.phase === 'error' ||
      (this.current.scene === 'lab' && this.current.phase === 'ready');
  }
  reload(): boolean {
    if (!this.canReload) return false;
    this.current = { scene: 'boot', phase: 'loading' };
    return true;
  }
  get playable(): boolean {
    return this.current.scene === 'lab' && this.current.phase === 'ready';
  }
}
