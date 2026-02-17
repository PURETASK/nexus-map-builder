import { generateNoiseMap } from './noise';
import { RasterLayer } from '@shared/types/world';

export function generateHeightmap(
  width: number,
  height: number,
  seed: number
): RasterLayer {
  const data = generateNoiseMap(width, height, seed, 6, 0.5, 2.0, 150.0);

  const center = { x: width / 2, y: height / 2 };
  const maxDist = Math.sqrt(center.x * center.x + center.y * center.y);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - center.x;
      const dy = y - center.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const falloff = Math.pow(1 - dist / maxDist, 2.5);
      const idx = y * width + x;
      data[idx] *= falloff;
    }
  }

  return { width, height, data };
}
