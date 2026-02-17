import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { LabelCategory } from '@shared/types/labels';

export const LabelPanel: React.FC = () => {
  const [category, setCategory] = useState<LabelCategory>(
    store.getState().toolState.selectedLabelCategory
  );

  useEffect(() => {
    return store.subscribe((state) => setCategory(state.toolState.selectedLabelCategory));
  }, []);

  if (store.getState().toolState.activeTool !== 'label') return null;

  const handleChange = (c: LabelCategory) => {
    store.setState({
      toolState: { ...store.getState().toolState, selectedLabelCategory: c }
    });
  };

  const categories: LabelCategory[] = ['region', 'city', 'water', 'mountain', 'custom'];

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Label Style</h4>
      <select
        value={category}
        onChange={(e) => handleChange(e.target.value as LabelCategory)}
        style={{
          width: '100%',
          padding: '8px',
          background: '#3a3a3a',
          color: '#fff',
          border: '1px solid #555'
        }}
      >
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <p style={{ fontSize: '11px', marginTop: '6px', color: '#999' }}>
        Click to place label (enter text in prompt)
      </p>
    </div>
  );
};
