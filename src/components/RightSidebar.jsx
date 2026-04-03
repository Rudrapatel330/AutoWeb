import React from 'react';
import { useStore } from '../store';

const RightSidebar = () => {
  const { selectedId, objects, updateObject, rightSidebarMode, visuals, setVisuals } = useStore();
  const selectedObj = objects.find(o => o.id === selectedId);

  if (!selectedObj && rightSidebarMode !== 'visuals') {
    return (
      <div className="glass-panel" style={{ width: '280px', display: 'flex', borderLeft: '1px solid var(--border-color)', zIndex: 10, justifyContent: 'center', alignItems: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Select an element</span>
      </div>
    );
  }

  const isUiType = selectedObj?.type === 'text' || selectedObj?.type === 'image' || selectedObj?.type === 'box-ui';

  const handleVectorChange = (prop, axis, value) => {
    if (!selectedObj) return;
    let axisIndex = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    const current = [...selectedObj[prop]];
    current[axisIndex] = parseFloat(value) || 0;
    updateObject(selectedId, { [prop]: current });

    const st = useStore.getState();
    if (st.autoKeyframe) {
      st.addKeyframe(st.currentTime, selectedId, {
        position: prop === 'position' ? current : selectedObj.position,
        rotation: prop === 'rotation' ? current : selectedObj.rotation,
        scale: prop === 'scale' ? current : selectedObj.scale
      });
    }
  };

  const updateUiData = (updates) => {
    updateObject(selectedId, { uiData: { ...selectedObj.uiData, ...updates } });
  };

  const headerTitle = {
    properties: 'Properties',
    css: '✨ Effects & Behaviors',
    visuals: '🌈 Global Visuals'
  }[rightSidebarMode];

  return (
    <div className="glass-panel" style={{ width: '280px', display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border-color)', zIndex: 10, overflowY: 'auto' }}>
      <div style={{ padding: '15px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>
        {headerTitle}
      </div>
      <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* VISUALS MODE */}
        {rightSidebarMode === 'visuals' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Bloom (Glow)</label>
                <input 
                  type="checkbox" 
                  checked={visuals.bloom} 
                  onChange={e => setVisuals({ bloom: e.target.checked })}
                />
              </div>
              {visuals.bloom && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingLeft: '10px', borderLeft: '2px solid var(--accent)' }}>
                  <div>
                    <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Intensity</label>
                    <input type="range" min="0" max="3" step="0.1" value={visuals.intensity} onChange={e => setVisuals({ intensity: parseFloat(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Radius</label>
                    <input type="range" min="0" max="1" step="0.05" value={visuals.radius} onChange={e => setVisuals({ radius: parseFloat(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                </div>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Chromatic Aberration</label>
                <input 
                  type="checkbox" 
                  checked={visuals.chromaticAberration} 
                  onChange={e => setVisuals({ chromaticAberration: e.target.checked })}
                />
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 'bold' }}>✨ Particles (Atmosphere)</label>
                <input 
                  type="checkbox" 
                  checked={visuals.particles} 
                  onChange={e => setVisuals({ particles: e.target.checked })}
                />
              </div>
              {visuals.particles && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingLeft: '10px', borderLeft: '2px solid var(--accent)' }}>
                  <div>
                    <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Density</label>
                    <input type="range" min="100" max="10000" step="100" value={visuals.particleDensity} onChange={e => setVisuals({ particleDensity: parseInt(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Speed Scale</label>
                    <input type="range" min="0" max="5" step="0.1" value={visuals.particleSpeed} onChange={e => setVisuals({ particleSpeed: parseFloat(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 'bold' }}>🎨 Page Background</label>
              <div style={{ marginTop: '10px' }}>
                <input 
                  type="color" 
                  value={visuals.backgroundColor || '#ffffff'} 
                  onChange={e => setVisuals({ backgroundColor: e.target.value })} 
                  style={{ width: '100%', height: '35px', padding: '2px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        )}

        {selectedObj && rightSidebarMode === 'properties' && (
          <>
            {/* Name */}
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Name</label>
              <input type="text" value={selectedObj.name} onChange={(e) => updateObject(selectedId, { name: e.target.value })} style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }} />
            </div>

            {/* Transform */}
            {['position', 'rotation', 'scale'].map(prop => (
              <div key={prop}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{prop}</label>
                <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
                  {['x', 'y', 'z'].map((axis, i) => (
                    <div key={axis} style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0 5px', flex: 1 }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{axis}</span>
                      <input type="number" step="0.1" value={selectedObj[prop][i].toFixed(2)} onChange={(e) => handleVectorChange(prop, axis, e.target.value)} style={{ width: '100%', padding: '4px', background: 'transparent', border: 'none', color: 'white', outline: 'none', textAlign: 'right', fontSize: '0.85rem' }} />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Material Section */}
            {(selectedObj.type === 'mesh' || selectedObj.type === 'text' || selectedObj.type === 'box-ui') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Basic Color</label>
                  <input type="color" value={selectedObj.color || (selectedObj.uiData?.backgroundColor || '#ffffff')} onChange={(e) => {
                    if (selectedObj.type === 'mesh') updateObject(selectedId, { color: e.target.value });
                    else updateUiData({ backgroundColor: e.target.value, color: e.target.value });
                  }} style={{ width: '100%', height: '35px', padding: '2px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', marginTop: '5px', cursor: 'pointer' }} />
                </div>
                
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 'bold' }}>💎 Material (Physical)</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Metalness</label>
                        <span style={{ fontSize: '0.65rem' }}>{selectedObj.material?.metalness ?? 0}</span>
                      </div>
                      <input type="range" min="0" max="1" step="0.01" value={selectedObj.material?.metalness ?? 0} onChange={e => updateObject(selectedId, { material: { ...selectedObj.material, metalness: parseFloat(e.target.value) } })} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Roughness</label>
                        <span style={{ fontSize: '0.65rem' }}>{selectedObj.material?.roughness ?? 0.5}</span>
                      </div>
                      <input type="range" min="0" max="1" step="0.01" value={selectedObj.material?.roughness ?? 0.5} onChange={e => updateObject(selectedId, { material: { ...selectedObj.material, roughness: parseFloat(e.target.value) } })} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Transmission (Glass)</label>
                        <span style={{ fontSize: '0.65rem' }}>{selectedObj.material?.transmission ?? 0}</span>
                      </div>
                      <input type="range" min="0" max="1" step="0.01" value={selectedObj.material?.transmission ?? 0} onChange={e => updateObject(selectedId, { material: { ...selectedObj.material, transmission: parseFloat(e.target.value) } })} style={{ width: '100%' }} />
                    </div>
                    {selectedObj.material?.transmission > 0 && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Thickness</label>
                          <span style={{ fontSize: '0.65rem' }}>{selectedObj.material?.thickness ?? 0}</span>
                        </div>
                        <input type="range" min="0" max="5" step="0.1" value={selectedObj.material?.thickness ?? 0} onChange={e => updateObject(selectedId, { material: { ...selectedObj.material, thickness: parseFloat(e.target.value) } })} style={{ width: '100%' }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Click Action */}
            {selectedObj.uiData && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 'bold' }}>⚡ Click Action</label>
                <select value={selectedObj.uiData.action?.type || 'none'} onChange={e => updateUiData({ action: { ...selectedObj.uiData.action, type: e.target.value } })} style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }}>
                  <option value="none">None</option>
                  <option value="url">Open URL</option>
                  <option value="scroll">Scroll to Section</option>
                </select>
                {selectedObj.uiData.action?.type !== 'none' && (
                  <input type="text" placeholder={selectedObj.uiData.action?.type === 'url' ? 'https://...' : 'Section ID (#id)'} value={selectedObj.uiData.action?.value || ''} onChange={e => updateUiData({ action: { ...selectedObj.uiData.action, value: e.target.value } })} style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }} />
                )}
              </div>
            )}

            {/* UI Content */}
            {isUiType && selectedObj.uiData && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Content</label>
                {selectedObj.type === 'text' ? (
                  <textarea style={{ width: '100%', height: '60px', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px', resize: 'vertical' }} value={selectedObj.uiData.content} onChange={(e) => updateUiData({ content: e.target.value })} />
                ) : (
                  <input type="text" style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }} value={selectedObj.uiData.content} placeholder="URL / Path" onChange={(e) => updateUiData({ content: e.target.value })} />
                )}
              </div>
            )}
          </>
        )}

        {selectedObj && rightSidebarMode === 'css' && selectedObj.uiData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Opacity</label>
              <input type="range" min="0" max="1" step="0.05" value={selectedObj.uiData.opacity ?? 1} onChange={e => updateUiData({ opacity: parseFloat(e.target.value) })} style={{ width: '100%' }} />
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <h3 style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '10px', textTransform: 'uppercase' }}>Effects & Behaviors</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Idle Animation</label>
                  <div className="preview-grid">{['none', 'float', 'spin', 'pulse'].map(id => (<div key={id} className={`preview-card ${selectedObj.uiData.effects?.idle === id || (id === 'none' && !selectedObj.uiData.effects?.idle) ? 'active' : ''}`} onClick={() => updateUiData({ effects: { ...selectedObj.uiData.effects, idle: id === 'none' ? null : id } })}><div className="preview-icon-wrapper"><div style={{ width: '12px', height: '12px', background: 'white', borderRadius: '2px' }} /></div><span style={{ fontSize: '0.65rem' }}>{id.toUpperCase()}</span></div>))}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Hover Effect</label>
                  <div className="preview-grid">{['none', 'scale', 'glow'].map(id => (<div key={id} className={`preview-card ${selectedObj.uiData.effects?.hover === id || (id === 'none' && !selectedObj.uiData.effects?.hover) ? 'active' : ''}`} onClick={() => updateUiData({ effects: { ...selectedObj.uiData.effects, hover: id === 'none' ? null : id } })}><div className="preview-icon-wrapper"><div style={{ width: '12px', height: '12px', background: 'white', borderRadius: '2px' }} /></div><span style={{ fontSize: '0.65rem' }}>{id.toUpperCase()}</span></div>))}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RightSidebar;
