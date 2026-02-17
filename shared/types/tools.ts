import { DomainType } from './domains';
import { RoadStyle } from './roads';
import { LabelCategory } from './labels';

export type ToolType = 'select' | 'brush' | 'stamp' | 'influence' | 'poi' | 'road' | 'label';

export type BrushMode = 'raise' | 'lower' | 'smooth' | 'flatten' | 'biome' | 'water';

export interface BrushSettings {
  mode: BrushMode;
  size: number;
  hardness: number;
  strength: number;
  targetValue?: number;
  targetBiome?: number;
}

export interface ToolState {
  activeTool: ToolType;
  brushSettings: BrushSettings;
  selectedAssetId: string | null;
  selectedPOIIconId: string | null;
  selectedDomain: DomainType | null;
  selectedRoadStyle: RoadStyle;
  selectedLabelCategory: LabelCategory;
}
