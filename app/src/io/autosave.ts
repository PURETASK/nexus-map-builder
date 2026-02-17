import { store } from '../state/store';
import { ProjectManager } from './project';

export class AutosaveManager {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private intervalMs = 120000;

  start(): void {
    if (this.intervalId !== null) return;
    this.intervalId = setInterval(() => this.performAutosave(), this.intervalMs);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private async performAutosave(): Promise<void> {
    const state = store.getState();
    if (!state.world || !state.projectPath || !state.isDirty) return;

    const autosavePath = `${state.projectPath}/autosave`;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `autosave_${timestamp}.json`;

    try {
      await window.electron.fs.mkdir(autosavePath);
      await ProjectManager.saveProjectToFile(
        `${autosavePath}/${filename}`,
        state.world,
        state.layers,
        state.objects,
        state.assets.assets,
        state.pois,
        state.roads,
        state.labels
      );
    } catch (error) {
      console.error('Autosave failed:', error);
    }
  }
}

export const autosaveManager = new AutosaveManager();
