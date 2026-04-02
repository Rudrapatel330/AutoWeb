import React, { useRef, useEffect, useState } from 'react';
import { useStore } from '../store';

const DraggableElement = ({ el, containerRef, isSelected, setSelectedId, updateUiElement }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    e.stopPropagation();
    setSelectedId(el.id);
    if (!isEditing) {
      setIsDragging(true);
      const rect = e.currentTarget.getBoundingClientRect();
      const parentRect = containerRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        parentWidth: parentRect.width,
        parentHeight: parentRect.height,
        parentLeft: parentRect.left,
        parentTop: parentRect.top
      });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && containerRef.current) {
        let newX = e.clientX - dragOffset.parentLeft - dragOffset.x;
        let newY = e.clientY - dragOffset.parentTop - dragOffset.y;
        
        let percentX = (newX / dragOffset.parentWidth) * 100;
        let percentY = (newY / dragOffset.parentHeight) * 100;

        const newStyle = {
          ...el.style,
          left: `${percentX}%`,
          top: `${percentY}%`
        };

        updateUiElement(el.id, { style: newStyle });

        // Auto-keyframe for 2D UI elements
        const st = useStore.getState();
        if (st.autoKeyframe) {
          st.addKeyframe(st.currentTime, el.id, {
            left: `${percentX}%`,
            top: `${percentY}%`,
            rotate: el.style.rotate || '0deg',
            opacity: el.style.opacity ?? '1',
            scale2d: el.style.scale2d || '1',
          });
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, el.id, el.style, updateUiElement]);

  return (
    <div 
      style={{
        position: 'absolute',
        top: el.style.top || '0px',
        left: el.style.left || '0px',
        transform: el.style.transform || 'none',
        fontSize: `${el.style.fontSize}px`,
        color: el.style.color,
        fontWeight: el.style.fontWeight,
        pointerEvents: 'auto',
        outline: isSelected ? '2px dashed var(--primary)' : (isEditing ? 'none' : '2px solid transparent'),
        cursor: isDragging ? 'grabbing' : (isEditing ? 'text' : 'grab'),
        userSelect: isEditing ? 'auto' : 'none',
        padding: '5px',
        zIndex: isSelected ? 50 : 10
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={() => {
        if (el.type === 'text') setIsEditing(true);
      }}
    >
      {el.type === 'text' ? (
        <div 
          contentEditable={isEditing}
          suppressContentEditableWarning
          onBlur={(e) => {
            setIsEditing(false);
            updateUiElement(el.id, { content: e.currentTarget.innerText });
          }}
          style={{ outline: 'none', minWidth: '50px', minHeight: '20px' }}
        >
          {el.content}
        </div>
      ) : el.type === 'image' ? (
        <img 
          src={el.content} 
          alt={el.name} 
          style={{ width: el.style.width || '300px', height: 'auto', pointerEvents: 'none' }} 
        />
      ) : (
        <div style={{ 
          width: el.style.width || '200px', 
          height: el.style.height || '200px', 
          backgroundColor: el.style.backgroundColor || '#3b82f6', 
          borderRadius: el.style.borderRadius || '0px',
          pointerEvents: 'none' 
        }} />
      )}
    </div>
  );
};

const UIOverlay = () => {
  const { uiElements, selectedId, setSelectedId, updateUiElement } = useStore();
  const containerRef = useRef();

  return (
    <div 
      ref={containerRef} 
      style={{ 
        position: 'absolute', 
        top: 0, left: 0, 
        width: '100%', height: '100%', 
        pointerEvents: 'none', 
        zIndex: 50,
        overflow: 'hidden'
      }}
    >
      {uiElements.map((el) => (
        <DraggableElement 
          key={el.id} 
          el={el} 
          containerRef={containerRef} 
          isSelected={selectedId === el.id} 
          setSelectedId={setSelectedId}
          updateUiElement={updateUiElement}
        />
      ))}
    </div>
  );
};

export default UIOverlay;
