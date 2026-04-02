import React from 'react';
import { useStore } from '../store';
import { Box, Sun, Video, Type, Image as ImageIcon, Settings, Square } from 'lucide-react';

const LeftSidebar = () => {
  const { objects, uiElements, selectedId, setSelectedId, addObject, addUiElement } = useStore();

  const handleAddObject = (type, geometry, name, color='#ffffff') => {
    const id = Math.random().toString(36).substr(2, 9);
    addObject({ id, name, type, geometry, color, position: [0, 1, 0], rotation: [0, 0, 0], scale: [1, 1, 1] });
    setSelectedId(id);
  };

  const handleAddUi = (type) => {
    const id = Math.random().toString(36).substr(2, 9);
    
    let defaultStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', rotate: '0deg' };
    let content = '';
    let name = 'UI Element';

    if (type === 'text') {
      name = 'Text Block';
      content = 'Double click to edit...';
      defaultStyle = { ...defaultStyle, fontSize: '40px', color: '#ffffff', fontWeight: 'bold' };
    } else if (type === 'image') {
      name = 'Image Block';
      content = 'https://via.placeholder.com/300x200';
    } else if (type === 'box') {
      name = 'Layout Box';
      defaultStyle = { ...defaultStyle, width: '200px', height: '200px', backgroundColor: '#3b82f6', borderRadius: '10px' };
    }

    addUiElement({
       id, type, name, content,
       style: defaultStyle,
       logic: { cssClass: '', duration: '2s', easing: 'ease-out' }
    });
    setSelectedId(id);
  };

  const handleImportModel = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const id = Math.random().toString(36).substr(2, 9);
      addObject({
        id, name: file.name, type: 'mesh', geometry: 'gltf', url: url,
        position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1],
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
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Div Box" onClick={() => handleAddUi('box')}><Square size={18} /></button>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Text" onClick={() => handleAddUi('text')}><Type size={18} /></button>
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Add Image" onClick={() => handleAddUi('image')}><ImageIcon size={18} /></button>
        <div style={{ width: '20px', height: '1px', background: 'var(--border-color)' }} />
        <button className="btn" style={{ background: 'transparent', padding: '10px' }} title="Import 3D Model" onClick={() => document.getElementById('sidebarFileUpload').click()}><Settings size={18} /></button>
        <input id="sidebarFileUpload" type="file" accept=".gltf,.glb" style={{ display: 'none' }} onChange={handleImportModel} />
      </div>

      {/* Outliner */}
      <div className="glass-panel" style={{ width: '200px', display: 'flex', flexDirection: 'column', border: 'none' }}>
        <div style={{ padding: '15px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>Layers</div>
        <div style={{ padding: '10px', overflowY: 'auto', flex: 1 }}>
          {objects.length === 0 && uiElements.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', marginTop: '20px' }}>No objects yet</div>
          ) : (
            <>
              {objects.map(obj => (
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
                  <span className="text-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{obj.name}</span>
                </div>
              ))}
              
              {uiElements.map(ui => (
                <div 
                  key={ui.id} 
                  onClick={() => setSelectedId(ui.id)}
                  style={{
                    padding: '8px 10px', margin: '2px 0', borderRadius: '4px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: selectedId === ui.id ? 'var(--accent)' : 'transparent',
                    color: selectedId === ui.id ? '#fff' : 'var(--text-muted)'
                  }}
                >
                  {ui.type === 'text' && <Type size={16} />}
                  {ui.type === 'image' && <ImageIcon size={16} />}
                  {ui.type === 'box' && <Square size={16} />}
                  <span className="text-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ui.name || 'UI Element'}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeftSidebar;
