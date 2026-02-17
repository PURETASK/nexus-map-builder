import { store } from './store';
import { ProjectManager } from '../io/project';

export async function createNewProject(): Promise<void> {
  const seed = Math.floor(Math.random() * 1000000);
  store.generateWorld(seed);
}

export async function saveProject(): Promise<boolean> {
  const state = store.getState();
  if (!state.world) return false;

  let projectPath = state.projectPath;

  if (!projectPath) {
    projectPath = await window.electron.dialog.saveDirectory();
    if (!projectPath) return false;
    store.setProjectPath(projectPath);
    await ProjectManager.createProject(projectPath, state.world);
  }

  const success = await ProjectManager.saveProjectFull(
    projectPath!,
    state.world,
    state.layers,
    state.objects,
    state.assets.assets,
    state.pois,
    state.roads,
    state.labels
  );

  if (success) store.setState({ isDirty: false });
  return success;
}

export async function openProject(): Promise<boolean> {
  const projectPath = await window.electron.dialog.openDirectory();
  if (!projectPath) return false;

  const project = await ProjectManager.loadProjectFull(projectPath);
  if (!project) {
    alert('Failed to load project');
    return false;
  }

  store.loadProjectData({
    world: project.world,
    projectPath,
    layers: project.layers,
    objects: project.objects,
    assets: project.assets,
    pois: project.pois,
    roads: project.roads,
    labels: project.labels
  });
  return true;
}

export async function saveProjectAs(): Promise<boolean> {
  const state = store.getState();
  if (!state.world) return false;

  const projectPath = await window.electron.dialog.saveDirectory();
  if (!projectPath) return false;

  store.setProjectPath(projectPath);
  await ProjectManager.createProject(projectPath, state.world);

  const success = await ProjectManager.saveProjectFull(
    projectPath,
    state.world,
    state.layers,
    state.objects,
    state.assets.assets,
    state.pois,
    state.roads,
    state.labels
  );
  if (success) store.setState({ isDirty: false });
  return success;
}
