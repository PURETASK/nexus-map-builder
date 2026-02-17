import { DomainInfluence, DomainType } from '@shared/types/domains';

export function paintDomainInfluence(
  influence: DomainInfluence,
  domain: DomainType,
  x: number,
  y: number,
  size: number,
  width: number,
  height: number,
  strength: number
): void {
  const radius = size / 2;

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const px = Math.floor(x + dx);
      const py = Math.floor(y + dy);

      if (px < 0 || px >= width || py < 0 || py >= height) continue;

      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > radius) continue;

      const falloff = 1 - dist / radius;
      const idx = py * width + px;

      influence[domain][idx] = Math.min(1, influence[domain][idx] + strength * falloff * 0.05);
    }
  }
}
