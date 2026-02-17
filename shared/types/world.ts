export enum Biome {
  Ocean = 'ocean',
  Coastal = 'coastal',
  Plains = 'plains',
  EvergreenForest = 'evergreen_forest',
  Jungle = 'jungle',
  Desert = 'desert',
  Tundra = 'tundra',
  Alpine = 'alpine',
  Swamp = 'swamp',
  Volcanic = 'volcanic',
  Corrupted = 'corrupted'
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface Polyline {
  points: Vector2[];
  width?: number;
}

export interface Polygon {
  points: Vector2[];
}

export interface WorldMetadata {
  seed: number;
  worldSize: number;
  version: string;
  created: string;
  modified: string;
  seaLevel: number;
}

export interface RasterLayer {
  width: number;
  height: number;
  data: Float32Array;
}

export interface BiomeLayer {
  width: number;
  height: number;
  data: Uint8Array;
}

export interface WorldState {
  metadata: WorldMetadata;
  heightmap: RasterLayer;
  moisture: RasterLayer;
  temperature: RasterLayer;
  biomes: BiomeLayer;
  waterMask: BiomeLayer;
  rivers: Polyline[];
  coastline: Polygon[];
  domainInfluence?: import('./domains').DomainInfluence;
  domainPolygons?: import('./domains').DomainPolygon[];
  pois?: import('./pois').POI[];
  roads?: import('./roads').Road[];
  labels?: import('./labels').Label[];
}

export interface SerializedWorldState {
  metadata: WorldMetadata;
  heightmap: {
    width: number;
    height: number;
    data: number[];
  };
  moisture: {
    width: number;
    height: number;
    data: number[];
  };
  temperature: {
    width: number;
    height: number;
    data: number[];
  };
  biomes: {
    width: number;
    height: number;
    data: number[];
  };
  waterMask: {
    width: number;
    height: number;
    data: number[];
  };
  rivers: Polyline[];
  coastline: Polygon[];
  domainInfluence?: {
    verdance: number[];
    radiance: number[];
    sanctuary: number[];
    abyss: number[];
    tempest: number[];
  };
}

export interface ViewState {
  pan: Vector2;
  zoom: number;
  layers: {
    terrain: boolean;
    biomes: boolean;
    rivers: boolean;
    water: boolean;
  };
}
