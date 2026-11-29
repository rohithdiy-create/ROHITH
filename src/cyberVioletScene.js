import * as THREE from 'three';

/**
 * CYBER VIOLET MAKER 3D SCENE
 * Floating 3D Shapes:
 *  1. Game Controller (ergonomic dual grips, D-pad, thumbsticks, action buttons, triggers, neon trims)
 *  2. Drone (aerodynamic fuselage, 4 carbon arms, spinning twin-blade rotors, sensor gimbal, cyan/pink LEDs)
 *  3. Microchip (QFP silicon package, heat spreader, circuit etchings, gold leads, pulsing violet/cyan core)
 * Background:
 *  - Glowing neon lines & circuit traces in electric violet (#8B5CF6) and cyan (#22D3EE)
 *  - Particle trails with electric violet, hot pink (#EC4899), and cyan sparks
 *  - Smooth mouse reaction and gentle scroll transitions
 */

export function initCyberVioletScene(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = window.innerWidth;
  const height = window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 1, 4000);
  camera.position.set(0, 0, 1000);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x0A0612, 0.0);
  container.appendChild(renderer.domElement);

  // PALETTE: CYBER VIOLET MAKER
  const VIOLET = 0x8B5CF6;
  const PINK = 0xEC4899;
  const CYAN = 0x22D3EE;
  const DEEP_PURPLE = 0x170F2B;
  const DARK_BG = 0x0A0612;
  const LAVENDER = 0xF3EEFF;
  const SOFT_GREY = 0xA79BC4;

  // SHARED MATERIALS
  const darkPurpleMat = new THREE.MeshBasicMaterial({ color: DEEP_PURPLE, transparent: true, opacity: 0.94 });
  const elevatedPurpleMat = new THREE.MeshBasicMaterial({ color: 0x21153D, transparent: true, opacity: 0.94 });
  const darkCoreMat = new THREE.MeshBasicMaterial({ color: 0x0E081A });

  const violetWireMat = new THREE.MeshBasicMaterial({ color: VIOLET, wireframe: true, transparent: true, opacity: 0.85 });
  const pinkWireMat = new THREE.MeshBasicMaterial({ color: PINK, wireframe: true, transparent: true, opacity: 0.85 });
  const cyanWireMat = new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.85 });

  const violetLineMat = new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.85 });
  const pinkLineMat = new THREE.LineBasicMaterial({ color: PINK, transparent: true, opacity: 0.85 });
  const cyanLineMat = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.85 });
  const dimTraceLineMat = new THREE.LineBasicMaterial({ color: 0x5B3D99, transparent: true, opacity: 0.35 });

  const violetGlowMat = new THREE.MeshBasicMaterial({ color: VIOLET });
  const pinkGlowMat = new THREE.MeshBasicMaterial({ color: PINK });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: CYAN });
  const lavenderMat = new THREE.MeshBasicMaterial({ color: LAVENDER });

  // -------------------------------------------------------------
  // 1. GAME CONTROLLER (Dual-Grip Gamepad)
  // -------------------------------------------------------------
  const controllerGroup = new THREE.Group();

  // Central bridge chassis
  const ctrlCenterGeo = new THREE.BoxGeometry(90, 48, 26);
  const ctrlCenterMesh = new THREE.Mesh(ctrlCenterGeo, darkPurpleMat);
  const ctrlCenterEdges = new THREE.LineSegments(new THREE.EdgesGeometry(ctrlCenterGeo), violetLineMat);
  controllerGroup.add(ctrlCenterMesh, ctrlCenterEdges);

  // Left ergonomic grip
  const gripGeo = new THREE.CylinderGeometry(20, 26, 85, 16);
  const leftGripMesh = new THREE.Mesh(gripGeo, darkPurpleMat);
  leftGripMesh.position.set(-68, -25, 0);
  leftGripMesh.rotation.z = Math.PI / 6;
  const leftGripEdges = new THREE.LineSegments(new THREE.EdgesGeometry(gripGeo), violetLineMat);
  leftGripEdges.position.copy(leftGripMesh.position);
  leftGripEdges.rotation.copy(leftGripMesh.rotation);
  controllerGroup.add(leftGripMesh, leftGripEdges);

  // Right ergonomic grip
  const rightGripMesh = new THREE.Mesh(gripGeo, darkPurpleMat);
  rightGripMesh.position.set(68, -25, 0);
  rightGripMesh.rotation.z = -Math.PI / 6;
  const rightGripEdges = new THREE.LineSegments(new THREE.EdgesGeometry(gripGeo), violetLineMat);
  rightGripEdges.position.copy(rightGripMesh.position);
  rightGripEdges.rotation.copy(rightGripMesh.rotation);
  controllerGroup.add(rightGripMesh, rightGripEdges);

  // Center Touchpad / OLED screen
  const padGeo = new THREE.BoxGeometry(44, 26, 4);
  const padMesh = new THREE.Mesh(padGeo, elevatedPurpleMat);
  padMesh.position.set(0, 8, 14);
  const padEdges = new THREE.LineSegments(new THREE.EdgesGeometry(padGeo), cyanLineMat);
  padEdges.position.copy(padMesh.position);
  controllerGroup.add(padMesh, padEdges);

  // Glowing center logo / guide button
  const guideGeo = new THREE.CylinderGeometry(6, 6, 4, 16);
  guideGeo.rotateX(Math.PI / 2);
  const guideMesh = new THREE.Mesh(guideGeo, pinkGlowMat);
  guideMesh.position.set(0, -10, 14);
  controllerGroup.add(guideMesh);

  // D-PAD (Left side directional cross)
  const dpadHorizGeo = new THREE.BoxGeometry(26, 8, 6);
  const dpadVertGeo = new THREE.BoxGeometry(8, 26, 6);
  const dpadH = new THREE.Mesh(dpadHorizGeo, elevatedPurpleMat);
  const dpadV = new THREE.Mesh(dpadVertGeo, elevatedPurpleMat);
  dpadH.position.set(-42, 4, 14);
  dpadV.position.copy(dpadH.position);
  const dpadHEdges = new THREE.LineSegments(new THREE.EdgesGeometry(dpadHorizGeo), cyanLineMat);
  const dpadVEdges = new THREE.LineSegments(new THREE.EdgesGeometry(dpadVertGeo), cyanLineMat);
  dpadHEdges.position.copy(dpadH.position);
  dpadVEdges.position.copy(dpadV.position);
  controllerGroup.add(dpadH, dpadV, dpadHEdges, dpadVEdges);

  // ACTION BUTTONS (Right side diamond: X, Y, A, B)
  const btnPositions = [
    { x: 42, y: 14, mat: pinkGlowMat },    // Top (Y)
    { x: 50, y: 4, mat: cyanGlowMat },     // Right (B)
    { x: 42, y: -6, mat: violetGlowMat },   // Bottom (A)
    { x: 34, y: 4, mat: lavenderMat }     // Left (X)
  ];
  btnPositions.forEach(bp => {
    const btnGeo = new THREE.CylinderGeometry(4.2, 4.2, 5, 12);
    btnGeo.rotateX(Math.PI / 2);
    const btn = new THREE.Mesh(btnGeo, bp.mat);
    btn.position.set(bp.x, bp.y, 14);
    controllerGroup.add(btn);
  });

  // ANALOG THUMBSTICKS (Left lower, Right lower)
  const thumbPositions = [
    { x: -25, y: -16 },
    { x: 25, y: -16 }
  ];
  thumbPositions.forEach((tp, i) => {
    const baseGeo = new THREE.CylinderGeometry(11, 11, 4, 16);
    baseGeo.rotateX(Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, darkCoreMat);
    baseMesh.position.set(tp.x, tp.y, 13);

    const stalkGeo = new THREE.CylinderGeometry(3, 3, 10, 8);
    stalkGeo.rotateX(Math.PI / 2);
    const stalkMesh = new THREE.Mesh(stalkGeo, darkPurpleMat);
    stalkMesh.position.set(tp.x, tp.y, 16);

    const capGeo = new THREE.CylinderGeometry(9, 9, 4, 16);
    capGeo.rotateX(Math.PI / 2);
    const capMesh = new THREE.Mesh(capGeo, elevatedPurpleMat);
    capMesh.position.set(tp.x, tp.y, 20);
    const capRim = new THREE.LineSegments(new THREE.EdgesGeometry(capGeo), i === 0 ? cyanLineMat : violetLineMat);
    capRim.position.copy(capMesh.position);

    controllerGroup.add(baseMesh, stalkMesh, capMesh, capRim);
  });

  // TOP SHOULDERS & TRIGGERS (L1, R1, L2, R2)
  const shoulderGeo = new THREE.BoxGeometry(28, 8, 14);
  const l1 = new THREE.Mesh(shoulderGeo, elevatedPurpleMat);
  l1.position.set(-42, 26, 0);
  const l1Edges = new THREE.LineSegments(new THREE.EdgesGeometry(shoulderGeo), violetLineMat);
  l1Edges.position.copy(l1.position);

  const r1 = new THREE.Mesh(shoulderGeo, elevatedPurpleMat);
  r1.position.set(42, 26, 0);
  const r1Edges = new THREE.LineSegments(new THREE.EdgesGeometry(shoulderGeo), violetLineMat);
  r1Edges.position.copy(r1.position);

  controllerGroup.add(l1, l1Edges, r1, r1Edges);

  controllerGroup.scale.set(0.9, 0.9, 0.9);
  scene.add(controllerGroup);

  // -------------------------------------------------------------
  // 2. DRONE (Quadcopter)
  // -------------------------------------------------------------
  const droneGroup = new THREE.Group();

  // Central chassis fuselage
  const bodyGeo = new THREE.BoxGeometry(64, 18, 82);
  const bodyMesh = new THREE.Mesh(bodyGeo, darkPurpleMat);
  const bodyEdges = new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo), violetLineMat);
  droneGroup.add(bodyMesh, bodyEdges);

  // Top canopy aerodynamic dome
  const canopyGeo = new THREE.ConeGeometry(24, 22, 6);
  canopyGeo.rotateX(Math.PI / 2);
  const canopyMesh = new THREE.Mesh(canopyGeo, elevatedPurpleMat);
  canopyMesh.position.set(0, 13, 6);
  const canopyEdges = new THREE.LineSegments(new THREE.EdgesGeometry(canopyGeo), pinkLineMat);
  canopyEdges.position.copy(canopyMesh.position);
  droneGroup.add(canopyMesh, canopyEdges);

  // Underneath Camera Gimbal
  const gimbalGeo = new THREE.SphereGeometry(12, 14, 12);
  const gimbalMesh = new THREE.Mesh(gimbalGeo, darkCoreMat);
  const gimbalEdges = new THREE.LineSegments(new THREE.WireframeGeometry(gimbalGeo), cyanLineMat);
  gimbalMesh.position.set(0, -12, 22);
  gimbalEdges.position.copy(gimbalMesh.position);
  droneGroup.add(gimbalMesh, gimbalEdges);

  // 4 Carbon Arms, Motor Nacelles & Spinning Propellers
  const rotors = [];
  const armConfigs = [
    { x: 56, z: 56, angle: Math.PI / 4 },
    { x: -56, z: 56, angle: -Math.PI / 4 },
    { x: 56, z: -56, angle: 3 * Math.PI / 4 },
    { x: -56, z: -56, angle: -3 * Math.PI / 4 }
  ];

  armConfigs.forEach((cfg) => {
    // Arm beam
    const armGeo = new THREE.BoxGeometry(10, 8, 92);
    const armMesh = new THREE.Mesh(armGeo, darkPurpleMat);
    armMesh.position.set(cfg.x * 0.72, 0, cfg.z * 0.72);
    armMesh.rotation.y = cfg.angle;
    const armEdges = new THREE.LineSegments(new THREE.EdgesGeometry(armGeo), violetLineMat);
    armEdges.position.copy(armMesh.position);
    armEdges.rotation.copy(armMesh.rotation);
    droneGroup.add(armMesh, armEdges);

    // Motor Pod
    const motorGeo = new THREE.CylinderGeometry(10, 10, 16, 14);
    const motorMesh = new THREE.Mesh(motorGeo, elevatedPurpleMat);
    motorMesh.position.set(cfg.x * 1.36, 6, cfg.z * 1.36);
    const motorEdges = new THREE.LineSegments(new THREE.EdgesGeometry(motorGeo), cyanLineMat);
    motorEdges.position.copy(motorMesh.position);
    droneGroup.add(motorMesh, motorEdges);

    // Rotor group (spinning blades)
    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(cfg.x * 1.36, 16, cfg.z * 1.36);

    const bladeGeo = new THREE.BoxGeometry(70, 2, 8);
    const bladeMesh = new THREE.Mesh(bladeGeo, violetWireMat);
    rotorGroup.add(bladeMesh);

    // Motor status LED tip
    const ledGeo = new THREE.BoxGeometry(3, 3, 3);
    const ledMesh = new THREE.Mesh(ledGeo, pinkGlowMat);
    ledMesh.position.set(0, 3, 0);
    rotorGroup.add(ledMesh);

    droneGroup.add(rotorGroup);
    rotors.push(rotorGroup);
  });

  // Front Navigation LEDs (Cyan) & Rear Beacon (Pink)
  const navLightL = new THREE.Mesh(new THREE.SphereGeometry(3.5, 8, 8), cyanGlowMat);
  navLightL.position.set(18, 0, 43);
  const navLightR = new THREE.Mesh(new THREE.SphereGeometry(3.5, 8, 8), cyanGlowMat);
  navLightR.position.set(-18, 0, 43);
  const beaconRear = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 8), pinkGlowMat);
  beaconRear.position.set(0, 5, -43);
  droneGroup.add(navLightL, navLightR, beaconRear);

  droneGroup.scale.set(0.9, 0.9, 0.9);
  scene.add(droneGroup);

  // -------------------------------------------------------------
  // 3. MICROCHIP PROCESSOR (QFP Silicon Package)
  // -------------------------------------------------------------
  const chipGroup = new THREE.Group();

  // Silicon substrate board
  const chipBoardGeo = new THREE.BoxGeometry(110, 110, 10);
  const chipBoardMesh = new THREE.Mesh(chipBoardGeo, darkPurpleMat);
  const chipBoardEdges = new THREE.LineSegments(new THREE.EdgesGeometry(chipBoardGeo), violetLineMat);
  chipGroup.add(chipBoardMesh, chipBoardEdges);

  // Polished central die / heat spreader
  const dieGeo = new THREE.BoxGeometry(58, 58, 5);
  const dieMesh = new THREE.Mesh(dieGeo, elevatedPurpleMat);
  dieMesh.position.set(0, 0, 6);
  const dieEdges = new THREE.LineSegments(new THREE.EdgesGeometry(dieGeo), pinkLineMat);
  dieEdges.position.copy(dieMesh.position);
  chipGroup.add(dieMesh, dieEdges);

  // Pulsing center core emitter
  const coreEmitterGeo = new THREE.BoxGeometry(28, 28, 3);
  const coreEmitterMesh = new THREE.Mesh(coreEmitterGeo, violetGlowMat);
  coreEmitterMesh.position.set(0, 0, 9);
  chipGroup.add(coreEmitterMesh);

  // Microchip QFP leads / pins along 4 borders (12 pins per side = 48 pins)
  const pinGeo = new THREE.BoxGeometry(4, 14, 2);
  const pinMat = new THREE.MeshBasicMaterial({ color: 0xD8B4FE }); // light violet-gold metallic

  for (let side = 0; side < 4; side++) {
    for (let p = 0; p < 11; p++) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      const offset = (p - 5) * 8.5;
      if (side === 0) { // Top
        pin.position.set(offset, 60, 0);
        pin.rotation.z = 0;
      } else if (side === 1) { // Bottom
        pin.position.set(offset, -60, 0);
        pin.rotation.z = 0;
      } else if (side === 2) { // Left
        pin.position.set(-60, offset, 0);
        pin.rotation.z = Math.PI / 2;
      } else { // Right
        pin.position.set(60, offset, 0);
        pin.rotation.z = Math.PI / 2;
      }
      chipGroup.add(pin);
    }
  }

  // SMD capacitors / resistors
  const smdGeo = new THREE.BoxGeometry(6, 12, 4);
  const smdMat = new THREE.MeshBasicMaterial({ color: CYAN });
  const smdPositions = [
    [-38, 38], [38, 38], [-38, -38], [38, -38],
    [-38, 0], [38, 0], [0, 38], [0, -38]
  ];
  smdPositions.forEach(pos => {
    const smd = new THREE.Mesh(smdGeo, smdMat);
    smd.position.set(pos[0], pos[1], 7);
    chipGroup.add(smd);
  });

  chipGroup.scale.set(0.95, 0.95, 0.95);
  scene.add(chipGroup);

  // -------------------------------------------------------------
  // 4. GLOWING NEON LINES & CIRCUIT TRACES
  // -------------------------------------------------------------
  const tracesGroup = new THREE.Group();
  const traceSegments = [];

  for (let i = 0; i < 30; i++) {
    const startX = (Math.random() - 0.5) * 1600;
    const startY = (Math.random() - 0.5) * 2000;
    const startZ = -120 - Math.random() * 200;

    const dirX = Math.random() > 0.5 ? 1 : -1;
    const len1 = 120 + Math.random() * 200;
    const p1 = new THREE.Vector3(startX, startY, startZ);
    const p2 = new THREE.Vector3(startX + len1 * dirX, startY, startZ);

    const bend = 60 + Math.random() * 80;
    const p3 = new THREE.Vector3(p2.x + bend * dirX, p2.y - bend, startZ);

    const len2 = 140 + Math.random() * 260;
    const p4 = new THREE.Vector3(p3.x, p3.y - len2, startZ);

    traceSegments.push(p1, p2, p2, p3, p3, p4);
  }

  const tracesGeo = new THREE.BufferGeometry().setFromPoints(traceSegments);
  const tracesMesh = new THREE.LineSegments(tracesGeo, dimTraceLineMat);
  tracesGroup.add(tracesMesh);
  scene.add(tracesGroup);

  // -------------------------------------------------------------
  // 5. SUBTLE PARTICLE TRAILS (Violet, Pink, Cyan)
  // -------------------------------------------------------------
  const particleCount = 280;
  const particleGeo = new THREE.BufferGeometry();
  const particlePos = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);

  const cViolet = new THREE.Color(VIOLET);
  const cPink = new THREE.Color(PINK);
  const cCyan = new THREE.Color(CYAN);

  for (let i = 0; i < particleCount; i++) {
    particlePos[i * 3 + 0] = (Math.random() - 0.5) * 1800;
    particlePos[i * 3 + 1] = (Math.random() - 0.5) * 2200;
    particlePos[i * 3 + 2] = (Math.random() - 0.5) * 600 - 80;

    const r = Math.random();
    const c = r < 0.55 ? cViolet : (r < 0.8 ? cPink : cCyan);
    particleColors[i * 3 + 0] = c.r;
    particleColors[i * 3 + 1] = c.g;
    particleColors[i * 3 + 2] = c.b;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 2.8,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particleSystem = new THREE.Points(particleGeo, particleMat);
  scene.add(particleSystem);

  // -------------------------------------------------------------
  // MOUSE & SCROLL STATE
  // -------------------------------------------------------------
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollY = window.scrollY;
  let targetScrollY = scrollY;
  let animationFrameId = null;

  window.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // -------------------------------------------------------------
  // ANIMATION LOOP
  // -------------------------------------------------------------
  function animate(now) {
    animationFrameId = requestAnimationFrame(animate);

    const time = now * 0.001;

    // Smooth mouse lerp
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    // Smooth scroll interpolation
    scrollY += (targetScrollY - scrollY) * 0.08;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1.0, Math.max(0.0, scrollY / docH));

    // Spin drone propellers at high speed
    rotors.forEach((rotor, i) => {
      const dir = (i % 2 === 0) ? 1 : -1;
      rotor.rotation.y += 0.38 * dir;
    });

    // 1. GAME CONTROLLER FLOATING & MOVEMENT
    // Floats elegantly on the left/upper-left side
    const ctrlBaseX = -380 + Math.sin(time * 0.5) * 35;
    const ctrlBaseY = 160 + Math.cos(time * 0.6) * 30 - scrollProgress * 180;
    controllerGroup.position.x = ctrlBaseX + mouse.x * 45;
    controllerGroup.position.y = ctrlBaseY + mouse.y * 35;
    controllerGroup.position.z = -100 + Math.sin(time * 0.4) * 20;

    controllerGroup.rotation.x = 0.25 + Math.sin(time * 0.6) * 0.15 + mouse.y * 0.25;
    controllerGroup.rotation.y = 0.45 + time * 0.35 + mouse.x * 0.35;
    controllerGroup.rotation.z = Math.sin(time * 0.5) * 0.1;

    // 2. DRONE FLOATING & MOVEMENT
    // Floats on the right/upper-right side
    const droneBaseX = 420 + Math.sin(time * 0.45 + 1.2) * 40;
    const droneBaseY = 80 + Math.cos(time * 0.55 + 0.8) * 35 - scrollProgress * 120;
    droneGroup.position.x = droneBaseX + mouse.x * 40;
    droneGroup.position.y = droneBaseY + mouse.y * 30;
    droneGroup.position.z = -80 + Math.cos(time * 0.4) * 25;

    droneGroup.rotation.x = 0.35 + Math.sin(time * 0.7) * 0.12 - mouse.y * 0.2;
    droneGroup.rotation.y = -0.55 - time * 0.25 + mouse.x * 0.3;
    droneGroup.rotation.z = Math.sin(time * 0.4) * 0.15;

    // 3. MICROCHIP FLOATING & MOVEMENT
    // Floats in lower region or alternate side
    const chipBaseX = -320 + Math.cos(time * 0.4 + 2.0) * 30;
    const chipBaseY = -240 + Math.sin(time * 0.5 + 1.5) * 28 + scrollProgress * 140;
    chipGroup.position.x = chipBaseX + mouse.x * 35;
    chipGroup.position.y = chipBaseY + mouse.y * 25;
    chipGroup.position.z = -120 + Math.sin(time * 0.6) * 20;

    chipGroup.rotation.x = 0.4 + Math.sin(time * 0.45) * 0.2 + mouse.y * 0.2;
    chipGroup.rotation.y = 0.6 + time * 0.28 + mouse.x * 0.25;
    chipGroup.rotation.z = -0.2 + Math.cos(time * 0.35) * 0.1;

    // Pulse core emitter on microchip
    const pulseScale = 1.0 + 0.18 * Math.sin(time * 3.5);
    coreEmitterMesh.scale.set(pulseScale, pulseScale, 1.0);

    // Drifting background particles
    const pArray = particleSystem.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      pArray[i * 3 + 1] += 0.25;
      if (pArray[i * 3 + 1] > 1100) {
        pArray[i * 3 + 1] = -1100;
      }
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;

    // Slow drift of neon trace lines
    tracesGroup.rotation.z = Math.sin(time * 0.1) * 0.03;

    renderer.render(scene, camera);
  }

  // Handle visibility changes to save power and reach 60 fps
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    } else {
      animate(performance.now());
    }
  });

  animate(performance.now());
}
