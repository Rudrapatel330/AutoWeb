import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';

const GLTFModel = ({ url }) => {
  const { scene } = useGLTF(url);
  return <primitive object={scene.clone()} />;
};

const PreviewObj = ({ obj }) => {
  const meshRef = useRef();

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
    <group ref={meshRef} position={obj.position} rotation={obj.rotation} scale={obj.scale}>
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
    </group>
  );
};

const CameraPreview = () => {
  const { objects, viewMode } = useStore();
  const cameras = objects.filter(o => o.type === 'camera');
  
  // Only show the preview window if we are in 3D Editor mode and there is a camera!
  if (cameras.length === 0 || viewMode !== '3d') return null;
  const activeCam = cameras[0]; // For MVP, we just take the first camera

  return (
    <div className="glass-panel" style={{
      position: 'absolute', bottom: '20px', left: '20px', 
      width: '250px', height: '180px', zIndex: 100,
      display: 'flex', flexDirection: 'column', 
      overflow: 'hidden', borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ 
        padding: '8px 12px', fontSize: '11px', fontWeight: 'bold', 
        background: 'rgba(0,0,0,0.6)', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', justifyContent: 'space-between'
      }}>
        <span>Camera PIP</span>
        <span style={{ color: 'var(--text-muted)' }}>{activeCam.name}</span>
      </div>
      <div style={{ flex: 1, backgroundColor: '#0f172a', position: 'relative' }}>
        <Canvas>
          <ambientLight intensity={0.5} />
          <Environment preset="city" />
          <PerspectiveCamera makeDefault position={activeCam.position} rotation={activeCam.rotation} fov={50} />
          {objects.map(obj => <PreviewObj key={obj.id} obj={obj} />)}
        </Canvas>
      </div>
    </div>
  );
};

export default CameraPreview;
