import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { DOMAIN_DEFINITIONS, DomainType } from '@shared/types/domains';

export const DomainPanel: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState<DomainType | null>(
    store.getState().toolState.selectedDomain
  );

  useEffect(() => {
    return store.subscribe((state) => setSelectedDomain(state.toolState.selectedDomain));
  }, []);

  if (store.getState().toolState.activeTool !== 'influence') return null;

  const handleSelect = (domain: DomainType | null) => {
    store.setState({
      toolState: { ...store.getState().toolState, selectedDomain: domain }
    });
  };

  const domains: (DomainType | null)[] = [
    null,
    'verdance',
    'radiance',
    'sanctuary',
    'abyss',
    'tempest'
  ];

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Domain Influence</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {domains.map((d) => (
          <button
            key={d ?? 'clear'}
            onClick={() => handleSelect(d)}
            title={d ? DOMAIN_DEFINITIONS[d].name : 'Clear'}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: d ? DOMAIN_DEFINITIONS[d].color : '#555',
              border: selectedDomain === d ? '2px solid #fff' : '1px solid #666',
              cursor: 'pointer'
            }}
          />
        ))}
      </div>
    </div>
  );
};
