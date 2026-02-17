import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { RoadStyle } from '@shared/types/roads';

export const RoadPanel: React.FC = () => {
  const [style, setStyle] = useState<RoadStyle>(store.getState().toolState.selectedRoadStyle);

  useEffect(() => {
    return store.subscribe((state) => setStyle(state.toolState.selectedRoadStyle));
  }, []);

  if (store.getState().toolState.activeTool !== 'road') return null;

  const handleChange = (s: RoadStyle) => {
    store.setState({
      toolState: { ...store.getState().toolState, selectedRoadStyle: s }
    });
  };

  const styles: RoadStyle[] = ['path', 'road', 'highway', 'trade_route', 'ley_line'];

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Road Style</h4>
      <select
        value={style}
        onChange={(e) => handleChange(e.target.value as RoadStyle)}
        style={{
          width: '100%',
          padding: '8px',
          background: '#3a3a3a',
          color: '#fff',
          border: '1px solid #555'
        }}
      >
        {styles.map((s) => (
          <option key={s} value={s}>
            {s.replace('_', ' ')}
          </option>
        ))}
      </select>
      <p style={{ fontSize: '11px', marginTop: '6px', color: '#999' }}>
        Click to add points, double-click to finish
      </p>
    </div>
  );
};
