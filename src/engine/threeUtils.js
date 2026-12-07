import * as THREE from 'three';

/**
 * Shared Three.js WebGL viewport builder with warm light-mode lighting,
 * adaptive pixel ratio, soft shadows, and clean resource disposal.
 */
export function createThreeViewport(
  container,
  {
    graphicsQuality = 'high',
    fov = 46,
    fogNear = 42,
    fogFar = 135,
    cameraPos = [0, 18, 26],
    shadowExtent = 34,
  } = {}
) {
  const width = Math.max(320, container.clientWidth || 900);
  const height = Math.max(240, container.clientHeight || 560);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf5f4ef);
  scene.fog = new THREE.Fog(0xf5f4ef, fogNear, fogFar);

  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 240);
  camera.position.set(...cameraPos);

  const isHigh = graphicsQuality === 'high';
  const renderer = new THREE.WebGLRenderer({
    antialias: isHigh,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isHigh ? 2 : 1.2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  // Warm daylight lighting rig (single shadow-casting sun + hemisphere ambient)
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8dfd4, 0.92);
  hemi.position.set(0, 40, 0);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight(0xf5f4ef, 0.32);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xfff9ee, 1.32);
  sun.position.set(28, 42, 24);
  sun.castShadow = true;
  const mapSize = isHigh ? 2048 : 1024;
  sun.shadow.mapSize.set(mapSize, mapSize);
  sun.shadow.camera.near = 4;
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
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return { scene, camera, renderer, sun, hemi, handleResize, dispose };
}
