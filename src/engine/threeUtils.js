import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Shared Three.js WebGL viewport with daylight sky dome, PMREM PBR environment,
 * crisp sunlight shadows, ACES filmic tone mapping, and clean resource disposal.
 */
export function createThreeViewport(
  container,
  {
    graphicsQuality = 'high',
    fov = 58,
    cameraPos = [0, 8, 14],
    shadowExtent = 42,
    skyDome = true,
  } = {}
) {
  const width = Math.max(320, container.clientWidth || 960);
  const height = Math.max(240, container.clientHeight || 600);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeaf4);
  scene.fog = new THREE.FogExp2(0xebf1ef, 0.0048);

  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.15, 280);
  camera.position.set(...cameraPos);

  const isHigh = graphicsQuality === 'high';
  const renderer = new THREE.WebGLRenderer({
    antialias: isHigh,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isHigh ? 2 : 1.25));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  // Environment reflections via PMREM RoomEnvironment (zero remote HDRI downloads)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.42;

  // Natural Blue-to-Warm-Daylight Sky Dome
  if (skyDome) {
    const skyGeo = new THREE.SphereGeometry(165, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x78b4e3) },
        midColor: { value: new THREE.Color(0xc5e1f4) },
        bottomColor: { value: new THREE.Color(0xf5f4ef) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(bottomColor, midColor, smoothstep(-0.02, 0.25, h));
          col = mix(col, topColor, smoothstep(0.25, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));
  }

  // Balanced Daylight Lighting (Cool Sky + Warm Grass Bounce + Golden Sunlight)
  const hemi = new THREE.HemisphereLight(0xd9eeff, 0x8ea682, 0.72);
  hemi.position.set(0, 50, 0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e0, 1.95);
  sun.position.set(34, 48, 28);
  sun.castShadow = true;
  const mapSize = isHigh ? 2048 : 1024;
  sun.shadow.mapSize.set(mapSize, mapSize);
  sun.shadow.camera.near = 6;
  sun.shadow.camera.far = 135;
  sun.shadow.camera.left = -shadowExtent;
  sun.shadow.camera.right = shadowExtent;
  sun.shadow.camera.top = shadowExtent;
  sun.shadow.camera.bottom = -shadowExtent;
  sun.shadow.bias = -0.00045;
  scene.add(sun);

  const handleResize = () => {
    if (!container) return;
    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  const dispose = () => {
    window.removeEventListener('resize', handleResize);
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return { scene, camera, renderer, sun, hemi, handleResize, dispose };
}

/**
 * Fixed 2.5D Orthographic WebGL viewport for intuitive isometric puzzles and side-view games.
 * Reuses the exact same PBR daylight lighting rig and clean disposal contract.
 */
export function createOrthoViewport(
  container,
  {
    graphicsQuality = 'high',
    frustumSize = 14,
    cameraPos = [14, 14, 14],
    lookAt = [0, 0.5, 0],
    shadowExtent = 24,
  } = {}
) {
  const width = Math.max(320, container.clientWidth || 960);
  const height = Math.max(240, container.clientHeight || 600);
  const aspect = width / height;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf5f4ef);

  const camera = new THREE.OrthographicCamera(
    (-frustumSize * aspect) / 2,
    (frustumSize * aspect) / 2,
    frustumSize / 2,
    -frustumSize / 2,
    0.1,
    180
  );
  camera.position.set(...cameraPos);
  camera.lookAt(...lookAt);

  const isHigh = graphicsQuality === 'high';
  const renderer = new THREE.WebGLRenderer({
    antialias: isHigh,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isHigh ? 2 : 1.25));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.42;

  const hemi = new THREE.HemisphereLight(0xd9eeff, 0x8ea682, 0.78);
  hemi.position.set(0, 40, 0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e0, 1.85);
  sun.position.set(24, 36, 20);
  sun.castShadow = true;
  const mapSize = isHigh ? 2048 : 1024;
  sun.shadow.mapSize.set(mapSize, mapSize);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 110;
  sun.shadow.camera.left = -shadowExtent;
  sun.shadow.camera.right = shadowExtent;
  sun.shadow.camera.top = shadowExtent;
  sun.shadow.camera.bottom = -shadowExtent;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const handleResize = () => {
    if (!container) return;
    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    const a = w / h;
    camera.left = (-frustumSize * a) / 2;
    camera.right = (frustumSize * a) / 2;
    camera.top = frustumSize / 2;
    camera.bottom = -frustumSize / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  const dispose = () => {
    window.removeEventListener('resize', handleResize);
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return { scene, camera, renderer, sun, hemi, handleResize, dispose };
}
