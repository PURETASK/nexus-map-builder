export type DomainType =
  | 'verdance'
  | 'radiance'
  | 'sanctuary'
  | 'abyss'
  | 'tempest'
  | 'neutral';

export interface Asset {
  id: string;
  name: string;
  filename: string;
  filepath: string;
  domain: DomainType;
  category: string;
  tags: string[];
  width: number;
  height: number;
  thumbnailPath: string;
  created: string;
}

export interface AssetLibrary {
  assets: Asset[];
  categories: string[];
  domains: DomainType[];
}
