import React from 'react';
import { useStore } from '../store';
import { Box, Sun, Video, Type, Image as ImageIcon, Settings, Square } from 'lucide-react';

const LeftSidebar = () => {
  const { objects, selectedId, setSelectedId, addObject } = useStore();

  const handleAddObject = (type, geometry, name, color='#ffffff', uiData=null) => {
    const id = Math.random().toString(36).substr(2, 9);
    addObject({ 
      id, name, type, geometry, color, 
      position: [0, 1, 0], rotation: [0, 0, 0], scale: [1, 1, 1],
      material: { metalness: 0, roughness: 0.5, transmission: 0, thickness: 0, ior: 1.5 },
      uiData: { effects: { idle: null, hover: null }, action: { type: 'none', value: '' }, opacity: 1, ...(uiData || {}) }
    });
    setSelectedId(id);
  };

  const handleAddText = () => {
    handleAddObject('text', 'html', 'Text Block', '#ffffff', {
      content: 'Double click to edit...',
      fontSize: 40,
      color: '#ffffff',
      fontWeight: 'bold',
      opacity: 1,
      effects: { idle: null, hover: null },
      action: { type: 'none', value: '' }
    });
  };

  const handleAddImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const url = URL.createObjectURL(file);
        handleAddObject('image', 'html', file.name, '#ffffff', {
          content: url,
          width: 300,
          opacity: 1,
          effects: { idle: null, hover: null },
          action: { type: 'none', value: '' }
        });
      }
    };
    input.click();
  };

  const handleAddBox = () => {
    handleAddObject('box-ui', 'html', 'Layout Box', '#3b82f6', {
      width: 200,
      height: 200,
      backgroundColor: '#3b82f6',
      borderRadius: 10,
      opacity: 1,
      effects: { idle: null, hover: null },
      action: { type: 'none', value: '' }
    });
  };

  const handleImportModel = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const id = Math.random().toString(36).substr(2, 9);
      addObject({
        id, name: file.name, type: 'mesh', geometry: 'gltf', url: url,
        position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1],
        material: { metalness: 0, roughness: 0.5, transmission: 0, thickness: 0, ior: 1.5 },
        uiData: { effects: { idle: null, hover: null }, action: { type: 'none', value: '' }, opacity: 1 }
      });
      setSelectedId(id);
      e.target.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', borderRight: '1px solid var(--border-color)', zIndex: 10 }}>
      {/* Tool Sidebar */}
      <div style={{ width: '50px', background: 'var(--bg-dark)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '15px 0', gap: '20px', borderRight: '1px solid var(--border-color)' }}>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Cube" onClick={() => handleAddObject('mesh', 'box', 'Cube', '#3b82f6')}><Box size={18} /></button>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Camera" onClick={() => handleAddObject('camera', 'perspective', 'Camera')}><Video size={18} /></button>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Light" onClick={() => handleAddObject('light', 'directional', 'Light')}><Sun size={18} /></button>
        <div style={{ width: '20px', height: '1px', background: 'var(--border-color)' }} />
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Div Box" onClick={handleAddBox}><Square size={18} /></button>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Text" onClick={handleAddText}><Type size={18} /></button>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Image" onClick={handleAddImage}><ImageIcon size={18} /></button>
        <div style={{ width: '20px', height: '1px', background: 'var(--border-color)' }} />
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Import 3D Model" onClick={() => document.getElementById('sidebarFileUpload').click()}><Settings size={18} /></button>
        <input id="sidebarFileUpload" type="file" accept=".gltf,.glb" style={{ display: 'none' }} onChange={handleImportModel} />
      </div>

      {/* Outliner */}
      <div className="glass-panel" style={{ width: '200px', display: 'flex', flexDirection: 'column', border: 'none' }}>
        <div style={{ padding: '15px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>Layers</div>
        <div style={{ padding: '10px', overflowY: 'auto', flex: 1 }}>
          {objects.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', marginTop: '20px' }}>No objects yet</div>
          ) : (
            objects.map(obj => (
              <div 
                key={obj.id} 
                onClick={() => setSelectedId(obj.id)}
                style={{
                  padding: '8px 10px', margin: '2px 0', borderRadius: '4px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: selectedId === obj.id ? 'var(--accent)' : 'transparent',
                  color: selectedId === obj.id ? '#fff' : 'inherit'
                }}
              >
                {obj.type === 'mesh' && <Box size={16} />}
                {obj.type === 'light' && <Sun size={16} />}
                {obj.type === 'camera' && <Video size={16} />}
                {obj.type === 'text' && <Type size={16} />}
                {obj.type === 'image' && <ImageIcon size={16} />}
                {obj.type === 'box-ui' && <Square size={16} />}
                <span className="text-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{obj.name}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LeftSidebar;
