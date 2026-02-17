import { Vector2 } from './world';

export type DomainType = 'verdance' | 'radiance' | 'sanctuary' | 'abyss' | 'tempest';

export interface DomainDefinition {
  id: DomainType;
  name: string;
  color: string;
  secondaryColor: string;
  description: string;
}

export interface DomainInfluence {
  verdance: Float32Array;
  radiance: Float32Array;
  sanctuary: Float32Array;
  abyss: Float32Array;
  tempest: Float32Array;
}

export interface DomainPolygon {
  id: string;
  domain: DomainType;
  points: Vector2[];
  name?: string;
  fillOpacity: number;
  borderStyle: 'solid' | 'dashed' | 'organic' | 'geometric';
  borderWidth: number;
}

export const DOMAIN_DEFINITIONS: Record<DomainType, DomainDefinition> = {
  verdance: {
    id: 'verdance',
    name: 'Verdance',
    color: '#22aa44',
    secondaryColor: '#88cc99',
    description: 'Life, Growth, Communion'
  },
  radiance: {
    id: 'radiance',
    name: 'Radiance',
    color: '#ffaa00',
    secondaryColor: '#ffdd66',
    description: 'Flame, Rebirth, Ascension'
  },
  sanctuary: {
    id: 'sanctuary',
    name: 'Sanctuary',
    color: '#ffeeaa',
    secondaryColor: '#ffffff',
    description: 'Order, Protection, Oaths'
  },
  abyss: {
    id: 'abyss',
    name: 'Abyss',
    color: '#6633aa',
    secondaryColor: '#cc3366',
    description: 'Corruption, Consumption, Void'
  },
  tempest: {
    id: 'tempest',
    name: 'Tempest',
    color: '#3388cc',
    secondaryColor: '#99ccff',
    description: 'Storm, Motion, Chaos'
  }
};
