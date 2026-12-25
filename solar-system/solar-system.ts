import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const earthTexture = new URL("./images/earthmap.jpg", import.meta.url).href;
const jupitarTexture = new URL("./images/jupitermap.jpg", import.meta.url).href;
const marsTexture = new URL("./images/marsmap.jpg", import.meta.url).href;
const mercuryTexture = new URL("./images/mercurymap.jpg", import.meta.url).href;
const moonTexture = new URL("./images/moonmap.jpg", import.meta.url).href;
const neptuneTexture = new URL("./images/neptunemap.jpg", import.meta.url).href;
const plutoTexture = new URL("./images/plutomap.jpg", import.meta.url).href;
const saturnTexture = new URL("./images/saturnmap.jpg", import.meta.url).href;
const saturnRingTexture = new URL("./images/saturnring.jpg", import.meta.url)
  .href;
const starsTexture = new URL("./images/stars.jpg", import.meta.url).href;
const sunTexture = new URL("./images/sunmap.jpg", import.meta.url).href;
const uranusTexture = new URL("./images/uranusmap.jpg", import.meta.url).href;
const uranusRingTexture = new URL("./images/uranusring.jpg", import.meta.url)
  .href;
const venusTexture = new URL("./images/venusmap.jpg", import.meta.url).href;

type RingProperties = {
  innerRadius: number;
  outerRadius: number;
  ringTexture: string;
};

type ChildProperties = {
  parentObjectPositionX?: number;
  parentObjectPositionY?: number;
};

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.append(renderer.domElement);

// Initializing the scene
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);

// Controls the camera
const orbit = new OrbitControls(camera, renderer.domElement);
camera.position.set(-90, 140, 140);
orbit.update();

// Subtle ambient light so the dark sides of planets are softly visible
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

// Point light at the Sun with decay = 0 so outer planets receive even lighting
const pointLight = new THREE.PointLight(0xffffff, 2.5, 0, 0);
scene.add(pointLight);

// Texture loader with sRGB color space for accurate, vibrant planet colors
const textureLoader = new THREE.TextureLoader();
const loadColorTexture = (path: string) => {
  const texture = textureLoader.load(path);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const cubeTextureLoader = new THREE.CubeTextureLoader();
const bgTexture = cubeTextureLoader.load([
  starsTexture,
  starsTexture,
  starsTexture,
  starsTexture,
  starsTexture,
  starsTexture,
]);
bgTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = bgTexture;

// Adding the planet geometries using a common function
const createPlanets = (
  size: number,
  texture: string,
  position: number,
  ring?: RingProperties | null,
  child?: ChildProperties,
) => {
  const parentObj = new THREE.Object3D();
  const geometry = new THREE.SphereGeometry(size, 30, 30);
  const material = new THREE.MeshStandardMaterial({
    map: loadColorTexture(texture),
  });
  const mesh = new THREE.Mesh(geometry, material);
  parentObj.add(mesh);

  if (ring) {
    const { innerRadius, outerRadius, ringTexture } = ring;
    const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      map: loadColorTexture(ringTexture),
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    parentObj.add(ringMesh);
    ringMesh.position.x = position;
    ringMesh.rotation.x = 0.5 * Math.PI;
  }

  if (child) {
    parentObj.position.x = child.parentObjectPositionX ?? 0;
  }

  scene.add(parentObj);
  mesh.position.x = position;

  return { mesh, parentObj };
};

const sunGeometry = new THREE.SphereGeometry(16, 30, 30);
const sunMaterial = new THREE.MeshBasicMaterial({
  map: loadColorTexture(sunTexture),
});
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

const mercury = createPlanets(3.2, mercuryTexture, 28);
const venus = createPlanets(5.8, venusTexture, 44);
const earth = createPlanets(6, earthTexture, 62);
const moon = createPlanets(2, moonTexture, 11, null, {
  parentObjectPositionX: 62,
});
earth.parentObj.add(moon.parentObj);

const mars = createPlanets(4, marsTexture, 78);
const jupitor = createPlanets(12, jupitarTexture, 100);
const saturn = createPlanets(10, saturnTexture, 138, {
  innerRadius: 12,
  outerRadius: 20,
  ringTexture: saturnRingTexture,
});
const uranus = createPlanets(7, uranusTexture, 176, {
  innerRadius: 7,
  outerRadius: 12,
  ringTexture: uranusRingTexture,
});
const neptune = createPlanets(7, neptuneTexture, 200);
const pluto = createPlanets(2.8, plutoTexture, 216);

const animate = () => {
  // Self-rotation
  sun.rotateY(0.004);
  mercury.mesh.rotateY(0.004);
  venus.mesh.rotateY(0.002);
  earth.mesh.rotateY(0.02);
  moon.mesh.rotateY(0.05);
  mars.mesh.rotateY(0.018);
  jupitor.mesh.rotateY(0.04);
  saturn.mesh.rotateY(0.038);
  uranus.mesh.rotateY(0.03);
  neptune.mesh.rotateY(0.032);
  pluto.mesh.rotateY(0.008);

  // Orbit around the Sun (and Earth for the Moon)
  mercury.parentObj.rotateY(0.04);
  venus.parentObj.rotateY(0.015);
  earth.parentObj.rotateY(0.01);
  moon.parentObj.rotateY(0.04);
  mars.parentObj.rotateY(0.008);
  jupitor.parentObj.rotateY(0.002);
  saturn.parentObj.rotateY(0.0009);
  uranus.parentObj.rotateY(0.0004);
  neptune.parentObj.rotateY(0.0001);
  pluto.parentObj.rotateY(0.00007);

  orbit.update();
  renderer.render(scene, camera);
};

renderer.setAnimationLoop(animate);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
