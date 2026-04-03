import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Environment, PerspectiveCamera, useGLTF, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';
import { evaluateEasing } from './EasingGraph';

const GLTFModel = ({ url }) => {
  const { scene } = useGLTF(url);
  return <primitive object={scene.clone()} />;
};

const ImagePlane = ({ src, width = 300, opacity = 1 }) => {
  const texture = useLoader(THREE.TextureLoader, src);
  const aspect = texture.image ? texture.image.height / texture.image.width : 0.667;
  const planeW = width / 100;
  const planeH = planeW * aspect;
  return (
    <mesh>
      <planeGeometry args={[planeW, planeH]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} side={THREE.DoubleSide} />
    </mesh>
  );
};

const PreviewObj = ({ obj }) => {
  const meshRef = useRef();

  useFrame(() => {
    const st = useStore.getState();
    if (!meshRef.current) return;
    
    // Sync with real-time drag position if currently being dragged
    if (st.draggingId === obj.id) {
      const currentObj = st.objects.find(o => o.id === obj.id);
      if (currentObj) {
        meshRef.current.position.set(...currentObj.position);
        meshRef.current.rotation.set(...currentObj.rotation);
        meshRef.current.scale.set(...currentObj.scale);
      }
      return;
    }

    const objKfs = st.keyframes[obj.id];
    if (!objKfs) return;
    const t = st.currentTime;
      
    const interpolate = (frames) => {
      if (!frames || frames.length === 0) return null;
      const setV = (f) => f.value;
      if (t <= frames[0].time) return setV(frames[0]);
      const last = frames[frames.length - 1];
      if (t >= last.time) return setV(last);
      for (let i = 0; i < frames.length - 1; i++) {
        if (t >= frames[i].time && t <= frames[i+1].time) {
          const f1 = frames[i], f2 = frames[i+1];
          const linearP = (t - f1.time) / (f2.time - f1.time);
          const p = evaluateEasing(linearP, f2.easing || f1.easing || 'ease-out');
          return [
            f1.value[0] + (f2.value[0] - f1.value[0]) * p,
            f1.value[1] + (f2.value[1] - f1.value[1]) * p,
            f1.value[2] + (f2.value[2] - f1.value[2]) * p,
          ];
        }
      }
      return null;
    };

    const pos = interpolate(objKfs.position);
    const rot = interpolate(objKfs.rotation);
    const sca = interpolate(objKfs.scale);

    if (pos) meshRef.current.position.set(...pos);
    if (rot) meshRef.current.rotation.set(...rot);
    if (sca) meshRef.current.scale.set(...sca);
  });

  // Skip camera objects in PIP (we use PIP's own camera)
  if (obj.type === 'camera') return null;

  return (
    <group ref={meshRef} position={obj.position} rotation={obj.rotation} scale={obj.scale}>
      {/* Cube */}
      {obj.geometry === 'box' && obj.type === 'mesh' && (
        <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={obj.color} />
        </mesh>
      )}
      {/* GLTF */}
      {obj.geometry === 'gltf' && (
        <Suspense fallback={null}>
          <GLTFModel url={obj.url} />
        </Suspense>
      )}
      {/* Light */}
      {obj.type === 'light' && (
        <directionalLight color={'#eab308'} intensity={1} />
      )}
      {/* Text */}
      {obj.type === 'text' && (
        <Text
          fontSize={(obj.uiData?.fontSize || 40) / 100}
          color={obj.uiData?.color || '#ffffff'}
          anchorX="center"
          anchorY="middle"
          maxWidth={10}
        >
          {obj.uiData?.content || 'Text'}
          <meshBasicMaterial 
            color={obj.uiData?.color || '#ffffff'} 
            transparent 
            opacity={obj.uiData?.opacity ?? 1} 
            side={THREE.DoubleSide}
          />
        </Text>
      )}
      {/* Image */}
      {obj.type === 'image' && obj.uiData?.content && (
        <Suspense fallback={
          <mesh><planeGeometry args={[3, 2]} /><meshBasicMaterial color="#334155" /></mesh>
        }>
          <ImagePlane 
            src={obj.uiData.content} 
            width={obj.uiData?.width || 300} 
            opacity={obj.uiData?.opacity ?? 1} 
          />
        </Suspense>
      )}
      {/* Layout Box */}
      {obj.type === 'box-ui' && (
        <mesh>
          <planeGeometry args={[(obj.uiData?.width || 200) / 100, (obj.uiData?.height || 200) / 100]} />
          <meshBasicMaterial 
            color={obj.uiData?.backgroundColor || obj.color || '#3b82f6'} 
            transparent 
            opacity={obj.uiData?.opacity ?? 1}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

const AnimatedCamera = ({ cameraObj }) => {
  const camRef = useRef();
  
  useFrame(() => {
    const st = useStore.getState();
    if (!camRef.current) return;
    
    // Sync with real-time drag position if currently being dragged
    if (st.draggingId === cameraObj.id) {
      const currentCam = st.objects.find(o => o.id === cameraObj.id);
      if (currentCam) {
        camRef.current.position.set(...currentCam.position);
        camRef.current.rotation.set(...currentCam.rotation);
      }
      return;
    }

    const objKfs = st.keyframes[cameraObj.id];
    if (!objKfs) return;
    const t = st.currentTime;
      
    const interpolate = (frames) => {
      if (!frames || frames.length === 0) return null;
      const setV = (f) => f.value;
      if (t <= frames[0].time) return setV(frames[0]);
      const last = frames[frames.length - 1];
      if (t >= last.time) return setV(last);
      for (let i = 0; i < frames.length - 1; i++) {
        if (t >= frames[i].time && t <= frames[i+1].time) {
          const f1 = frames[i], f2 = frames[i+1];
          const linearP = (t - f1.time) / (f2.time - f1.time);
          const p = evaluateEasing(linearP, f2.easing || f1.easing || 'ease-out');
          return [
            f1.value[0] + (f2.value[0] - f1.value[0]) * p,
            f1.value[1] + (f2.value[1] - f1.value[1]) * p,
            f1.value[2] + (f2.value[2] - f1.value[2]) * p,
          ];
        }
      }
      return null;
    };

    const pos = interpolate(objKfs.position);
    const rot = interpolate(objKfs.rotation);

    if (pos) camRef.current.position.set(...pos);
    if (rot) camRef.current.rotation.set(...rot);
  });

  return <PerspectiveCamera ref={camRef} makeDefault position={cameraObj.position} rotation={cameraObj.rotation} fov={50} />;
};

const CameraPreview = () => {
  const { objects, viewMode } = useStore();
  const cameras = objects.filter(o => o.type === 'camera');
  
  if (cameras.length === 0 || viewMode !== '3d') return null;
  const activeCam = cameras[0];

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
          <AnimatedCamera cameraObj={activeCam} />
          {objects.map(obj => <PreviewObj key={obj.id} obj={obj} />)}
        </Canvas>
      </div>
    </div>
  );
};

export default CameraPreview;
