import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, TransformControls, useGLTF, PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';
import CameraPreview from './CameraPreview';
import UIOverlay from './UIOverlay';

const GLTFModel = ({ url }) => {
  const { scene } = useGLTF(url);
  // Need primitive scene. Using clone to allow multiple duplicates later
  return <primitive object={scene.clone()} />;
};

const SceneObject = ({ obj }) => {
  const { selectedId, setSelectedId, updateObject, transformMode, viewMode } = useStore();
  const isSelected = selectedId === obj.id;
  const meshRef = useRef();

  // Listen to drag events from TransformControls to disable OrbitControls and sync state
  const handleMouseUp = () => {
    if (meshRef.current) {
      const p = meshRef.current.position;
      const r = meshRef.current.rotation;
      const s = meshRef.current.scale;
      
      const posArr = [p.x, p.y, p.z];
      const rotArr = [r.x, r.y, r.z];
      const scaleArr = [s.x, s.y, s.z];

      updateObject(obj.id, {
        position: posArr,
        rotation: rotArr,
        scale: scaleArr
      });

      const st = useStore.getState();
      if (st.autoKeyframe) {
        st.addKeyframe(st.currentTime, obj.id, {
          position: posArr,
          rotation: rotArr,
          scale: scaleArr
        });
      }
    }
  };

  const handleDrag = (e) => {
    // Only update global state if actively dragging to prevent feedback loops
    if (e && e.target && e.target.dragging && meshRef.current) {
      const p = meshRef.current.position;
      const r = meshRef.current.rotation;
      const s = meshRef.current.scale;
      updateObject(obj.id, {
        position: [p.x, p.y, p.z],
        rotation: [r.x, r.y, r.z],
        scale: [s.x, s.y, s.z]
      });
    }
  };

  useFrame(() => {
    const st = useStore.getState();
    if (st.isPlaying && meshRef.current) {
      const frames = st.keyframes[obj.id];
      const t = st.currentTime;
      if (!frames || frames.length === 0) return;
      
      const setT = (f) => {
        meshRef.current.position.set(...f.position);
        meshRef.current.rotation.set(...f.rotation);
        meshRef.current.scale.set(...f.scale);
      };

      if (t <= frames[0].time) return setT(frames[0]);
      const last = frames[frames.length - 1];
      if (t >= last.time) return setT(last);
      
      for (let i = 0; i < frames.length - 1; i++) {
        if (t >= frames[i].time && t <= frames[i+1].time) {
          const f1 = frames[i];
          const f2 = frames[i+1];
          const p = (t - f1.time) / (f2.time - f1.time);
          
          meshRef.current.position.lerpVectors(new THREE.Vector3(...f1.position), new THREE.Vector3(...f2.position), p);
          meshRef.current.rotation.x = f1.rotation[0] + (f2.rotation[0] - f1.rotation[0]) * p;
          meshRef.current.rotation.y = f1.rotation[1] + (f2.rotation[1] - f1.rotation[1]) * p;
          meshRef.current.rotation.z = f1.rotation[2] + (f2.rotation[2] - f1.rotation[2]) * p;
          meshRef.current.scale.lerpVectors(new THREE.Vector3(...f1.scale), new THREE.Vector3(...f2.scale), p);
          break;
        }
      }
    }
  });

  return (
    <group>
      <group
        ref={meshRef}
        position={obj.position}
        rotation={obj.rotation}
        scale={obj.scale}
        onClick={(e) => { 
          e.stopPropagation(); 
          setSelectedId(obj.id); 
        }}
        onPointerMissed={(e) => {
          if (e.type === 'click') setSelectedId(null);
        }}
      >
        {obj.geometry === 'box' && (
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={obj.color} />
          </mesh>
        )}
        {obj.geometry === 'gltf' && (
          <Suspense fallback={null}>
            <GLTFModel url={obj.url} />
          </Suspense>
        )}
        {obj.type === 'camera' && (
          <group>
            {viewMode === 'preview' && <PerspectiveCamera makeDefault fov={50} />}
            {viewMode === '3d' && (
              <mesh>
                <boxGeometry args={[0.5, 0.5, 0.8]} />
                <meshBasicMaterial color="#ef4444" transparent opacity={0.3} />
              </mesh>
            )}
          </group>
        )}
        {obj.type === 'light' && (
          <group>
            <directionalLight color={'#eab308'} intensity={1} />
            {viewMode === '3d' && (
              <mesh>
                <sphereGeometry args={[0.3, 16, 16]} />
                <meshBasicMaterial color="#eab308" transparent opacity={0.3} />
              </mesh>
            )}
          </group>
        )}
      </group>
      
      {viewMode === '3d' && isSelected && (
        <TransformControls 
          object={meshRef} 
          mode={transformMode}
          onMouseUp={handleMouseUp}
          onChange={handleDrag}
        />
      )}
    </group>
  );
};

const SceneCanvas = () => {
  const { objects, viewMode } = useStore();
  
  return (
    <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%' }}>
      <UIOverlay />
      <CameraPreview />
      <Canvas>
        <ambientLight intensity={0.5} />
        <Environment preset="city" />
        
        {viewMode === '3d' && <Grid infiniteGrid fadeDistance={20} sectionColor="#334155" cellColor="#1e293b" />}
        
        {objects.map(obj => (
          <SceneObject key={obj.id} obj={obj} />
        ))}
        
        {viewMode === '3d' && <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />}
        {viewMode === 'preview' && !objects.some(o=>o.type==='camera') && <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />}
        
        {viewMode === '3d' && <OrbitControls makeDefault />}
      </Canvas>
    </div>
  );
};

export default SceneCanvas;
