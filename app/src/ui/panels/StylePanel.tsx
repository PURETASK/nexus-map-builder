import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { RENDERING_PRESETS, RenderingPreset } from '@shared/types/presets';

export const StylePanel: React.FC = () => {
  const [activePreset, setActivePreset] = useState<RenderingPreset>(
    store.getState().activePreset
  );

  useEffect(() => {
    return store.subscribe((state) => setActivePreset(state.activePreset));
  }, []);

  const handleChange = (preset: RenderingPreset) => {
    store.setActivePreset(preset);
  };

  const presets = Object.values(RENDERING_PRESETS);

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Rendering Preset</h4>
      <select
        value={activePreset}
        onChange={(e) => handleChange(e.target.value as RenderingPreset)}
        style={{
          width: '100%',
          padding: '8px',
          background: '#3a3a3a',
          color: '#fff',
          border: '1px solid #555'
        }}
      >
        {presets.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
};
