import React, { useRef, Suspense, useState, useEffect } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Grid, TransformControls, useGLTF, PerspectiveCamera, Environment, Text, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';
import CameraPreview from './CameraPreview';
import { evaluateEasing } from './EasingGraph';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';

const GLTFModel = ({ url, materialProps }) => {
  const { scene } = useGLTF(url);
  useEffect(() => {
    if (materialProps) {
      scene.traverse((child) => {
        if (child.isMesh) {
          child.material.metalness = materialProps.metalness ?? 0;
          child.material.roughness = materialProps.roughness ?? 0.5;
        }
      });
    }
  }, [scene, materialProps]);
  return <primitive object={scene.clone()} />;
};

// Image as a textured plane mesh
const ImagePlane = ({ src, width = 300, opacity = 1 }) => {
  const texture = useLoader(THREE.TextureLoader, src);
  const aspect = texture.image ? texture.image.height / texture.image.width : 0.667;
  const planeW = width / 100;
  const planeH = planeW * aspect;
  
  return (
    <mesh>
      <planeGeometry args={[planeW, planeH]} />
      <meshPhysicalMaterial map={texture} transparent opacity={opacity} side={THREE.DoubleSide} />
    </mesh>
  );
};

const SceneObject = ({ obj }) => {
  const { selectedId, setSelectedId, updateObject, transformMode, viewMode } = useStore();
  const isSelected = selectedId === obj.id;
  const meshRef = useRef();
  const effectRef = useRef();
  const materialRef = useRef();
  const isDraggingRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  const handleAction = () => {
    if (viewMode !== 'preview') return;
    const action = obj.uiData?.action;
    if (!action || action.type === 'none') return;
    
    if (action.type === 'url' && action.value) {
      window.open(action.value.startsWith('http') ? action.value : `https://${action.value}`, '_blank');
    } else if (action.type === 'scroll' && action.value) {
      const target = document.querySelector(action.value);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMouseUp = () => {
    if (meshRef.current) {
      const p = meshRef.current.position;
      const r = meshRef.current.rotation;
      const s = meshRef.current.scale;
      updateObject(obj.id, {
        position: [p.x, p.y, p.z],
        rotation: [r.x, r.y, r.z],
        scale: [s.x, s.y, s.z]
      });
      // Small delay to ensure store update propagates before interpolation resumes
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 50);
    } else {
      isDraggingRef.current = false;
    }
  };

  const handleDrag = (e) => {
    if (e && e.target && e.target.dragging && meshRef.current) {
      isDraggingRef.current = true;
      const p = meshRef.current.position;
      const r = meshRef.current.rotation;
      const s = meshRef.current.scale;
      
      // Only update state during drag if autoKeyframe is NOT on or if we want real-time
      // Actually, updating state during drag is what triggers autoKeyframe
      updateObject(obj.id, {
        position: [p.x, p.y, p.z],
        rotation: [r.x, r.y, r.z],
        scale: [s.x, s.y, s.z]
      });
    }
  };

  useFrame(() => {
    const st = useStore.getState();
    if (!meshRef.current) return;
    if (isDraggingRef.current) return;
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

  useFrame((state, delta) => {
    if (!effectRef.current) return;
    const effects = obj.uiData?.effects || {};
    
    // Idle Effects
    if (effects.idle === 'float') effectRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.2;
    else if (effects.idle === 'pulse') {
      const s = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
      effectRef.current.scale.set(s, s, s);
    } else if (effects.idle === 'spin') effectRef.current.rotation.y += delta;
    else {
      effectRef.current.position.y = THREE.MathUtils.lerp(effectRef.current.position.y, 0, 0.1);
      effectRef.current.rotation.y = THREE.MathUtils.lerp(effectRef.current.rotation.y, 0, 0.1);
    }

    // Hover Effects
    const targetScale = hovered && effects.hover === 'scale' ? 1.1 : 1.0;
    if (effects.idle !== 'pulse') effectRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    // Glow Effect Logic
    if (materialRef.current && materialRef.current.emissive) {
      const isGlowing = hovered && effects.hover === 'glow';
      materialRef.current.emissive.lerp(new THREE.Color(isGlowing ? '#3b82f6' : '#000000'), 0.1);
      materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(materialRef.current.emissiveIntensity, isGlowing ? 2 : 0, 0.1);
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
          if (viewMode === 'preview') handleAction();
          else setSelectedId(obj.id); 
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={(e) => { e.stopPropagation(); setHovered(false); }}
        onPointerMissed={(e) => { if (e.type === 'click') setSelectedId(null); }}
      >
        <group ref={effectRef}>
          {obj.geometry === 'box' && obj.type === 'mesh' && (
            <mesh>
              <boxGeometry args={[1, 1, 1]} />
              <meshPhysicalMaterial 
                ref={materialRef} 
                color={obj.color} 
                metalness={obj.material?.metalness ?? 0}
                roughness={obj.material?.roughness ?? 0.5}
                transmission={obj.material?.transmission ?? 0}
                thickness={obj.material?.thickness ?? 0}
                ior={obj.material?.ior ?? 1.5}
              />
            </mesh>
          )}
          {obj.geometry === 'gltf' && (
            <Suspense fallback={null}>
              <GLTFModel url={obj.url} materialProps={obj.material} />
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
          {obj.type === 'text' && (
            <Text
              fontSize={(obj.uiData?.fontSize || 40) / 100}
              color={obj.uiData?.color || '#ffffff'}
              anchorX="center"
              anchorY="middle"
              maxWidth={10}
            >
              {obj.uiData?.content || 'Text'}
              <meshPhysicalMaterial 
                ref={materialRef}
                color={obj.uiData?.color || '#ffffff'} 
                transparent 
                opacity={obj.uiData?.opacity ?? 1} 
                side={THREE.DoubleSide}
                metalness={obj.material?.metalness ?? 0}
                roughness={obj.material?.roughness ?? 0.5}
                transmission={obj.material?.transmission ?? 0}
                thickness={obj.material?.thickness ?? 0}
              />
            </Text>
          )}
          {obj.type === 'image' && obj.uiData?.content && (
            <Suspense fallback={<mesh><planeGeometry args={[3, 2]} /><meshBasicMaterial color="#334155" /></mesh>}>
              <ImagePlane src={obj.uiData.content} width={obj.uiData?.width || 300} opacity={obj.uiData?.opacity ?? 1} />
            </Suspense>
          )}
          {obj.type === 'box-ui' && (
            <mesh>
              <planeGeometry args={[(obj.uiData?.width || 200) / 100, (obj.uiData?.height || 200) / 100]} />
              <meshPhysicalMaterial 
                ref={materialRef}
                color={obj.uiData?.backgroundColor || obj.color || '#3b82f6'} 
                transparent 
                opacity={obj.uiData?.opacity ?? 1}
                side={THREE.DoubleSide}
                metalness={obj.material?.metalness ?? 0}
                roughness={obj.material?.roughness ?? 0.5}
                transmission={obj.material?.transmission ?? 0}
                thickness={obj.material?.thickness ?? 0}
              />
            </mesh>
          )}
        </group>
      </group>
      {viewMode === '3d' && isSelected && meshRef.current && (
        <TransformControls 
          object={meshRef.current} 
          mode={transformMode} 
          onMouseDown={() => {
            isDraggingRef.current = true;
            useStore.getState().pushToHistory();
            useStore.getState().setDraggingId(obj.id);
          }}
          onMouseUp={() => {
            const p = meshRef.current.position;
            const r = meshRef.current.rotation;
            const s = meshRef.current.scale;
            updateObject(obj.id, {
              position: [p.x, p.y, p.z],
              rotation: [r.x, r.y, r.z],
              scale: [s.x, s.y, s.z]
            });
            // Small delay to ensure store update propagates before interpolation resumes
            setTimeout(() => {
              isDraggingRef.current = false;
              useStore.getState().setDraggingId(null);
            }, 50);
          }}
          onChange={handleDrag}
        />
      )}
    </group>
  );
};

const SceneCanvas = () => {
  const { objects, viewMode, visuals } = useStore();
  
  return (
    <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%' }}>
      <CameraPreview />
      <Canvas gl={{ antialias: true, stencil: false, depth: true }} dpr={[1, 2]}>
        <color attach="background" args={[viewMode === 'preview' ? (visuals.backgroundColor || '#ffffff') : '#0f172a']} />
        <ambientLight intensity={0.5} />
        <Environment preset="city" />
        {visuals.particles && (
          <Stars 
            radius={100} 
            depth={50} 
            count={visuals.particleDensity} 
            factor={4} 
            saturation={0} 
            fade 
            speed={visuals.particleSpeed} 
          />
        )}
        {viewMode === '3d' && <Grid infiniteGrid fadeDistance={20} sectionColor="#334155" cellColor="#1e293b" />}
        {objects.map(obj => <SceneObject key={obj.id} obj={obj} />)}
        {viewMode === '3d' && <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />}
        {viewMode === 'preview' && !objects.some(o=>o.type==='camera') && <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />}
        {viewMode === '3d' && <OrbitControls makeDefault />}

        <EffectComposer>
          {visuals.bloom && (
            <Bloom 
              intensity={visuals.intensity * 0.5} 
              luminanceThreshold={visuals.threshold} 
              radius={visuals.radius} 
              mipmapBlur 
            />
          )}
          {visuals.chromaticAberration && <ChromaticAberration offset={[0.002, 0.002]} />}
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default SceneCanvas;
