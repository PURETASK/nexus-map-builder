import { WorldState, SerializedWorldState } from '@shared/types/world';
import { LayerStack } from '@shared/types/layers';
import { createDefaultLayers } from '../state/layers';
import { PlacedObject } from '@shared/types/objects';
import { Asset } from '@shared/types/assets';
import { POI } from '@shared/types/pois';
import { Road } from '@shared/types/roads';
import { Label } from '@shared/types/labels';

declare global {
  interface Window {
    electron: {
      dialog: {
        openDirectory: () => Promise<string | undefined>;
        saveDirectory: () => Promise<string | undefined>;
        openFile: (filters?: { name: string; extensions: string[] }[]) => Promise<string[]>;
      };
      fs: {
        readFile: (path: string) => Promise<{ success: boolean; data?: string; error?: string }>;
        writeFile: (path: string, content: string) => Promise<{ success: boolean; error?: string }>;
        mkdir: (path: string) => Promise<{ success: boolean; error?: string }>;
        exists: (path: string) => Promise<boolean>;
        copyFile: (src: string, dest: string) => Promise<{ success: boolean; error?: string }>;
      };
    };
  }
}

interface ProjectData {
  world: SerializedWorldState;
  layers: SerializedLayerStack;
  objects: PlacedObject[];
  assets: Asset[];
  pois?: POI[];
  roads?: Road[];
  labels?: Label[];
}

interface SerializedLayerStack {
  layers: Array<{
    id: string;
    name: string;
    type: string;
    visible: boolean;
    opacity: number;
    locked: boolean;
    zIndex: number;
    data?: { width: number; height: number; data: number[] } | null;
    objectIds?: string[];
  }>;
  activeLayerId: string | null;
}

export class ProjectManager {
  static async createProject(basePath: string, world: WorldState): Promise<boolean> {
    try {
      await window.electron.fs.mkdir(`${basePath}/assets`);
      await window.electron.fs.mkdir(`${basePath}/assets/verdance`);
      await window.electron.fs.mkdir(`${basePath}/assets/radiance`);
      await window.electron.fs.mkdir(`${basePath}/assets/sanctuary`);
      await window.electron.fs.mkdir(`${basePath}/assets/abyss`);
      await window.electron.fs.mkdir(`${basePath}/assets/tempest`);
      await window.electron.fs.mkdir(`${basePath}/assets/neutral`);
      await window.electron.fs.mkdir(`${basePath}/exports`);
      await window.electron.fs.mkdir(`${basePath}/autosave`);
      await window.electron.fs.mkdir(`${basePath}/thumbs`);
      const result = await this.saveWorld(basePath, world);
      return result;
    } catch (error) {
      console.error('Failed to create project:', error);
      return false;
    }
  }

  static async saveProjectToFile(
    filepath: string,
    world: WorldState,
    layers: LayerStack,
    objects: PlacedObject[],
    assets: Asset[],
    pois?: POI[],
    roads?: Road[],
    labels?: Label[]
  ): Promise<boolean> {
    const projectData: ProjectData = {
      world: this.serializeWorld(world),
      layers: this.serializeLayers(layers),
      objects,
      assets,
      pois,
      roads,
      labels
    };
    const json = JSON.stringify(projectData, null, 2);
    const result = await window.electron.fs.writeFile(filepath, json);
    return result.success;
  }

  static async saveProjectFull(
    projectPath: string,
    world: WorldState,
    layers: LayerStack,
    objects: PlacedObject[],
    assets: Asset[],
    pois?: POI[],
    roads?: Road[],
    labels?: Label[]
  ): Promise<boolean> {
    return this.saveProjectToFile(
      `${projectPath}/world.json`,
      world,
      layers,
      objects,
      assets,
      pois,
      roads,
      labels
    );
  }

  static async loadProjectFull(projectPath: string): Promise<{
    world: WorldState;
    layers: LayerStack;
    objects: PlacedObject[];
    assets: Asset[];
    pois: POI[];
    roads: Road[];
    labels: Label[];
  } | null> {
    const result = await window.electron.fs.readFile(`${projectPath}/world.json`);
    if (!result.success || !result.data) return null;
    try {
      const data = JSON.parse(result.data);
      const world = data.world ? this.deserializeWorld(data.world) : null;
      if (!world) return null;

      const size = world.metadata.worldSize;
      const layers = data.layers
        ? this.deserializeLayers(data.layers)
        : createDefaultLayers(size);

      return {
        world,
        layers,
        objects: data.objects || [],
        assets: data.assets || [],
        pois: data.pois || [],
        roads: data.roads || [],
        labels: data.labels || []
      };
    } catch (error) {
      console.error('Failed to parse project:', error);
      return null;
    }
  }

  private static serializeLayers(layers: LayerStack): SerializedLayerStack {
    return {
      layers: layers.layers.map((l) => ({
        ...l,
        data:
          l.type !== 'objects' && (l as { data?: { data: Float32Array } }).data
            ? {
                width: (l as { data: { width: number; height: number } }).data.width,
                height: (l as { data: { width: number; height: number } }).data.height,
                data: Array.from((l as { data: { data: Float32Array } }).data.data)
              }
            : undefined,
        objectIds: l.type === 'objects' ? (l as { objectIds: string[] }).objectIds : undefined
      })),
      activeLayerId: layers.activeLayerId
    };
  }

  private static deserializeLayers(serialized: SerializedLayerStack): LayerStack {
    return {
      layers: serialized.layers.map((l) => ({
        ...l,
        data:
          l.data && l.type !== 'objects'
            ? { width: l.data.width, height: l.data.height, data: new Float32Array(l.data.data) }
            : null,
        objectIds: l.type === 'objects' ? (l.objectIds || []) : undefined
      })) as LayerStack['layers'],
      activeLayerId: serialized.activeLayerId
    };
  }

  static async saveWorld(projectPath: string, world: WorldState): Promise<boolean> {
    const serialized = this.serializeWorld(world);
    const json = JSON.stringify(serialized, null, 2);
    const result = await window.electron.fs.writeFile(`${projectPath}/world.json`, json);
    return result.success;
  }

  static async loadWorld(projectPath: string): Promise<WorldState | null> {
    const project = await this.loadProjectFull(projectPath);
    return project?.world ?? null;
  }

  private static serializeWorld(world: WorldState): SerializedWorldState {
    return {
      metadata: world.metadata,
      heightmap: {
        width: world.heightmap.width,
        height: world.heightmap.height,
        data: Array.from(world.heightmap.data)
      },
      moisture: {
        width: world.moisture.width,
        height: world.moisture.height,
        data: Array.from(world.moisture.data)
      },
      temperature: {
        width: world.temperature.width,
        height: world.temperature.height,
        data: Array.from(world.temperature.data)
      },
      biomes: {
        width: world.biomes.width,
        height: world.biomes.height,
        data: Array.from(world.biomes.data)
      },
      waterMask: {
        width: world.waterMask.width,
        height: world.waterMask.height,
        data: Array.from(world.waterMask.data)
      },
      rivers: world.rivers,
      coastline: world.coastline,
      domainInfluence: world.domainInfluence
        ? {
            verdance: Array.from(world.domainInfluence.verdance),
            radiance: Array.from(world.domainInfluence.radiance),
            sanctuary: Array.from(world.domainInfluence.sanctuary),
            abyss: Array.from(world.domainInfluence.abyss),
            tempest: Array.from(world.domainInfluence.tempest)
          }
        : undefined
    };
  }

  private static deserializeWorld(serialized: SerializedWorldState): WorldState {
    return {
      metadata: serialized.metadata,
      heightmap: {
        width: serialized.heightmap.width,
        height: serialized.heightmap.height,
        data: new Float32Array(serialized.heightmap.data)
      },
      moisture: {
        width: serialized.moisture.width,
        height: serialized.moisture.height,
        data: new Float32Array(serialized.moisture.data)
      },
      temperature: {
        width: serialized.temperature.width,
        height: serialized.temperature.height,
        data: new Float32Array(serialized.temperature.data)
      },
      biomes: {
        width: serialized.biomes.width,
        height: serialized.biomes.height,
        data: new Uint8Array(serialized.biomes.data)
      },
      waterMask: {
        width: serialized.waterMask.width,
        height: serialized.waterMask.height,
        data: new Uint8Array(serialized.waterMask.data)
      },
      rivers: serialized.rivers || [],
      coastline: serialized.coastline || [],
      domainInfluence: serialized.domainInfluence
        ? {
            verdance: new Float32Array(serialized.domainInfluence.verdance),
            radiance: new Float32Array(serialized.domainInfluence.radiance),
            sanctuary: new Float32Array(serialized.domainInfluence.sanctuary),
            abyss: new Float32Array(serialized.domainInfluence.abyss),
            tempest: new Float32Array(serialized.domainInfluence.tempest)
          }
        : undefined
    };
  }
}
