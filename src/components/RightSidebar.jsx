import React from 'react';
import { useStore } from '../store';

const RightSidebar = () => {
  const { selectedId, objects, updateObject, uiElements, updateUiElement } = useStore();
  const selectedObj = objects.find(o => o.id === selectedId);
  const selectedUi = uiElements ? uiElements.find(u => u.id === selectedId) : null;

  if (!selectedObj && !selectedUi) {
    return (
      <div className="glass-panel" style={{ width: '280px', display: 'flex', borderLeft: '1px solid var(--border-color)', zIndex: 10, justifyContent: 'center', alignItems: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Select an element</span>
      </div>
    );
  }

  const handleVectorChange = (prop, axis, value) => {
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

  return (
    <div className="glass-panel" style={{ width: '280px', display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border-color)', zIndex: 10, overflowY: 'auto' }}>
      <div style={{ padding: '15px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>Properties</div>
      <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {selectedObj && (
          <>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Name</label>
              <input 
                type="text" 
                value={selectedObj.name} 
                onChange={(e) => updateObject(selectedId, { name: e.target.value })}
                style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }} 
              />
            </div>

            {['position', 'rotation', 'scale'].map(prop => (
              <div key={prop}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>{prop}</label>
                <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
                  {['x', 'y', 'z'].map((axis, i) => (
                    <div key={axis} style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0 5px' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{axis}</span>
                      <input 
                        type="number" 
                        step="0.1"
                        value={selectedObj[prop][i].toFixed(2)}
                        onChange={(e) => handleVectorChange(prop, axis, e.target.value)}
                        style={{ width: '100%', padding: '4px', background: 'transparent', border: 'none', color: 'white', outline: 'none', textAlign: 'right', fontSize: '0.85rem' }} 
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {selectedObj.type === 'mesh' && (
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Color</label>
                <input 
                  type="color" 
                  value={selectedObj.color} 
                  onChange={(e) => updateObject(selectedId, { color: e.target.value })}
                  style={{ width: '100%', height: '40px', padding: '2px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', marginTop: '5px', cursor: 'pointer' }} 
                />
              </div>
            )}
          </>
        )}

        {selectedUi && (
          <>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Name</label>
              <input 
                type="text" 
                value={selectedUi.name} 
                onChange={(e) => updateUiElement(selectedUi.id, { name: e.target.value })}
                style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }} 
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Content</label>
              {selectedUi.type === 'text' ? (
                <textarea 
                  style={{ width: '100%', height: '80px', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px', resize: 'vertical' }}
                  value={selectedUi.content}
                  onChange={(e) => updateUiElement(selectedUi.id, { content: e.target.value })}
                />
              ) : (
                <input 
                  type="text" 
                  style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }}
                  value={selectedUi.content}
                  placeholder="Image URL"
                  onChange={(e) => updateUiElement(selectedUi.id, { content: e.target.value })}
                />
              )}
            </div>

            {selectedUi.type === 'text' && (
              <>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Text Color</label>
                  <input 
                    type="color" 
                    value={selectedUi.style.color} 
                    onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, color: e.target.value }})} 
                    style={{ width: '100%', height: '40px', padding: '2px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', marginTop: '5px', cursor: 'pointer' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Font Size (px)</label>
                  <input 
                    type="number" 
                    value={parseInt(selectedUi.style.fontSize)} 
                    onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, fontSize: `${e.target.value}px` }})} 
                    style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }}
                  />
                </div>
              </>
            )}

            {selectedUi.type === 'box' && (
              <>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Box Color</label>
                  <input 
                    type="color" 
                    value={selectedUi.style.backgroundColor} 
                    onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, backgroundColor: e.target.value }})} 
                    style={{ width: '100%', height: '40px', padding: '2px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '4px', marginTop: '5px', cursor: 'pointer' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Width</label>
                    <input 
                      type="text" 
                      value={selectedUi.style.width || ''} 
                      onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, width: e.target.value }})} 
                      style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Height</label>
                    <input 
                      type="text" 
                      value={selectedUi.style.height || ''} 
                      onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, height: e.target.value }})} 
                      style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Rotation (deg)</label>
              <input 
                type="number" 
                value={parseInt(selectedUi.style.rotate || '0')} 
                onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, rotate: `${e.target.value}deg` }})} 
                style={{ width: '100%', padding: '8px', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px', marginTop: '5px' }}
              />
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '11px' }}>
                <span>💡</span>
                <span>Use the <strong>Timeline</strong> below to add keyframes and control animation easing per segment.</span>
              </div>

              <div style={{ marginTop: '10px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Opacity</label>
                <input 
                  type="range" min="0" max="1" step="0.05"
                  value={parseFloat(selectedUi.style.opacity ?? 1)} 
                  onChange={e => updateUiElement(selectedUi.id, { style: { ...selectedUi.style, opacity: e.target.value }})} 
                  style={{ width: '100%', marginTop: '5px' }}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RightSidebar;
