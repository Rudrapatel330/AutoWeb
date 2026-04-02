import { EASING_PRESETS, getCSS } from './components/EasingGraph';

export const generateCode = (objects, keyframes = {}, uiElements = []) => {
  let objectInitCode = '';
  let globalsCode = '';
  let gltfLoaderNeeded = false;
  let customCameraId = null;

  objects.forEach(obj => {
    globalsCode += 'let obj' + obj.id + ';\n';

    if (obj.geometry === 'box') {
      objectInitCode += '\n  // ' + obj.name + '\n';
      objectInitCode += '  const geo' + obj.id + ' = new THREE.BoxGeometry(1, 1, 1);\n';
      objectInitCode += '  const mat' + obj.id + ' = new THREE.MeshStandardMaterial({ color: \'' + obj.color + '\' });\n';
      objectInitCode += '  obj' + obj.id + ' = new THREE.Mesh(geo' + obj.id + ', mat' + obj.id + ');\n';
      objectInitCode += '  obj' + obj.id + '.position.set(' + obj.position.join(', ') + ');\n';
      objectInitCode += '  obj' + obj.id + '.rotation.set(' + obj.rotation.join(', ') + ');\n';
      objectInitCode += '  obj' + obj.id + '.scale.set(' + obj.scale.join(', ') + ');\n';
      objectInitCode += '  scene.add(obj' + obj.id + ');\n';
    } else if (obj.geometry === 'gltf') {
      gltfLoaderNeeded = true;
      objectInitCode += '\n  // ' + obj.name + '\n';
      objectInitCode += '  loader.load(\'./' + obj.name + '\', (gltf) => {\n';
      objectInitCode += '    obj' + obj.id + ' = gltf.scene;\n';
      objectInitCode += '    obj' + obj.id + '.position.set(' + obj.position.join(', ') + ');\n';
      objectInitCode += '    obj' + obj.id + '.rotation.set(' + obj.rotation.join(', ') + ');\n';
      objectInitCode += '    obj' + obj.id + '.scale.set(' + obj.scale.join(', ') + ');\n';
      objectInitCode += '    scene.add(obj' + obj.id + ');\n';
      objectInitCode += '  });\n';
    } else if (obj.type === 'light') {
      objectInitCode += '\n  // ' + obj.name + '\n';
      objectInitCode += '  obj' + obj.id + ' = new THREE.DirectionalLight(\'#eab308\', 1);\n';
      objectInitCode += '  obj' + obj.id + '.position.set(' + obj.position.join(', ') + ');\n';
      objectInitCode += '  scene.add(obj' + obj.id + ');\n';
    } else if (obj.type === 'camera') {
      if (!customCameraId) customCameraId = obj.id;
      objectInitCode += '\n  // ' + obj.name + '\n';
      objectInitCode += '  obj' + obj.id + ' = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);\n';
      objectInitCode += '  obj' + obj.id + '.position.set(' + obj.position.join(', ') + ');\n';
      objectInitCode += '  obj' + obj.id + '.rotation.set(' + obj.rotation.join(', ') + ');\n';
    }
  });

  // Easing key to CSS mapping
  const easingMap = {
    'linear': 'linear', 'ease-in': 'ease-in', 'ease-out': 'ease-out', 'ease-in-out': 'ease-in-out',
    'spring-default': 'cubic-bezier(0.5,1.5,0.5,1)', 'spring-bouncy': 'cubic-bezier(0.68,-0.55,0.265,1.55)',
    'spring-snappy': 'cubic-bezier(0.175,0.885,0.32,1.275)', 'power-in': 'cubic-bezier(0.55,0.055,0.675,0.19)',
    'power-out': 'cubic-bezier(0.215,0.61,0.355,1)', 'power-in-out': 'cubic-bezier(0.645,0.045,0.355,1)',
  };

  // Generate CSS @keyframes from the timeline keyframes for each UI element
  let uiKeyframeCSS = '';

  const uiHTMLParts = uiElements.map(ui => {
    const styleObj = ui.style || {};
    let styleParts = [];
    for (const [k, v] of Object.entries(styleObj)) {
      if (k === 'scale2d' || k === 'transform') continue;
      const cssProp = k.replace(/([A-Z])/g, "-$1").toLowerCase();
      styleParts.push(cssProp + ': ' + v);
    }

    // Check if this UI element has timeline keyframes
    const frames = keyframes[ui.id];
    if (frames && frames.length > 0) {
      const maxTime = frames[frames.length - 1].time;
      const duration = maxTime > 0 ? maxTime : 2;
      const easingKey = frames[0].easing || 'ease-out';
      const cssEasing = easingMap[easingKey] || easingKey;

      let kfSteps = '';
      frames.forEach(f => {
        const percent = maxTime > 0 ? ((f.time / maxTime) * 100).toFixed(0) : '0';
        const rot = f.rotate || '0deg';
        const sc = f.scale2d || 1;
        const op = f.opacity != null ? f.opacity : 1;
        kfSteps += '      ' + percent + '% { left: ' + f.left + '; top: ' + f.top + '; transform: rotate(' + rot + ') scale(' + sc + '); opacity: ' + op + '; }\n';
      });

      uiKeyframeCSS += '    @keyframes kf_' + ui.id + ' {\n' + kfSteps + '    }\n';
      styleParts.push('animation: kf_' + ui.id + ' ' + duration + 's ' + cssEasing + ' forwards');
    }

    const styleStr = styleParts.join('; ');

    if (ui.type === 'text') {
      return '  <div class="ui-element" id="' + ui.id + '" style="' + styleStr + '">' + ui.content + '</div>';
    } else if (ui.type === 'image') {
      return '  <img class="ui-element" id="' + ui.id + '" src="' + ui.content + '" style="' + styleStr + '" />';
    } else {
      return '  <div class="ui-element" id="' + ui.id + '" style="' + styleStr + '"></div>';
    }
  });

  const uiCode = uiHTMLParts.join('\n');

  // 3D keyframe interpolation code for the animation loop
  const interpolateLines = Object.keys(keyframes)
    .filter(id => objects.find(o => o.id === id)) // Only 3D objects
    .map(id => "interpolate(obj" + id + ", keyframes['" + id + "'], _time);")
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

  const html = '<!DOCTYPE html>\n' +
'<html lang="en">\n' +
'<head>\n' +
'  <meta charset="UTF-8">\n' +
'  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
'  <title>3D Scroll Experience</title>\n' +
'  <style>\n' +
'    body { margin: 0; overflow-x: hidden; background-color: #0f172a; font-family: sans-serif; }\n' +
'    canvas { display: block; width: 100vw; height: 100vh; position: fixed; top: 0; left: 0; z-index: -1; }\n' +
'    #scroll-spacer { height: 500vh; pointer-events: none; }\n' +
'    .ui-element { position: fixed; pointer-events: auto; }\n' +
uiKeyframeCSS +
'  </style>\n' +
'  <script type="importmap">\n' +
'    {\n' +
'      "imports": {\n' +
'        "three": "https://unpkg.com/three@0.160.0/build/three.module.js",\n' +
'        "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"\n' +
'      }\n' +
'    }\n' +
'  </script>\n' +
'</head>\n' +
'<body>\n' +
'  <div id="scroll-spacer"></div>\n' +
uiCode + '\n\n' +
'  <script type="module">\n' +
'    import * as THREE from \'three\';\n' +
'    import { OrbitControls } from \'three/addons/controls/OrbitControls.js\';\n' +
'    import { RoomEnvironment } from \'three/addons/environments/RoomEnvironment.js\';\n' +
'    ' + importGLTF + '\n\n' +
'    const scene = new THREE.Scene();\n' +
'    scene.background = new THREE.Color(\'#0f172a\');\n\n' +
'    // Globals\n' +
'    ' + globalsCode + '\n\n' +
'    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);\n' +
'    scene.add(ambientLight);\n' +
'    const gridHelper = new THREE.GridHelper(20, 20, \'#334155\', \'#1e293b\');\n' +
'    scene.add(gridHelper);\n\n' +
'    const renderer = new THREE.WebGLRenderer({ antialias: true, toneMapping: THREE.ACESFilmicToneMapping });\n' +
'    renderer.setPixelRatio(window.devicePixelRatio);\n' +
'    renderer.setSize(window.innerWidth, window.innerHeight);\n' +
'    document.body.appendChild(renderer.domElement);\n\n' +
'    const pmremGenerator = new THREE.PMREMGenerator(renderer);\n' +
'    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;\n\n' +
'    ' + loaderDecl + '\n\n' +
'    // --- Generated Objects ---\n' +
'    ' + objectInitCode + '\n\n' +
'    // Active Camera\n' +
'    ' + activeCameraCode + '\n\n' +
'    // --- Scroll-Based Animation Logic ---\n' +
'    const keyframes = ' + JSON.stringify(keyframes) + ';\n' +
'    let _time = 0;\n' +
'    const maxTimelineLength = 10;\n\n' +
'    window.addEventListener(\'scroll\', () => {\n' +
'        const docHeight = document.documentElement.scrollHeight - window.innerHeight;\n' +
'        const scrollPercent = docHeight > 0 ? window.scrollY / docHeight : 0;\n' +
'        _time = scrollPercent * maxTimelineLength;\n' +
'    });\n\n' +
'    function interpolate(obj, frames, t) {\n' +
'      if (!obj || !frames || frames.length === 0) return;\n' +
'      const setTransform = (f) => {\n' +
'        obj.position.set(...f.position);\n' +
'        obj.rotation.set(...f.rotation);\n' +
'        obj.scale.set(...f.scale);\n' +
'      };\n' +
'      if (t <= frames[0].time) return setTransform(frames[0]);\n' +
'      const last = frames[frames.length - 1];\n' +
'      if (t >= last.time) return setTransform(last);\n' +
'      for (let i = 0; i < frames.length - 1; i++) {\n' +
'        if (t >= frames[i].time && t <= frames[i+1].time) {\n' +
'          const f1 = frames[i], f2 = frames[i+1];\n' +
'          const p = (t - f1.time) / (f2.time - f1.time);\n' +
'          obj.position.lerpVectors(new THREE.Vector3(...f1.position), new THREE.Vector3(...f2.position), p);\n' +
'          obj.rotation.x = f1.rotation[0] + (f2.rotation[0] - f1.rotation[0]) * p;\n' +
'          obj.rotation.y = f1.rotation[1] + (f2.rotation[1] - f1.rotation[1]) * p;\n' +
'          obj.rotation.z = f1.rotation[2] + (f2.rotation[2] - f1.rotation[2]) * p;\n' +
'          obj.scale.lerpVectors(new THREE.Vector3(...f1.scale), new THREE.Vector3(...f2.scale), p);\n' +
'          break;\n' +
'        }\n' +
'      }\n' +
'    }\n\n' +
'    function animate() {\n' +
'      requestAnimationFrame(animate);\n' +
'      ' + interpolateLines + '\n' +
'      ' + controlsUpdate + '\n' +
'      renderer.render(scene, activeCamera);\n' +
'    }\n' +
'    animate();\n\n' +
'    window.addEventListener(\'resize\', () => {\n' +
'      activeCamera.aspect = window.innerWidth / window.innerHeight;\n' +
'      activeCamera.updateProjectionMatrix();\n' +
'      renderer.setSize(window.innerWidth, window.innerHeight);\n' +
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
