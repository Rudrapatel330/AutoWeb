import { EASING_PRESETS, getCSS } from './components/EasingGraph';

export const generateCode = (objects, keyframes = {}, visuals = {}) => {
  let objectInitCode = '';
  let globalsCode = '';
  let gltfLoaderNeeded = false;
  let customCameraId = null;

  objects.forEach(obj => {
    globalsCode += 'let obj' + obj.id + ', pivot' + obj.id + ';\n';
    const d = obj.uiData || {};

    // Every object gets a pivot for keyframes
    objectInitCode += '\n  // --- ' + obj.name + ' ---\n';
    objectInitCode += '  pivot' + obj.id + ' = new THREE.Group();\n';
    objectInitCode += '  pivot' + obj.id + '.position.set(' + obj.position.join(', ') + ');\n';
    objectInitCode += '  pivot' + obj.id + '.rotation.set(' + obj.rotation.join(', ') + ');\n';
    objectInitCode += '  pivot' + obj.id + '.scale.set(' + obj.scale.join(', ') + ');\n';
    objectInitCode += '  scene.add(pivot' + obj.id + ');\n';

    // Set effects and action data on the mesh object
    const effectsData = d.effects || { idle: null, hover: null };
    const actionData = d.action || { type: 'none', value: '' };

    if (obj.geometry === 'box') {
      objectInitCode += '  const geo' + obj.id + ' = new THREE.BoxGeometry(1, 1, 1);\n';
      objectInitCode += '  const mat' + obj.id + ' = new THREE.MeshPhysicalMaterial({ color: \'' + obj.color + '\', metalness: ' + (obj.material?.metalness ?? 0) + ', roughness: ' + (obj.material?.roughness ?? 0.5) + ', transmission: ' + (obj.material?.transmission ?? 0) + ', thickness: ' + (obj.material?.thickness ?? 0) + ', ior: ' + (obj.material?.ior ?? 1.5) + ' });\n';
      objectInitCode += '  obj' + obj.id + ' = new THREE.Mesh(geo' + obj.id + ', mat' + obj.id + ');\n';
      objectInitCode += '  obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '  obj' + obj.id + '._action = ' + JSON.stringify(actionData) + ';\n';
      objectInitCode += '  pivot' + obj.id + '.add(obj' + obj.id + ');\n';
    } else if (obj.geometry === 'gltf') {
      gltfLoaderNeeded = true;
      objectInitCode += '  loader.load(\'./' + obj.name + '\', (gltf) => {\n';
      objectInitCode += '    obj' + obj.id + ' = gltf.scene;\n';
      if (obj.material) {
        objectInitCode += '    obj' + obj.id + '.traverse(c => { if(c.isMesh) { c.material.metalness = ' + (obj.material.metalness ?? 0) + '; c.material.roughness = ' + (obj.material.roughness ?? 0.5) + '; } });\n';
      }
      objectInitCode += '    obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '    obj' + obj.id + '._action = ' + JSON.stringify(actionData) + ';\n';
      objectInitCode += '    pivot' + obj.id + '.add(obj' + obj.id + ');\n';
      objectInitCode += '  });\n';
    } else if (obj.type === 'light') {
      objectInitCode += '  obj' + obj.id + ' = new THREE.DirectionalLight(\'#eab308\', 1);\n';
      objectInitCode += '  obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '  pivot' + obj.id + '.add(obj' + obj.id + ');\n';
    } else if (obj.type === 'camera') {
      if (!customCameraId) customCameraId = obj.id;
      objectInitCode += '  obj' + obj.id + ' = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);\n';
      objectInitCode += '  obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '  pivot' + obj.id + '.add(obj' + obj.id + ');\n';
    } else if (obj.type === 'image') {
      const w = (d.width || 300) / 100;
      const imgSrc = d.content || obj.name || '';
      const finalSrc = imgSrc.startsWith('http') ? imgSrc : './' + imgSrc;
      objectInitCode += '  const tex' + obj.id + ' = new THREE.TextureLoader().load(\'' + finalSrc + '\', (t) => {\n';
      objectInitCode += '    const aspect = t.image.height / t.image.width;\n';
      objectInitCode += '    obj' + obj.id + '.geometry = new THREE.PlaneGeometry(' + w + ', ' + w + ' * aspect);\n';
      objectInitCode += '  });\n';
      objectInitCode += '  const mat' + obj.id + ' = new THREE.MeshPhysicalMaterial({ map: tex' + obj.id + ', transparent: true, opacity: ' + (d.opacity ?? 1) + ', side: THREE.DoubleSide });\n';
      objectInitCode += '  obj' + obj.id + ' = new THREE.Mesh(new THREE.PlaneGeometry(' + w + ', (w * 0.667)), mat' + obj.id + ');\n';
      objectInitCode += '  obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '  obj' + obj.id + '._action = ' + JSON.stringify(actionData) + ';\n';
      objectInitCode += '  pivot' + obj.id + '.add(obj' + obj.id + ');\n';
    } else if (obj.type === 'box-ui') {
      const w = (d.width || 200) / 100;
      const h = (d.height || 200) / 100;
      const color = d.backgroundColor || obj.color || '#3b82f6';
      objectInitCode += '  const geo' + obj.id + ' = new THREE.PlaneGeometry(' + w + ', ' + h + ');\n';
      objectInitCode += '  const mat' + obj.id + ' = new THREE.MeshPhysicalMaterial({ color: \'' + color + '\', transparent: true, opacity: ' + (d.opacity ?? 1) + ', side: THREE.DoubleSide, metalness: ' + (obj.material?.metalness ?? 0) + ', roughness: ' + (obj.material?.roughness ?? 0.5) + ', transmission: ' + (obj.material?.transmission ?? 0) + ', thickness: ' + (obj.material?.thickness ?? 0) + ' });\n';
      objectInitCode += '  obj' + obj.id + ' = new THREE.Mesh(geo' + obj.id + ', mat' + obj.id + ');\n';
      objectInitCode += '  obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '  obj' + obj.id + '._action = ' + JSON.stringify(actionData) + ';\n';
      objectInitCode += '  pivot' + obj.id + '.add(obj' + obj.id + ');\n';
    } else if (obj.type === 'text') {
      const content = (d.content || 'Text').replace(/'/g, "\\'");
      objectInitCode += '  obj' + obj.id + ' = new Text();\n';
      objectInitCode += '  obj' + obj.id + '.text = \'' + content + '\';\n';
      objectInitCode += '  obj' + obj.id + '.fontSize = ' + ((d.fontSize || 40) / 100) + ';\n';
      objectInitCode += '  obj' + obj.id + '.color = \'' + (d.color || '#ffffff') + '\';\n';
      objectInitCode += '  obj' + obj.id + '.anchorX = "center";\n';
      objectInitCode += '  obj' + obj.id + '.anchorY = "middle";\n';
      objectInitCode += '  obj' + obj.id + '._effects = ' + JSON.stringify(effectsData) + ';\n';
      objectInitCode += '  obj' + obj.id + '._action = ' + JSON.stringify(actionData) + ';\n';
      objectInitCode += '  pivot' + obj.id + '.add(obj' + obj.id + ');\n';
      objectInitCode += '  obj' + obj.id + '.sync();\n';
    }
  });

  // (Filtered Keyframes setup remains same)
  const filteredKeyframes = {};
  Object.keys(keyframes).forEach(id => {
    if (objects.find(o => o.id === id)) {
      filteredKeyframes[id] = keyframes[id];
    }
  });

  const allObjIds = objects.map(o => o.id);
  const effectsArrayCode = 'const sceneInteractiveObjects = [' + allObjIds.map(id => 'obj' + id).filter(Boolean).join(', ') + '].filter(Boolean);';

  const interpolateLines = Object.keys(filteredKeyframes)
    .map(id => "interpolate(pivot" + id + ", keyframes['" + id + "'], _time);")
    .join('\n      ');

  const importGLTF = gltfLoaderNeeded ? "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';" : "";
  const loaderDecl = gltfLoaderNeeded ? "const loader = new GLTFLoader();" : "";

  const activeCameraCode = customCameraId ? 'const activeCamera = obj' + customCameraId + ';' : [
    'const activeCamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);',
    '    activeCamera.position.set(5, 5, 5);',
    '    const controls = new OrbitControls(activeCamera, renderer.domElement);',
    '    controls.enableDamping = true;'
  ].join('\n');

  const controlsUpdate = !customCameraId ? 'controls.update();' : '';
  const textImport = objects.some(o => o.type === 'text') ? ',\n        "troika-three-text": "https://esm.sh/troika-three-text@0.49.0"' : '';
  const textModImport = objects.some(o => o.type === 'text') ? 'import { Text } from \'troika-three-text\';\n' : '';

  const particleInit = visuals.particles ? `
    const particleCount = ${visuals.particleDensity || 5000};
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for(let i=0; i<particleCount*3; i++) pPos[i] = (Math.random() - 0.5) * 100;
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.5 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
  ` : '';

  const particleAnim = visuals.particles ? `particles.rotation.y += delta * ${visuals.particleSpeed * 0.1};` : '';

  const html = '<!DOCTYPE html>\n' +
'<html lang="en">\n' +
'<head>\n' +
'  <meta charset="UTF-8">\n' +
'  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
'  <title>3D Experience</title>\n' +
'  <style>\n' +
'    body { margin: 0; overflow-x: hidden; background-color: ' + (visuals.backgroundColor || '#ffffff') + '; font-family: sans-serif; }\n' +
'    canvas { display: block; width: 100vw; height: 100vh; position: fixed; top: 0; left: 0; z-index: -1; }\n' +
'    #scroll-spacer { height: 500vh; pointer-events: none; }\n' +
'    .interactive-cursor { cursor: pointer; }\n' +
'  </style>\n' +
'  <script type="importmap">\n' +
'    {\n' +
'      "imports": {\n' +
'        "three": "https://unpkg.com/three@0.160.0/build/three.module.js",\n' +
'        "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"' + textImport + '\n' +
'      }\n' +
'    }\n' +
'  </script>\n' +
'</head>\n' +
'<body>\n' +
'  <div id="scroll-spacer"></div>\n' +
'  <script type="module">\n' +
'    import * as THREE from \'three\';\n' +
'    import { OrbitControls } from \'three/addons/controls/OrbitControls.js\';\n' +
'    import { RoomEnvironment } from \'three/addons/environments/RoomEnvironment.js\';\n' +
'    import { EffectComposer } from \'three/addons/postprocessing/EffectComposer.js\';\n' +
'    import { RenderPass } from \'three/addons/postprocessing/RenderPass.js\';\n' +
'    import { UnrealBloomPass } from \'three/addons/postprocessing/UnrealBloomPass.js\';\n' +
'    import { OutputPass } from \'three/addons/postprocessing/OutputPass.js\';\n' +
'    ' + textModImport + '\n' +
'    ' + importGLTF + '\n\n' +
'    const scene = new THREE.Scene();\n' +
'\n' +
'    // Globals\n' +
'    ' + globalsCode + '\n\n' +
'    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);\n' +
'    scene.add(ambientLight);\n' +
'\n' +
'    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping });\n' +
'    renderer.setPixelRatio(window.devicePixelRatio);\n' +
'    renderer.setSize(window.innerWidth, window.innerHeight);\n' +
'    document.body.appendChild(renderer.domElement);\n\n' +
'    const pmremGenerator = new THREE.PMREMGenerator(renderer);\n' +
'    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;\n\n' +
'    ' + loaderDecl + '\n\n' +
'    // --- Generated Objects ---\n' +
'    ' + objectInitCode + '\n\n' +
'    // Particles\n' +
'    ' + particleInit + '\n\n' +
'    // Active Camera\n' +
'    ' + activeCameraCode + '\n\n' +
'    // Post Processing\n' +
'    const composer = new EffectComposer(renderer);\n' +
'    composer.addPass(new RenderPass(scene, activeCamera));\n' +
'    \n' +
'    if (' + visuals.bloom + ') {\n' +
'      const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), ' + (visuals.intensity * 0.5 || 0.5) + ', ' + (visuals.radius || 0.4) + ', ' + (visuals.threshold || 0.9) + ');\n' +
'      composer.addPass(bloomPass);\n' +
'    }\n' +
'    composer.addPass(new OutputPass());\n\n' +
'    // --- Scroll-Based Animation Logic ---\n' +
'    const keyframes = ' + JSON.stringify(filteredKeyframes) + ';\n' +
'    let _time = 0;\n' +
'    const maxTimelineLength = 10;\n\n' +
'    window.addEventListener(\'scroll\', () => {\n' +
'        const docHeight = document.documentElement.scrollHeight - window.innerHeight;\n' +
'        const scrollPercent = docHeight > 0 ? window.scrollY / docHeight : 0;\n' +
'        _time = scrollPercent * maxTimelineLength;\n' +
'    });\n\n' +
'    function interpolate(obj, channelData, t) {\n' +
'      if (!obj || !channelData) return;\n' +
'      const processChannel = (frames, setter) => {\n' +
'        if (!frames || frames.length === 0) return;\n' +
'        if (t <= frames[0].time) { setter(frames[0].value); return; }\n' +
'        const last = frames[frames.length - 1];\n' +
'        if (t >= last.time) { setter(last.value); return; }\n' +
'        for (let i = 0; i < frames.length - 1; i++) {\n' +
'          if (t >= frames[i].time && t <= frames[i+1].time) {\n' +
'            const f1 = frames[i], f2 = frames[i+1];\n' +
'            const p = (t - f1.time) / (f2.time - f1.time);\n' +
'            const val = [\n' +
'              f1.value[0] + (f2.value[0] - f1.value[0]) * p,\n' +
'              f1.value[1] + (f2.value[1] - f1.value[1]) * p,\n' +
'              f1.value[2] + (f2.value[2] - f1.value[2]) * p\n' +
'            ];\n' +
'            setter(val);\n' +
'            break;\n' +
'          }\n' +
'        }\n' +
'      };\n' +
'      processChannel(channelData.position, (v) => obj.position.set(...v));\n' +
'      processChannel(channelData.rotation, (v) => obj.rotation.set(...v));\n' +
'      processChannel(channelData.scale, (v) => obj.scale.set(...v));\n' +
'    }\n\n' +
'    const raycaster = new THREE.Raycaster();\n' +
'    const pointer = new THREE.Vector2(-1, -1);\n' +
'    let hoveredObj = null;\n' +
'    window.addEventListener(\'pointermove\', (e) => {\n' +
'      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;\n' +
'      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;\n' +
'    });\n\n' +
'    window.addEventListener(\'click\', () => {\n' +
'      if (hoveredObj && hoveredObj._action) {\n' +
'        const action = hoveredObj._action;\n' +
'        if (action.type === "url" && action.value) window.open(action.value, "_blank");\n' +
'        if (action.type === "scroll" && action.value) {\n' +
'          const target = document.querySelector(action.value);\n' +
'          if (target) target.scrollIntoView({ behavior: "smooth" });\n' +
'        }\n' +
'      }\n' +
'    });\n\n' +
'    ' + effectsArrayCode + '\n' +
'    const clock = new THREE.Clock();\n\n' +
'    function animate() {\n' +
'      requestAnimationFrame(animate);\n' +
'      const delta = clock.getDelta();\n' +
'      const tTime = clock.getElapsedTime();\n' +
'      raycaster.setFromCamera(pointer, activeCamera);\n' +
'      const intersects = raycaster.intersectObjects(sceneInteractiveObjects, true);\n' +
'      let topIntersect = intersects.length > 0 ? intersects[0].object : null;\n' +
'      while(topIntersect && topIntersect.parent && topIntersect.parent.type !== "Scene" && !topIntersect._effects) topIntersect = topIntersect.parent;\n' +
'      hoveredObj = topIntersect;\n\n' +
'      if (hoveredObj) document.body.classList.add(\'interactive-cursor\');\n' +
'      else document.body.classList.remove(\'interactive-cursor\');\n\n' +
'      ' + interpolateLines + '\n' +
'      ' + controlsUpdate + '\n\n' +
'      // Process Particles\n' +
'      ' + particleAnim + '\n\n' +
'      // Process Effects\n' +
'      sceneInteractiveObjects.forEach(obj => {\n' +
'        if(!obj._effects) return;\n' +
'        const eff = obj._effects;\n' +
'        const isHovered = (hoveredObj === obj || (hoveredObj && hoveredObj.parent === obj));\n' +
'        \n' +
'        if (obj._effScale === undefined) obj._effScale = 1.0;\n' +
'        let targetScaleMulti = 1.0;\n' +
'        if (eff.hover === "scale" && isHovered) targetScaleMulti *= 1.2;\n' +
'        if (eff.idle === "pulse") targetScaleMulti *= (1.0 + Math.sin(tTime * 4) * 0.1);\n' +
'        obj._effScale += (targetScaleMulti - obj._effScale) * 0.1;\n' +
'        \n' +
'        if (eff.idle === "spin") obj.rotation.y += delta * 2;\n' +
'        if (eff.idle === "float") obj.position.y = Math.sin(tTime * 3) * 0.2;\n' +
'        obj.scale.setScalar(obj._effScale);\n' +
'        \n' +
'        if (eff.hover === "glow" && obj.material) {\n' +
'          if (obj.material.emissive) {\n' +
'            obj.material.emissive.setHex(isHovered ? 0x3b82f6 : 0x000000);\n' +
'            obj.material.emissiveIntensity = isHovered ? 2.0 : 0.0;\n' +
'          }\n' +
'        }\n' +
'      });\n\n' +
'      composer.render();\n' +
'    }\n' +
'    animate();\n\n' +
'    window.addEventListener(\'resize\', () => {\n' +
'      activeCamera.aspect = window.innerWidth / window.innerHeight;\n' +
'      activeCamera.updateProjectionMatrix();\n' +
'      renderer.setSize(window.innerWidth, window.innerHeight);\n' +
'      composer.setSize(window.innerWidth, window.innerHeight);\n' +
'    });\n' +
'  </script>\n' +
'</body>\n' +
'</html>';

  return html;
};

export const downloadCode = (code) => {
  const blob = new Blob([code], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = '3d-website.html';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 200);
};
