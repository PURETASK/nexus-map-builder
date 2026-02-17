import { Asset, AssetLibrary, DomainType } from '@shared/types/assets';

export function createEmptyAssetLibrary(): AssetLibrary {
  return {
    assets: [],
    categories: ['trees', 'cities', 'ruins', 'mountains', 'icons', 'creatures'],
    domains: ['verdance', 'radiance', 'sanctuary', 'abyss', 'tempest', 'neutral']
  };
}
