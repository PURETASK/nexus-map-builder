export interface BuiltInIcon {
  id: string;
  name: string;
  svg: string;
  category: string;
  domain: string;
}

export const BUILT_IN_ICONS: BuiltInIcon[] = [
  { id: 'verdance_great_tree', name: 'Great Tree', category: 'terrain', domain: 'verdance', svg: '' },
  { id: 'verdance_grove', name: 'Sacred Grove', category: 'structure', domain: 'verdance', svg: '' },
  { id: 'radiance_volcano', name: 'Volcano', category: 'terrain', domain: 'radiance', svg: '' },
  { id: 'radiance_phoenix', name: 'Phoenix Palace', category: 'settlement', domain: 'radiance', svg: '' },
  { id: 'sanctuary_fortress', name: 'Fortress', category: 'settlement', domain: 'sanctuary', svg: '' },
  { id: 'sanctuary_cathedral', name: 'Cathedral', category: 'structure', domain: 'sanctuary', svg: '' },
  { id: 'abyss_castle', name: 'Evil Castle', category: 'settlement', domain: 'abyss', svg: '' },
  { id: 'abyss_ruins', name: 'Drow Ruins', category: 'ruins', domain: 'abyss', svg: '' },
  { id: 'tempest_ice', name: 'Ice Palace', category: 'settlement', domain: 'tempest', svg: '' },
  { id: 'tempest_spire', name: 'Lightning Spire', category: 'structure', domain: 'tempest', svg: '' },
  { id: 'neutral_capital', name: 'Capital City', category: 'settlement', domain: 'neutral', svg: '' },
  { id: 'neutral_city', name: 'City', category: 'settlement', domain: 'neutral', svg: '' },
  { id: 'neutral_town', name: 'Town', category: 'settlement', domain: 'neutral', svg: '' },
  { id: 'neutral_village', name: 'Village', category: 'settlement', domain: 'neutral', svg: '' },
  { id: 'neutral_ruins', name: 'Ruins', category: 'ruins', domain: 'neutral', svg: '' },
  { id: 'neutral_mountain', name: 'Mountain Peak', category: 'terrain', domain: 'neutral', svg: '' },
  { id: 'neutral_cave', name: 'Cave', category: 'terrain', domain: 'neutral', svg: '' },
  { id: 'neutral_portal', name: 'Portal', category: 'special', domain: 'neutral', svg: '' }
];

export function getIconsByDomain(domain: string): BuiltInIcon[] {
  return BUILT_IN_ICONS.filter((i) => i.domain === domain || i.domain === 'neutral');
}
