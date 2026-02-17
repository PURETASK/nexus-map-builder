import { Biome } from '@shared/types/world';
import { RasterLayer, BiomeLayer } from '@shared/types/world';

export function classifyBiomes(
  heightmap: RasterLayer,
  moisture: RasterLayer,
  temperature: RasterLayer,
  seaLevel: number
): BiomeLayer {
  const { width, height } = heightmap;
  const data = new Uint8Array(width * height);

  const biomeToIndex: Record<Biome, number> = {
    [Biome.Ocean]: 0,
    [Biome.Coastal]: 1,
    [Biome.Plains]: 2,
    [Biome.EvergreenForest]: 3,
    [Biome.Jungle]: 4,
    [Biome.Desert]: 5,
    [Biome.Tundra]: 6,
    [Biome.Alpine]: 7,
    [Biome.Swamp]: 8,
    [Biome.Volcanic]: 9,
    [Biome.Corrupted]: 10
  };

  for (let i = 0; i < width * height; i++) {
    const h = heightmap.data[i];
    const m = moisture.data[i];
    const t = temperature.data[i];

    let biome: Biome;

    if (h < seaLevel) {
      biome = Biome.Ocean;
    } else if (h < seaLevel + 0.05) {
      biome = Biome.Coastal;
    } else if (h > 0.8) {
      biome = t > 0.3 ? Biome.Alpine : Biome.Tundra;
    } else if (t < 0.2) {
      biome = Biome.Tundra;
    } else if (t > 0.8 && m > 0.7) {
      biome = Biome.Jungle;
    } else if (m < 0.2) {
      biome = t > 0.6 ? Biome.Desert : Biome.Plains;
    } else if (m > 0.8 && h < 0.5) {
      biome = Biome.Swamp;
    } else if (m > 0.5) {
      biome = t > 0.5 ? Biome.Jungle : Biome.EvergreenForest;
    } else {
      biome = Biome.Plains;
    }

    if (h > 0.6 && h < 0.75 && m < 0.3 && t > 0.7) {
      biome = Biome.Volcanic;
    }

    data[i] = biomeToIndex[biome];
  }

  return { width, height, data };
}

export function generateWaterMask(heightmap: RasterLayer, seaLevel: number): BiomeLayer {
  const { width, height, data } = heightmap;
  const mask = new Uint8Array(width * height);

  for (let i = 0; i < width * height; i++) {
    mask[i] = data[i] < seaLevel ? 1 : 0;
  }

  return { width, height, data: mask };
}
