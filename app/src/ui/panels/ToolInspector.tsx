import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { BrushMode } from '@shared/types/tools';

export const ToolInspector: React.FC = () => {
  const [toolState, setToolState] = useState(store.getState().toolState);

  useEffect(() => {
    return store.subscribe((state) => setToolState(state.toolState));
  }, []);

  if (toolState.activeTool !== 'brush') return null;

  const { brushSettings } = toolState;

  const handleModeChange = (mode: BrushMode) => {
    store.updateBrushSettings({ mode });
  };

  const modes: BrushMode[] = ['raise', 'lower', 'smooth', 'flatten', 'biome', 'water'];

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Brush Settings</h4>
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>
          Mode
        </label>
        <select
          value={brushSettings.mode}
          onChange={(e) => handleModeChange(e.target.value as BrushMode)}
          style={{
            width: '100%',
            padding: '5px',
            background: '#3a3a3a',
            color: '#fff',
            border: '1px solid #555'
          }}
        >
          {modes.map((mode) => (
            <option key={mode} value={mode}>
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>
          Size: {brushSettings.size}
        </label>
        <input
          type="range"
          min={1}
          max={100}
          value={brushSettings.size}
          onChange={(e) => store.updateBrushSettings({ size: parseInt(e.target.value, 10) })}
          style={{ width: '100%' }}
        />
      </div>
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>
          Hardness: {Math.round(brushSettings.hardness * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={brushSettings.hardness}
          onChange={(e) =>
            store.updateBrushSettings({ hardness: parseFloat(e.target.value) })
          }
          style={{ width: '100%' }}
        />
      </div>
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>
          Strength: {Math.round(brushSettings.strength * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={brushSettings.strength}
          onChange={(e) =>
            store.updateBrushSettings({ strength: parseFloat(e.target.value) })
          }
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
};
