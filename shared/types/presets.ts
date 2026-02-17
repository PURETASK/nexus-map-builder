export type RenderingPreset =
  | 'default'
  | 'atlas_parchment'
  | 'domain_tint'
  | 'contour_hillshade'
  | 'clean_modern';

export interface PresetSettings {
  id: RenderingPreset;
  name: string;
  backgroundColor: string;
  useSepiaTone: boolean;
  useInkOutlines: boolean;
  useDomainTints: boolean;
  coastlineWidth: number;
  coastlineColor: string;
}

export const RENDERING_PRESETS: Record<RenderingPreset, PresetSettings> = {
  default: {
    id: 'default',
    name: 'Default',
    backgroundColor: '#1a1a1a',
    useSepiaTone: false,
    useInkOutlines: false,
    useDomainTints: false,
    coastlineWidth: 2,
    coastlineColor: '#224466'
  },
  atlas_parchment: {
    id: 'atlas_parchment',
    name: 'Atlas Parchment',
    backgroundColor: '#d4c4a0',
    useSepiaTone: true,
    useInkOutlines: true,
    useDomainTints: false,
    coastlineWidth: 3,
    coastlineColor: '#000000'
  },
  domain_tint: {
    id: 'domain_tint',
    name: 'Domain Tint Overlay',
    backgroundColor: '#1a1a1a',
    useSepiaTone: false,
    useInkOutlines: false,
    useDomainTints: true,
    coastlineWidth: 2,
    coastlineColor: '#224466'
  },
  contour_hillshade: {
    id: 'contour_hillshade',
    name: 'Contour + Hillshade',
    backgroundColor: '#f5f5f5',
    useSepiaTone: false,
    useInkOutlines: false,
    useDomainTints: false,
    coastlineWidth: 2,
    coastlineColor: '#000000'
  },
  clean_modern: {
    id: 'clean_modern',
    name: 'Clean Modern',
    backgroundColor: '#ffffff',
    useSepiaTone: false,
    useInkOutlines: false,
    useDomainTints: false,
    coastlineWidth: 1,
    coastlineColor: '#333333'
  }
};
