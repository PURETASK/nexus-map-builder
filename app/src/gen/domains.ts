import { DomainInfluence, DomainType } from '@shared/types/domains';
import { SeededRandom } from './noise';

export function generateDomainInfluence(
  width: number,
  height: number,
  seed: number
): DomainInfluence {
  const rng = new SeededRandom(seed + 10000);
  const domains: DomainType[] = ['verdance', 'radiance', 'sanctuary', 'abyss', 'tempest'];

  const domainCenters: { domain: DomainType; x: number; y: number; strength: number }[] = [];
  for (let i = 0; i < 4; i++) {
    domainCenters.push({
      domain: domains[i],
      x: rng.range(width * 0.2, width * 0.8),
      y: rng.range(height * 0.2, height * 0.8),
      strength: rng.range(0.6, 1.0)
    });
  }

  const influence: DomainInfluence = {
    verdance: new Float32Array(width * height),
    radiance: new Float32Array(width * height),
    sanctuary: new Float32Array(width * height),
    abyss: new Float32Array(width * height),
    tempest: new Float32Array(width * height)
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;

      domainCenters.forEach((center) => {
        const dx = x - center.x;
        const dy = y - center.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = Math.sqrt(width * width + height * height) * 0.5;
        const falloff = Math.max(0, 1 - dist / maxDist);
        influence[center.domain][idx] += falloff * center.strength;
      });

      const total =
        influence.verdance[idx] +
        influence.radiance[idx] +
        influence.sanctuary[idx] +
        influence.abyss[idx] +
        influence.tempest[idx];
      if (total > 0) {
        influence.verdance[idx] /= total;
        influence.radiance[idx] /= total;
        influence.sanctuary[idx] /= total;
        influence.abyss[idx] /= total;
        influence.tempest[idx] /= total;
      }
    }
  }

  return influence;
}

export function createEmptyDomainInfluence(size: number): DomainInfluence {
  return {
    verdance: new Float32Array(size * size),
    radiance: new Float32Array(size * size),
    sanctuary: new Float32Array(size * size),
    abyss: new Float32Array(size * size),
    tempest: new Float32Array(size * size)
  };
}
