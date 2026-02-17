import { describe, it, expect } from 'vitest';
import { createDefaultLayers, applyEditLayersToHeight } from './layers';

describe('layers', () => {
  it('createDefaultLayers creates layers for world size', () => {
    const stack = createDefaultLayers(512);
    expect(stack.layers).toHaveLength(4);
    expect(stack.layers[0].data?.width).toBe(512);
    expect(stack.layers[0].data?.height).toBe(512);
  });

  it('applyEditLayersToHeight returns copy when no edits', () => {
    const base = new Float32Array([0.5, 0.3, 0.8]);
    const stack = createDefaultLayers(2);
    const result = applyEditLayersToHeight(base, stack);
    expect(result).not.toBe(base);
    expect(result[0]).toBeCloseTo(0.5);
    expect(result[1]).toBeCloseTo(0.3);
    expect(result[2]).toBeCloseTo(0.8);
  });
});
