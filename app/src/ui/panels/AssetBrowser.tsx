import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { DomainType } from '@shared/types/assets';

interface AssetBrowserProps {
  onClose: () => void;
}

export const AssetBrowser: React.FC<AssetBrowserProps> = ({ onClose }) => {
  const [assets, setAssets] = useState(store.getState().assets);
  const [filterDomain, setFilterDomain] = useState<DomainType | 'all'>('all');

  useEffect(() => {
    return store.subscribe((state) => setAssets(state.assets));
  }, []);

  const filteredAssets =
    filterDomain === 'all'
      ? assets.assets
      : assets.assets.filter((a) => a.domain === filterDomain);

  const handleSelectAsset = (assetId: string) => {
    store.setState({
      toolState: {
        ...store.getState().toolState,
        selectedAssetId: assetId,
        activeTool: 'stamp'
      }
    });
    onClose();
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 999
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          maxHeight: '80vh',
          background: '#2a2a2a',
          border: '2px solid #444',
          borderRadius: '8px',
          padding: '20px',
          zIndex: 1000,
          color: '#fff',
          overflow: 'auto'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
          <h3>Asset Library</h3>
          <button onClick={onClose}>✕</button>
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ marginRight: '10px' }}>Domain:</label>
          <select
            value={filterDomain}
            onChange={(e) => setFilterDomain(e.target.value as DomainType | 'all')}
            style={{
              padding: '5px',
              background: '#3a3a3a',
              color: '#fff',
              border: '1px solid #555'
            }}
          >
            <option value="all">All</option>
            {assets.domains.map((domain) => (
              <option key={domain} value={domain}>
                {domain.charAt(0).toUpperCase() + domain.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
            gap: '10px',
            maxHeight: '350px',
            overflowY: 'auto',
            padding: '10px',
            background: '#1a1a1a',
            borderRadius: '4px'
          }}
        >
          {filteredAssets.length === 0 ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '40px',
                color: '#888'
              }}
            >
              No assets. Import assets from File → Import Asset
            </div>
          ) : (
            filteredAssets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => handleSelectAsset(asset.id)}
                style={{
                  padding: '8px',
                  background: '#3a3a3a',
                  border: '2px solid transparent',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#666')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'transparent')}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    background: '#2a2a2a',
                    margin: '0 auto 5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    color: '#666'
                  }}
                >
                  {asset.name.substring(0, 2).toUpperCase()}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {asset.name}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};
