import { generateNoiseMap } from './noise';
import { RasterLayer } from '@shared/types/world';

export function generateMoistureMap(
  width: number,
  height: number,
  seed: number
): RasterLayer {
  const data = generateNoiseMap(width, height, seed + 1000, 4, 0.6, 2.0, 120.0);
  return { width, height, data };
}

export function generateTemperatureMap(
  width: number,
  height: number,
  seed: number,
  heightmap: RasterLayer
): RasterLayer {
  const data = generateNoiseMap(width, height, seed + 2000, 3, 0.5, 2.0, 200.0);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const latitudeFactor = 1 - Math.abs(y - height / 2) / (height / 2);
      const elevationFactor = 1 - heightmap.data[idx] * 0.7;
      data[idx] = data[idx] * 0.3 + latitudeFactor * 0.4 + elevationFactor * 0.3;
    }
  }

  return { width, height, data };
}
