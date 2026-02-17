import React, { useEffect, useState } from 'react';
import { store } from '../state/store';

export const StatusBar: React.FC = () => {
  const [info, setInfo] = useState('Ready');

  useEffect(() => {
    return store.subscribe((state) => {
      if (state.world) {
        const { seed, worldSize } = state.world.metadata;
        const objCount = state.objects.length > 0 ? ` | Objects: ${state.objects.length}` : '';
        setInfo(
          `Seed: ${seed} | Size: ${worldSize}x${worldSize} | ${
            state.isDirty ? 'Modified' : 'Saved'
          }${objCount}`
        );
      } else {
        setInfo('No world loaded');
      }
    });
  }, []);

  return (
    <div
      style={{
        height: '30px',
        background: '#2a2a2a',
        borderTop: '1px solid #444',
        display: 'flex',
        alignItems: 'center',
        padding: '0 10px',
        color: '#aaa',
        fontSize: '12px'
      }}
    >
      {info}
    </div>
  );
};
