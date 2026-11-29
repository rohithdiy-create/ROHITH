import * as THREE from 'three';

export function initAviationScene(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const width = window.innerWidth;
  const height = window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 1, 3500);
  camera.position.set(0, 0, 800);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0.0);
  container.appendChild(renderer.domElement);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Aerospace Tech Wireframe Materials (Electric Blue & Cyan)
  const cyanWireMat = new THREE.MeshBasicMaterial({
    color: 0x3DD6FF,
    wireframe: true,
    transparent: true,
    opacity: 0.28
  });
  const electricBlueWireMat = new THREE.MeshBasicMaterial({
    color: 0x2F7BFF,
    wireframe: true,
    transparent: true,
    opacity: 0.32
  });

  // 1. Wireframe Jet Engine Turbine
  const turbineGroup = new THREE.Group();
  turbineGroup.position.set(-width * 0.28, -height * 0.12, -250);

  // Turbine Nacelle Outer Rings
  const outerRingGeo = new THREE.TorusGeometry(85, 0.8, 8, 64);
  const outerRing = new THREE.Mesh(outerRingGeo, cyanWireMat);
  turbineGroup.add(outerRing);

  const midRing = new THREE.Mesh(new THREE.TorusGeometry(62, 0.6, 8, 48), electricBlueWireMat);
  turbineGroup.add(midRing);

  // Turbine Nose Cone
  const coneGeo = new THREE.ConeGeometry(24, 48, 16, 2, true);
  const cone = new THREE.Mesh(coneGeo, cyanWireMat);
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 18;
  turbineGroup.add(cone);

  // 24 Rotor Blades
  const bladeGroup = new THREE.Group();
  const bladeCount = 24;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const bladeGeo = new THREE.BoxGeometry(3, 42, 0.5);
    const bladeMesh = new THREE.Mesh(bladeGeo, cyanWireMat);
    bladeMesh.position.set(Math.cos(angle) * 44, Math.sin(angle) * 44, 0);
    bladeMesh.rotation.z = angle;
    bladeMesh.rotation.y = 0.55; // Aerodynamic pitch angle
    bladeGroup.add(bladeMesh);
  }
  turbineGroup.add(bladeGroup);
  scene.add(turbineGroup);

  // 2. Floating Technical Gyroscopic Navigation Rings
  const gyroGroup = new THREE.Group();
  gyroGroup.position.set(width * 0.32, height * 0.22, -350);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(72, 0.5, 6, 64), cyanWireMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(54, 0.5, 6, 48), electricBlueWireMat);
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(38, 0.5, 6, 36), cyanWireMat);

  gyroGroup.add(ring1);
  gyroGroup.add(ring2);
  gyroGroup.add(ring3);
  scene.add(gyroGroup);

  // 3. Wireframe Supersonic Aircraft Silhouette
  const aircraftGroup = new THREE.Group();
  const aircraftGeo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    // Nose to wingtips
    0, 0, 40,   -35, 0, -25,
    0, 0, 40,    35, 0, -25,
    // Wing trailing edge
    -35, 0, -25,  -12, 0, -18,
    35, 0, -25,   12, 0, -18,
    -12, 0, -18,   0, 0, -32,
    12, 0, -18,    0, 0, -32,
    // Vertical tail fin
    0, 0, -15,     0, 18, -30,
    0, 18, -30,    0, 0, -32
  ]);
  aircraftGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  const aircraftMat = new THREE.LineBasicMaterial({
    color: 0x3DD6FF,
    transparent: true,
    opacity: 0.38,
    linewidth: 1.5
  });
  const aircraft = new THREE.LineSegments(aircraftGeo, aircraftMat);
  aircraftGroup.add(aircraft);
  aircraftGroup.position.set(-width * 0.4, height * 0.3, -400);
  aircraftGroup.rotation.y = Math.PI / 1.15;
  scene.add(aircraftGroup);

  // 4. Subtle Radar Arcs and Flight Paths in 3D Space
  const radarGroup = new THREE.Group();
  radarGroup.position.set(width * 0.15, -height * 0.25, -300);

  // Concentric radar ring arcs
  const arcMat = new THREE.LineBasicMaterial({
    color: 0x2F7BFF,
    transparent: true,
    opacity: 0.22
  });
  const arcBrightMat = new THREE.LineBasicMaterial({
    color: 0x3DD6FF,
    transparent: true,
    opacity: 0.34
  });

  [120, 200, 290, 380].forEach((r, idx) => {
    const points = [];
    const segs = 48;
    const startA = Math.PI * 0.6;
    const endA = Math.PI * 1.7;
    for (let i = 0; i <= segs; i++) {
      const a = startA + (i / segs) * (endA - startA);
      points.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
    const arcLine = new THREE.Line(arcGeo, idx % 2 === 0 ? arcMat : arcBrightMat);
    radarGroup.add(arcLine);
  });

  // Sweeping radar beam indicator line
  const sweepGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(Math.cos(0) * 380, Math.sin(0) * 380, 0)
  ]);
  const sweepMat = new THREE.LineBasicMaterial({
    color: 0x3DD6FF,
    transparent: true,
    opacity: 0.35
  });
  const sweepLine = new THREE.Line(sweepGeo, sweepMat);
  radarGroup.add(sweepLine);

  // Curved 3D Flight-Path Spline
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width * 0.5, height * 0.1, -450),
    new THREE.Vector3(-width * 0.15, height * 0.35, -320),
    new THREE.Vector3(width * 0.25, -height * 0.05, -380),
    new THREE.Vector3(width * 0.55, height * 0.25, -500)
  ]);
  const curvePoints = curve.getPoints(80);
  const curveGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
  const flightPathMat = new THREE.LineDashedMaterial({
    color: 0x4F8FFF,
    transparent: true,
    opacity: 0.32,
    dashSize: 18,
    gapSize: 12
  });
  const flightPath = new THREE.Line(curveGeo, flightPathMat);
  flightPath.computeLineDistances();
  scene.add(flightPath);

  scene.add(radarGroup);

  // Parallax Scroll Tracking
  let scrollY = 0;
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  });

  // Animation Loop
  let animId = null;
  function animate(time) {
    animId = requestAnimationFrame(animate);
    const t = time * 0.001;

    // Spin Turbine blades
    bladeGroup.rotation.z += 0.016;
    turbineGroup.rotation.y = Math.sin(t * 0.4) * 0.15;
    turbineGroup.position.y = -height * 0.12 - scrollY * 0.15;

    // Gyroscope attitude rotation
    ring1.rotation.x = t * 0.35;
    ring1.rotation.y = t * 0.22;
    ring2.rotation.y = -t * 0.45;
    ring2.rotation.z = t * 0.28;
    ring3.rotation.z = t * 0.55;
    gyroGroup.position.y = height * 0.22 - scrollY * 0.18;

    // Radar beam sweep
    sweepLine.rotation.z = -t * 0.65;
    radarGroup.position.y = -height * 0.25 - scrollY * 0.14;

    // Aircraft aerodynamic trajectory drift across horizon
    aircraftGroup.position.x += 0.35;
    aircraftGroup.position.y = height * 0.3 - scrollY * 0.12 + Math.sin(t * 0.8) * 8.0;
    if (aircraftGroup.position.x > width * 0.55) {
      aircraftGroup.position.x = -width * 0.55;
    }

    renderer.render(scene, camera);
  }

  animate(performance.now());

  return {
    dispose: () => {
      if (animId) cancelAnimationFrame(animId);
      renderer.dispose();
    }
  };
}
