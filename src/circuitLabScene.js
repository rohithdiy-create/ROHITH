import * as THREE from 'three';

/**
 * CIRCUIT LAB 3D SCENE
 * Floating 3D Elements:
 *  1. Quadcopter Drone (spinning rotors, carbon arms, sensor gimbal)
 *  2. Circuit Board (PCB FR4 dark teal substrate, neon mint traces, SMT components)
 *  3. Microchip Processor (silicon package, QFP leads, core glow)
 *  4. Small Autonomous Robot (tracked base, sensor visor, antenna mast)
 * Background:
 *  - Animated PCB circuit traces with glowing solder-point vias and microchip outlines
 *  - Dynamic energy pulse packets gliding along traces
 * All styled strictly in Circuit Lab palette (#06141A, #0B2530, #00E5A8, #38BDF8, #7FA3A8, #FFB020)
 * Placed to never overlap text or photo.
 */

export function initCircuitLabScene(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = window.innerWidth;
  const height = window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 1, 4000);
  camera.position.set(0, 0, 950);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x06141A, 0.0);
  container.appendChild(renderer.domElement);

  // PALETTE
  const MINT = 0x00E5A8;
  const SKY_BLUE = 0x38BDF8;
  const DARK_TEAL = 0x0B2530;
  const DEEP_TEAL = 0x06141A;
  const GREY_TEAL = 0x7FA3A8;
  const AMBER = 0xFFB020;

  // MATERIALS
  const mintWireMat = new THREE.MeshBasicMaterial({ color: MINT, wireframe: true, transparent: true, opacity: 0.85 });
  const skyWireMat = new THREE.MeshBasicMaterial({ color: SKY_BLUE, wireframe: true, transparent: true, opacity: 0.85 });
  const darkTealMat = new THREE.MeshBasicMaterial({ color: DARK_TEAL, transparent: true, opacity: 0.92 });
  const amberMat = new THREE.MeshBasicMaterial({ color: AMBER });
  const greyTealMat = new THREE.MeshBasicMaterial({ color: GREY_TEAL, transparent: true, opacity: 0.5 });

  const mintLineMat = new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.85 });
  const skyLineMat = new THREE.LineBasicMaterial({ color: SKY_BLUE, transparent: true, opacity: 0.75 });
  const traceLineMat = new THREE.LineBasicMaterial({ color: GREY_TEAL, transparent: true, opacity: 0.35 });

  // -------------------------------------------------------------
  // 1. QUADCOPTER DRONE
  // -------------------------------------------------------------
  const droneGroup = new THREE.Group();

  // Central chassis (aerodynamic faceted body)
  const bodyGeo = new THREE.BoxGeometry(60, 16, 80);
  const bodyMesh = new THREE.Mesh(bodyGeo, darkTealMat);
  const bodyEdges = new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo), mintLineMat);
  droneGroup.add(bodyMesh);
  droneGroup.add(bodyEdges);

  // Top canopy shield
  const canopyGeo = new THREE.ConeGeometry(24, 20, 6);
  canopyGeo.rotateX(Math.PI / 2);
  const canopyMesh = new THREE.Mesh(canopyGeo, new THREE.MeshBasicMaterial({ color: 0x071e28, transparent: true, opacity: 0.9 }));
  const canopyEdges = new THREE.LineSegments(new THREE.EdgesGeometry(canopyGeo), skyLineMat);
  canopyMesh.position.set(0, 12, 5);
  canopyEdges.position.copy(canopyMesh.position);
  droneGroup.add(canopyMesh);
  droneGroup.add(canopyEdges);

  // Camera gimbal sensor pod underneath
  const gimbalGeo = new THREE.SphereGeometry(12, 12, 10);
  const gimbalMesh = new THREE.Mesh(gimbalGeo, new THREE.MeshBasicMaterial({ color: 0x02080c }));
  const gimbalEdges = new THREE.LineSegments(new THREE.WireframeGeometry(gimbalGeo), mintLineMat);
  gimbalMesh.position.set(0, -12, 20);
  gimbalEdges.position.copy(gimbalMesh.position);
  droneGroup.add(gimbalMesh);
  droneGroup.add(gimbalEdges);

  // 4 Carbon Arms & Motor Nacelles & Spinning Propellers
  const rotors = [];
  const armOffsets = [
    { x: 55, z: 55, angle: Math.PI / 4 },
    { x: -55, z: 55, angle: -Math.PI / 4 },
    { x: 55, z: -55, angle: 3 * Math.PI / 4 },
    { x: -55, z: -55, angle: -3 * Math.PI / 4 }
  ];

  armOffsets.forEach((cfg) => {
    // Carbon arm
    const armGeo = new THREE.BoxGeometry(10, 8, 90);
    const armMesh = new THREE.Mesh(armGeo, darkTealMat);
    const armEdges = new THREE.LineSegments(new THREE.EdgesGeometry(armGeo), skyLineMat);
    armMesh.position.set(cfg.x * 0.7, 0, cfg.z * 0.7);
    armMesh.rotation.y = cfg.angle;
    armEdges.position.copy(armMesh.position);
    armEdges.rotation.copy(armMesh.rotation);
    droneGroup.add(armMesh);
    droneGroup.add(armEdges);

    // Motor Hub
    const motorGeo = new THREE.CylinderGeometry(10, 10, 16, 12);
    const motorMesh = new THREE.Mesh(motorGeo, new THREE.MeshBasicMaterial({ color: 0x0c2c3a }));
    const motorEdges = new THREE.LineSegments(new THREE.EdgesGeometry(motorGeo), mintLineMat);
    motorMesh.position.set(cfg.x * 1.35, 6, cfg.z * 1.35);
    motorEdges.position.copy(motorMesh.position);
    droneGroup.add(motorMesh);
    droneGroup.add(motorEdges);

    // Propeller Rotor (dual aerodynamic blade)
    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(cfg.x * 1.35, 15, cfg.z * 1.35);

    const bladeGeo = new THREE.BoxGeometry(68, 2, 8);
    const bladeMesh = new THREE.Mesh(bladeGeo, mintWireMat);
    rotorGroup.add(bladeMesh);

    // Small amber status LED on top of motor
    const ledGeo = new THREE.BoxGeometry(3, 3, 3);
    const ledMesh = new THREE.Mesh(ledGeo, amberMat);
    ledMesh.position.set(0, 3, 0);
    rotorGroup.add(ledMesh);

    droneGroup.add(rotorGroup);
    rotors.push(rotorGroup);
  });

  // Front mint headlights & rear amber beacon
  const frontLight1 = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 8), new THREE.MeshBasicMaterial({ color: MINT }));
  frontLight1.position.set(18, 0, 42);
  const frontLight2 = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 8), new THREE.MeshBasicMaterial({ color: MINT }));
  frontLight2.position.set(-18, 0, 42);
  const rearLight = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 8), amberMat);
  rearLight.position.set(0, 4, -42);
  droneGroup.add(frontLight1, frontLight2, rearLight);

  scene.add(droneGroup);

  // -------------------------------------------------------------
  // 2. CIRCUIT BOARD (PCB)
  // -------------------------------------------------------------
  const pcbGroup = new THREE.Group();

  // Dark teal FR4 board substrate
  const pcbBoardGeo = new THREE.BoxGeometry(160, 220, 8);
  const pcbBoardMesh = new THREE.Mesh(pcbBoardGeo, darkTealMat);
  const pcbBoardEdges = new THREE.LineSegments(new THREE.EdgesGeometry(pcbBoardGeo), mintLineMat);
  pcbGroup.add(pcbBoardMesh);
  pcbGroup.add(pcbBoardEdges);

  // Gold edge connector fingers along bottom
  for (let i = -70; i <= 70; i += 10) {
    const fingerGeo = new THREE.BoxGeometry(6, 24, 9);
    const fingerMesh = new THREE.Mesh(fingerGeo, amberMat);
    fingerMesh.position.set(i, -100, 0);
    pcbGroup.add(fingerMesh);
  }

  // Intricate PCB surface copper tracks
  const trackPoints = [
    // Bus 1
    new THREE.Vector3(-60, -70, 5), new THREE.Vector3(-60, 20, 5), new THREE.Vector3(-30, 50, 5), new THREE.Vector3(20, 50, 5),
    // Bus 2
    new THREE.Vector3(60, -70, 5), new THREE.Vector3(60, 0, 5), new THREE.Vector3(40, 20, 5), new THREE.Vector3(40, 80, 5),
    // Bus 3
    new THREE.Vector3(-40, -70, 5), new THREE.Vector3(-40, -10, 5), new THREE.Vector3(-10, 20, 5), new THREE.Vector3(-10, 80, 5),
    // Cross trace
    new THREE.Vector3(-60, 20, 5), new THREE.Vector3(-10, 20, 5),
    new THREE.Vector3(20, 50, 5), new THREE.Vector3(60, 90, 5)
  ];
  const trackGeo = new THREE.BufferGeometry().setFromPoints(trackPoints);
  const trackLines = new THREE.LineSegments(trackGeo, mintLineMat);
  pcbGroup.add(trackLines);

  // Vias (glowing circular solder pads)
  const viaPositions = [
    [-60, -70], [-60, 20], [-30, 50], [20, 50],
    [60, -70], [60, 0], [40, 20], [40, 80],
    [-40, -70], [-40, -10], [-10, 20], [-10, 80],
    [60, 90], [0, 0], [30, -30]
  ];
  viaPositions.forEach(([vx, vy]) => {
    const viaMesh = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 9.5, 12), amberMat);
    viaMesh.rotation.x = Math.PI / 2;
    viaMesh.position.set(vx, vy, 0);
    pcbGroup.add(viaMesh);
  });

  // Surface Mount Components (SMT resistors, capacitors, small ICs)
  const icGeo = new THREE.BoxGeometry(36, 36, 12);
  const icMesh = new THREE.Mesh(icGeo, new THREE.MeshBasicMaterial({ color: 0x050e13 }));
  const icEdges = new THREE.LineSegments(new THREE.EdgesGeometry(icGeo), skyLineMat);
  icMesh.position.set(10, -20, 6);
  icEdges.position.copy(icMesh.position);
  pcbGroup.add(icMesh);
  pcbGroup.add(icEdges);

  // SMT capacitors & resistors
  for (let k = 0; k < 6; k++) {
    const smtGeo = new THREE.BoxGeometry(12, 6, 8);
    const smtMesh = new THREE.Mesh(smtGeo, skyWireMat);
    smtMesh.position.set(-50 + (k % 2) * 20, -40 + Math.floor(k / 2) * 25, 6);
    pcbGroup.add(smtMesh);
  }

  scene.add(pcbGroup);

  // -------------------------------------------------------------
  // 3. MICROCHIP PROCESSOR (QFP IC)
  // -------------------------------------------------------------
  const chipGroup = new THREE.Group();

  // Square silicon processor body
  const chipBodyGeo = new THREE.BoxGeometry(110, 110, 18);
  const chipBodyMesh = new THREE.Mesh(chipBodyGeo, new THREE.MeshBasicMaterial({ color: 0x071b24 }));
  const chipBodyEdges = new THREE.LineSegments(new THREE.EdgesGeometry(chipBodyGeo), mintLineMat);
  chipGroup.add(chipBodyMesh);
  chipGroup.add(chipBodyEdges);

  // Metallic heat spreader die cap
  const dieGeo = new THREE.BoxGeometry(70, 70, 21);
  const dieMesh = new THREE.Mesh(dieGeo, darkTealMat);
  const dieEdges = new THREE.LineSegments(new THREE.EdgesGeometry(dieGeo), skyLineMat);
  chipGroup.add(dieMesh);
  chipGroup.add(dieEdges);

  // Pin 1 indicator dot
  const pin1Dot = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 22, 12), amberMat);
  pin1Dot.rotation.x = Math.PI / 2;
  pin1Dot.position.set(-42, 42, 0);
  chipGroup.add(pin1Dot);

  // Peripheral metallic pins (QFP leads) on all 4 sides
  const pinCountPerSide = 12;
  const pinSpan = 88;
  const pinStep = pinSpan / (pinCountPerSide - 1);

  for (let i = 0; i < pinCountPerSide; i++) {
    const offset = -pinSpan / 2 + i * pinStep;

    // Top & Bottom pins
    const pinTBGeo = new THREE.BoxGeometry(4, 18, 5);
    const pinTop = new THREE.Mesh(pinTBGeo, skyWireMat);
    pinTop.position.set(offset, 64, 0);
    const pinBottom = new THREE.Mesh(pinTBGeo, skyWireMat);
    pinBottom.position.set(offset, -64, 0);
    chipGroup.add(pinTop, pinBottom);

    // Left & Right pins
    const pinLRGeo = new THREE.BoxGeometry(18, 4, 5);
    const pinLeft = new THREE.Mesh(pinLRGeo, skyWireMat);
    pinLeft.position.set(-64, offset, 0);
    const pinRight = new THREE.Mesh(pinLRGeo, skyWireMat);
    pinRight.position.set(64, offset, 0);
    chipGroup.add(pinLeft, pinRight);
  }

  // Inner die wireframe grid (silicon architecture)
  const dieGrid = new THREE.GridHelper(50, 6, MINT, SKY_BLUE);
  dieGrid.rotation.x = Math.PI / 2;
  dieGrid.position.z = 11.5;
  chipGroup.add(dieGrid);

  scene.add(chipGroup);

  // -------------------------------------------------------------
  // 4. SMALL AUTONOMOUS ROBOT
  // -------------------------------------------------------------
  const robotGroup = new THREE.Group();

  // Dual track base chassis
  const robotTrackGeo = new THREE.BoxGeometry(26, 40, 110);
  const leftTrack = new THREE.Mesh(robotTrackGeo, darkTealMat);
  leftTrack.position.set(-48, -20, 0);
  const leftTrackEdges = new THREE.LineSegments(new THREE.EdgesGeometry(robotTrackGeo), mintLineMat);
  leftTrackEdges.position.copy(leftTrack.position);

  const rightTrack = new THREE.Mesh(robotTrackGeo, darkTealMat);
  rightTrack.position.set(48, -20, 0);
  const rightTrackEdges = new THREE.LineSegments(new THREE.EdgesGeometry(robotTrackGeo), mintLineMat);
  rightTrackEdges.position.copy(rightTrack.position);

  robotGroup.add(leftTrack, leftTrackEdges, rightTrack, rightTrackEdges);

  // Main chassis hull
  const hullGeo = new THREE.BoxGeometry(70, 36, 90);
  const hullMesh = new THREE.Mesh(hullGeo, new THREE.MeshBasicMaterial({ color: 0x05131a }));
  const hullEdges = new THREE.LineSegments(new THREE.EdgesGeometry(hullGeo), skyLineMat);
  hullMesh.position.set(0, -6, 0);
  hullEdges.position.copy(hullMesh.position);
  robotGroup.add(hullMesh, hullEdges);

  // Articulated sensor turret head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 24, 8);

  const robotHeadGeo = new THREE.BoxGeometry(46, 26, 40);
  const robotHeadMesh = new THREE.Mesh(robotHeadGeo, darkTealMat);
  const robotHeadEdges = new THREE.LineSegments(new THREE.EdgesGeometry(robotHeadGeo), mintLineMat);
  headGroup.add(robotHeadMesh, robotHeadEdges);

  // Glowing neon mint sensor visor
  const visorGeo = new THREE.BoxGeometry(38, 8, 4);
  const visorMesh = new THREE.Mesh(visorGeo, new THREE.MeshBasicMaterial({ color: MINT }));
  visorMesh.position.set(0, 0, 21);
  headGroup.add(visorMesh);

  // Antenna telemetry mast with amber beacon
  const mastGeo = new THREE.CylinderGeometry(1.5, 2, 34, 8);
  const mastMesh = new THREE.Mesh(mastGeo, skyWireMat);
  mastMesh.position.set(16, 22, -10);
  const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(3.5, 8, 8), amberMat);
  beaconMesh.position.set(16, 40, -10);
  headGroup.add(mastMesh, beaconMesh);

  robotGroup.add(headGroup);
  scene.add(robotGroup);

  // -------------------------------------------------------------
  // 5. ANIMATED PCB CIRCUIT TRACES BACKGROUND & ENERGY PACKETS
  // -------------------------------------------------------------
  const pcbBgGroup = new THREE.Group();

  // Create procedural grid of orthogonal & 45-degree PCB traces across the entire viewport
  const traceSegments = [];
  const viaPoints = [];
  const pulseTracks = [];

  const boundsX = 1400;
  const boundsY = 1800;

  // Generate 48 realistic PCB traces with bends
  for (let t = 0; t < 54; t++) {
    const startX = (Math.random() - 0.5) * boundsX * 1.6;
    const startY = (Math.random() - 0.5) * boundsY * 1.6;
    const length1 = 120 + Math.random() * 260;
    const dir = Math.random() > 0.5 ? 1 : -1;

    // Horizontal run
    const p1 = new THREE.Vector3(startX, startY, -200);
    const p2 = new THREE.Vector3(startX + length1 * dir, startY, -200);

    // 45 degree angle bend
    const bendLength = 60 + Math.random() * 100;
    const p3 = new THREE.Vector3(p2.x + bendLength * dir, p2.y + bendLength * dir, -200);

    // Vertical run
    const length2 = 140 + Math.random() * 320;
    const p4 = new THREE.Vector3(p3.x, p3.y + length2 * (Math.random() > 0.5 ? 1 : -1), -200);

    traceSegments.push(p1, p2, p2, p3, p3, p4);
    viaPoints.push(p1, p4);

    // Save as pulse track
    pulseTracks.push([p1, p2, p3, p4]);
  }

  // Trace geometry
  const pcbBgGeo = new THREE.BufferGeometry().setFromPoints(traceSegments);
  const pcbBgLines = new THREE.LineSegments(pcbBgGeo, traceLineMat);
  pcbBgGroup.add(pcbBgLines);

  // Glowing solder point vias
  const viaGeo = new THREE.BufferGeometry().setFromPoints(viaPoints);
  const viaMat = new THREE.PointsMaterial({
    color: MINT,
    size: 6,
    transparent: true,
    opacity: 0.65
  });
  const viaPointsMesh = new THREE.Points(viaGeo, viaMat);
  pcbBgGroup.add(viaPointsMesh);

  // Energy pulse packets gliding along traces
  const pulseCount = 36;
  const pulseGeo = new THREE.BufferGeometry();
  const pulsePositions = new Float32Array(pulseCount * 3);
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));

  const pulseMat = new THREE.PointsMaterial({
    color: SKY_BLUE,
    size: 10,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending
  });
  const pulseMesh = new THREE.Points(pulseGeo, pulseMat);
  pcbBgGroup.add(pulseMesh);

  // Pulse tracker state
  const pulseStates = Array.from({ length: pulseCount }, () => ({
    trackIdx: Math.floor(Math.random() * pulseTracks.length),
    progress: Math.random(),
    speed: 0.003 + Math.random() * 0.005
  }));

  // Faint microchip silkscreen outlines in background
  const chipOutlines = [
    { x: -500, y: 350, s: 130 },
    { x: 550, y: -200, s: 160 },
    { x: -450, y: -500, s: 110 },
    { x: 400, y: 600, s: 140 }
  ];
  chipOutlines.forEach((co) => {
    const boxGeo = new THREE.BoxGeometry(co.s, co.s, 2);
    const boxMesh = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), new THREE.LineBasicMaterial({
      color: GREY_TEAL,
      transparent: true,
      opacity: 0.22
    }));
    boxMesh.position.set(co.x, co.y, -210);
    pcbBgGroup.add(boxMesh);
  });

  scene.add(pcbBgGroup);

  // -------------------------------------------------------------
  // RESPONSIVE LAYOUT & INTERACTIVE TRACKING
  // -------------------------------------------------------------
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    layoutModels();
  });

  function layoutModels() {
    const w = window.innerWidth;
    const isMobile = w < 768;
    const isTablet = w >= 768 && w < 1100;

    if (isMobile) {
      // Mobile: scale down and position with comfortable lateral margins
      droneGroup.scale.setScalar(0.72);
      pcbGroup.scale.setScalar(0.68);
      chipGroup.scale.setScalar(0.70);
      robotGroup.scale.setScalar(0.70);

      droneGroup.position.set(130, 240, -120);
      pcbGroup.position.set(-130, -180, -140);
      chipGroup.position.set(120, -580, -120);
      robotGroup.position.set(-110, -980, -130);
    } else if (isTablet) {
      droneGroup.scale.setScalar(0.85);
      pcbGroup.scale.setScalar(0.82);
      chipGroup.scale.setScalar(0.85);
      robotGroup.scale.setScalar(0.85);

      droneGroup.position.set(320, 220, -60);
      pcbGroup.position.set(-320, -220, -80);
      chipGroup.position.set(300, -680, -70);
      robotGroup.position.set(-280, -1140, -80);
    } else {
      // Desktop: place on right / left borders so they NEVER cover central text or intro photo
      droneGroup.scale.setScalar(1.0);
      pcbGroup.scale.setScalar(0.95);
      chipGroup.scale.setScalar(1.0);
      robotGroup.scale.setScalar(0.95);

      // Intro photo is on right (x ~ 200..600 on desktop), so drone sits on top-left or high right margin
      droneGroup.position.set(-540, 280, 0);
      pcbGroup.position.set(560, -260, -40);
      chipGroup.position.set(-520, -820, -30);
      robotGroup.position.set(540, -1360, -40);
    }
  }

  layoutModels();

  // Scroll tracking to softly translate elements with page scroll
  let scrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  }, { passive: true });

  // -------------------------------------------------------------
  // RENDER ANIMATION LOOP (60 FPS)
  // -------------------------------------------------------------
  let lastTime = performance.now();

  function animate() {
    requestAnimationFrame(animate);

    const now = performance.now();
    const dt = (now - lastTime) * 0.001;
    lastTime = now;
    const time = now * 0.001;

    // Smooth cursor damping
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Fast spinning drone rotors
    rotors.forEach((rotor, idx) => {
      const dir = (idx % 2 === 0) ? 1 : -1;
      rotor.rotation.y += dir * 28.0 * dt;
    });

    // Drone gentle hovering motion & pitch tilt
    const droneHover = Math.sin(time * 1.8) * 14.0;
    droneGroup.rotation.y = Math.sin(time * 0.7) * 0.35 + mouseX * 0.45;
    droneGroup.rotation.x = 0.15 + Math.cos(time * 1.2) * 0.08 - mouseY * 0.25;
    droneGroup.rotation.z = -mouseX * 0.25;
    droneGroup.position.y += (droneHover - (droneGroup.position.y - (window.innerWidth < 768 ? 240 : window.innerWidth < 1100 ? 220 : 280))) * 0.08;

    // Circuit Board (PCB) elegant 3D tilt & slow rotation
    pcbGroup.rotation.y = time * 0.32 + mouseX * 0.35;
    pcbGroup.rotation.x = Math.sin(time * 0.45) * 0.2 - mouseY * 0.3;
    pcbGroup.position.y += Math.sin(time * 1.4 + 1.0) * 0.6;

    // Microchip processor slow spin & float
    chipGroup.rotation.y = time * 0.25 + mouseX * 0.3;
    chipGroup.rotation.x = time * 0.18 + mouseY * 0.3;
    chipGroup.rotation.z = Math.sin(time * 0.6) * 0.15;
    chipGroup.position.y += Math.sin(time * 1.5 + 2.0) * 0.7;

    // Small Robot floating & sensor head tracking
    robotGroup.rotation.y = Math.sin(time * 0.5) * 0.35 + mouseX * 0.3;
    robotGroup.position.y += Math.sin(time * 1.2 + 3.0) * 0.6;
    headGroup.rotation.y = mouseX * 0.65;
    headGroup.rotation.x = -mouseY * 0.35;

    // Animate energy pulses along PCB traces
    const posAttr = pulseGeo.attributes.position;
    for (let p = 0; p < pulseCount; p++) {
      const st = pulseStates[p];
      st.progress += st.speed;
      if (st.progress >= 1.0) {
        st.progress = 0.0;
        st.trackIdx = Math.floor(Math.random() * pulseTracks.length);
      }
      const track = pulseTracks[st.trackIdx];
      // 3-segment polyline interpolation
      const segT = st.progress * 3.0;
      let segIdx = Math.floor(segT);
      if (segIdx > 2) segIdx = 2;
      const subT = segT - segIdx;
      const pStart = track[segIdx];
      const pEnd = track[segIdx + 1];

      const px = pStart.x + (pEnd.x - pStart.x) * subT;
      const py = pStart.y + (pEnd.y - pStart.y) * subT;
      const pz = pStart.z + (pEnd.z - pStart.z) * subT;

      posAttr.setXYZ(p, px, py, pz);
    }
    posAttr.needsUpdate = true;

    // Soft parallax scroll integration
    camera.position.y = -scrollY * 0.65;

    renderer.render(scene, camera);
  }

  animate();

  // Clean disposal
  return {
    dispose: () => {
      renderer.dispose();
      scene.clear();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    }
  };
}
