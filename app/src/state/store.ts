import { WorldState, ViewState } from '@shared/types/world';
import { PlacedObject, ObjectSelection } from '@shared/types/objects';
import { AssetLibrary } from '@shared/types/assets';
import { LayerStack } from '@shared/types/layers';
import { ToolState, BrushSettings } from '@shared/types/tools';
import { POI } from '@shared/types/pois';
import { Road } from '@shared/types/roads';
import { Label } from '@shared/types/labels';
import { RenderingPreset } from '@shared/types/presets';
import { generateDomainInfluence } from '../gen/domains';
import { CommandHistory } from './commands/CommandHistory';
import { Command } from './commands/Command';
import { ObjectDeleteCommand } from './commands/ObjectDeleteCommand';
import { generateHeightmap } from '../gen/heightmap';
import { generateMoistureMap, generateTemperatureMap } from '../gen/climate';
import { classifyBiomes, generateWaterMask } from '../gen/biomes';
import { extractCoastline } from '../sim/water';
import { generateRivers } from '../sim/rivers';
import { createDefaultLayers, applyEditLayersToHeight } from './layers';
import { createEmptyAssetLibrary } from './assets';
import { Quadtree } from '../editor/Quadtree';

export interface AppState {
  world: WorldState | null;
  projectPath: string | null;
  isDirty: boolean;
  view: ViewState;
  layers: LayerStack;
  objects: PlacedObject[];
  assets: AssetLibrary;
  pois: POI[];
  roads: Road[];
  labels: Label[];
  selection: ObjectSelection;
  toolState: ToolState;
  recentProjects: string[];
  activePreset: RenderingPreset;
}

type Listener = (state: AppState) => void;

class Store {
  private state: AppState = {
    world: null,
    projectPath: null,
    isDirty: false,
    view: {
      pan: { x: 0, y: 0 },
      zoom: 1,
      layers: {
        terrain: true,
        biomes: true,
        rivers: true,
        water: true
      }
    },
    layers: createDefaultLayers(1024),
    objects: [],
    assets: createEmptyAssetLibrary(),
    selection: { objectIds: [] },
    toolState: {
      activeTool: 'select',
      brushSettings: {
        mode: 'raise',
        size: 20,
        hardness: 0.5,
        strength: 0.5
      },
      selectedAssetId: null,
      selectedPOIIconId: null,
      selectedDomain: null,
      selectedRoadStyle: 'road',
      selectedLabelCategory: 'custom'
    },
    pois: [],
    roads: [],
    labels: [],
    recentProjects: this.loadRecentProjects(),
    activePreset: 'default'
  };

  private listeners: Listener[] = [];
  private commandHistory = new CommandHistory();
  private quadtree: Quadtree | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  notifyListeners(): void {
    this.listeners.forEach((l) => l(this.state));
  }

  getState(): AppState {
    return this.state;
  }

  setState(partial: Partial<AppState>): void {
    this.state = { ...this.state, ...partial };
    this.notifyListeners();
  }

  generateWorld(seed: number, size = 1024): void {
    const seaLevel = 0.35;
    const heightmap = generateHeightmap(size, size, seed);
    const moisture = generateMoistureMap(size, size, seed);
    const temperature = generateTemperatureMap(size, size, seed, heightmap);
    const biomes = classifyBiomes(heightmap, moisture, temperature, seaLevel);
    const waterMask = generateWaterMask(heightmap, seaLevel);
    const coastline = extractCoastline(waterMask, seaLevel);
    const rivers = generateRivers(heightmap, waterMask, seed, 25);

    const domainInfluence = generateDomainInfluence(size, size, seed);

    const world: WorldState = {
      metadata: {
        seed,
        worldSize: size,
        version: '0.3.0',
        created: new Date().toISOString(),
        modified: new Date().toISOString(),
        seaLevel
      },
      heightmap,
      moisture,
      temperature,
      biomes,
      waterMask,
      rivers,
      coastline,
      domainInfluence,
      domainPolygons: [],
      pois: [],
      roads: [],
      labels: []
    };

    this.setState({
      world,
      pois: [],
      roads: [],
      labels: [],
      isDirty: true,
      layers: createDefaultLayers(size)
    });
    this.rebuildQuadtree();
  }

  setWorld(world: WorldState, projectPath: string): void {
    this.setState({ world, projectPath, isDirty: false });
    this.rebuildQuadtree();
  }

  markDirty(): void {
    this.setState({ isDirty: true });
  }

  setProjectPath(path: string): void {
    this.setState({ projectPath: path });
    this.addRecentProject(path);
  }

  updateView(view: Partial<ViewState>): void {
    this.setState({ view: { ...this.state.view, ...view } });
  }

  executeCommand(command: Command): void {
    this.commandHistory.execute(command);
    this.markDirty();
    this.notifyListeners();
  }

  undo(): void {
    if (this.commandHistory.undo()) {
      this.markDirty();
      this.notifyListeners();
    }
  }

  redo(): void {
    if (this.commandHistory.redo()) {
      this.markDirty();
      this.notifyListeners();
    }
  }

  canUndo(): boolean {
    return this.commandHistory.canUndo();
  }

  canRedo(): boolean {
    return this.commandHistory.canRedo();
  }

  addObject(obj: PlacedObject): void {
    this.state.objects.push(obj);
    this.quadtree?.insert(obj);
    this.notifyListeners();
  }

  removeObject(id: string): void {
    this.state.objects = this.state.objects.filter((o) => o.id !== id);
    this.rebuildQuadtree();
    this.notifyListeners();
  }

  updateObject(obj: PlacedObject): void {
    const index = this.state.objects.findIndex((o) => o.id === obj.id);
    if (index !== -1) {
      this.state.objects[index] = obj;
      this.notifyListeners();
    }
  }

  getObject(id: string): PlacedObject | undefined {
    return this.state.objects.find((o) => o.id === id);
  }

  getObjectAtPosition(pos: { x: number; y: number }): PlacedObject | undefined {
    if (!this.quadtree) return undefined;

    const candidates = this.quadtree.retrieve(pos);
    for (const obj of candidates) {
      const asset = this.state.assets.assets.find((a) => a.id === obj.assetId);
      if (!asset) continue;
      const hw = (asset.width * obj.scale) / 2;
      const hh = (asset.height * obj.scale) / 2;
      if (
        pos.x >= obj.position.x - hw &&
        pos.x <= obj.position.x + hw &&
        pos.y >= obj.position.y - hh &&
        pos.y <= obj.position.y + hh
      ) {
        return obj;
      }
    }
    return undefined;
  }

  selectObject(id: string, add = false): void {
    if (add) {
      if (!this.state.selection.objectIds.includes(id)) {
        this.state.selection.objectIds.push(id);
      }
    } else {
      this.state.selection.objectIds = [id];
    }
    this.notifyListeners();
  }

  clearSelection(): void {
    this.state.selection.objectIds = [];
    this.notifyListeners();
  }

  deleteSelectedObjects(): void {
    const objects = this.state.selection.objectIds
      .map((id) => this.getObject(id))
      .filter(Boolean) as PlacedObject[];
    if (objects.length > 0) {
      this.executeCommand(new ObjectDeleteCommand(objects));
      this.clearSelection();
    }
  }

  private rebuildQuadtree(): void {
    if (!this.state.world) return;
    const size = this.state.world.metadata.worldSize;
    this.quadtree = new Quadtree(0, { x: 0, y: 0, width: size, height: size });
    this.state.objects.forEach((obj) => this.quadtree!.insert(obj));
  }

  addAsset(asset: import('@shared/types/assets').Asset): void {
    this.state.assets.assets.push(asset);
    this.notifyListeners();
  }

  addPOI(poi: POI): void {
    this.state.pois.push(poi);
    this.notifyListeners();
  }

  removePOI(id: string): void {
    this.state.pois = this.state.pois.filter((p) => p.id !== id);
    this.notifyListeners();
  }

  addRoad(road: Road): void {
    this.state.roads.push(road);
    this.notifyListeners();
  }

  removeRoad(id: string): void {
    this.state.roads = this.state.roads.filter((r) => r.id !== id);
    this.notifyListeners();
  }

  addLabel(label: Label): void {
    this.state.labels.push(label);
    this.notifyListeners();
  }

  removeLabel(id: string): void {
    this.state.labels = this.state.labels.filter((l) => l.id !== id);
    this.notifyListeners();
  }

  setActivePreset(preset: RenderingPreset): void {
    this.state.activePreset = preset;
    this.notifyListeners();
  }

  updateBrushSettings(settings: Partial<BrushSettings>): void {
    this.state.toolState.brushSettings = {
      ...this.state.toolState.brushSettings,
      ...settings
    };
    this.notifyListeners();
  }

  private loadRecentProjects(): string[] {
    try {
      const stored = localStorage.getItem('nexus_recent_projects');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private addRecentProject(path: string): void {
    const recent = this.state.recentProjects.filter((p) => p !== path);
    recent.unshift(path);
    this.state.recentProjects = recent.slice(0, 10);
    try {
      localStorage.setItem('nexus_recent_projects', JSON.stringify(this.state.recentProjects));
    } catch {
      // ignore
    }
    this.notifyListeners();
  }

  getCompositeHeightmap(): Float32Array {
    if (!this.state.world) return new Float32Array(0);
    return applyEditLayersToHeight(this.state.world.heightmap.data, this.state.layers);
  }

  loadProjectData(data: {
    world: WorldState;
    projectPath: string;
    layers: LayerStack;
    objects: PlacedObject[];
    assets: import('@shared/types/assets').Asset[];
    pois?: POI[];
    roads?: Road[];
    labels?: Label[];
  }): void {
    this.setState({
      world: data.world,
      projectPath: data.projectPath,
      isDirty: false,
      layers: data.layers,
      objects: data.objects,
      assets: { ...this.state.assets, assets: data.assets },
      pois: data.pois ?? [],
      roads: data.roads ?? [],
      labels: data.labels ?? []
    });
    this.rebuildQuadtree();
  }
}

export const store = new Store();
