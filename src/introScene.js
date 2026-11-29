import * as THREE from 'three';

/**
 * INTRO SCENE: 3D BUST DOT MATRIX & CUT-OUT PHOTO REVEAL
 * Theme: Cyber Violet Maker (#0A0612, #170F2B, #8B5CF6, #EC4899, #22D3EE, #F3EEFF, #A79BC4)
 * - 78,000 dots with Poisson-disk spacing on sculpted bust
 * - Orthographic camera, dots at rest sit exactly on photo (+12% larger than fit-to-height)
 * - Preloader: dark violet ring with real download percentage only
 * - 4-5s 3D particle swirl / dissolve into place, then 1 band of light sweeps down
 * - Dots in violet family: electric violet core (#8B5CF6) with faint hot-pink (#EC4899) and cyan (#22D3EE) sparks
 * - Head turns up to 30 deg toward cursor, shoulders following slightly, idle drift before first move
 * - Behind bust: grey floor/shape fading into background as it goes down, dimmed behind bust
 * - Reveal: eases forward, 3.6s sweep top-to-bottom, grid of tiny circles growing until they join
 * - Banner/glow turns violet fading to near-black in step with band
 * - After reveal: photo completely still (no tracking, no cursor light), button becomes "Back to dots"
 * - Intro rules: "Rohith K" & "Aircraft Maintenance Science Student" in glass style, NOTHING overlaps photo.
 */

export function initIntroScene({
  containerId,
  dotsUrl,
  photoCutoutUrl,
  onProgress,
  onLoaded,
  onDotsRevealed
}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const width = window.innerWidth;
  const height = window.innerHeight;

  const scene = new THREE.Scene();

  let dotPoints = null, dotGeometry = null, dotMaterial = null;
  let photoMesh = null, photoMaterial = null;
  let dustPoints = null;

  const photoW = 1679.0;
  const photoH = 937.0;
  const zoomFactor = 1.12; // 12% larger than fit-to-height as specified

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -5000, 5000);
  camera.position.z = 1000;

  function updateCameraFrustum() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const screenAspect = w / h;

    let viewH, viewW, subjectCenterX, subjectCenterY;

    if (screenAspect >= 1.25) {
      // Desktop / Laptop: orthographic height with 12% zoom factor
      viewH = photoH / zoomFactor;
      viewW = viewH * screenAspect;
      // Position Rohith comfortably on right half so text on left NEVER overlaps face/body
      subjectCenterX = (1170.0 - photoW / 2.0) * 0.62;
      subjectCenterY = 88.0; // Clearance below top navbar
    } else if (screenAspect >= 0.7) {
      // Tablet portrait: elevate bust so name, title and button never overlap
      viewW = 1180.0;
      viewH = viewW / screenAspect;
      subjectCenterX = (1170.0 - photoW / 2.0) * 0.45;
      subjectCenterY = -150.0;
    } else {
      // Mobile portrait: position bust higher up so name, title and button never overlap
      viewW = 1080.0;
      viewH = viewW / screenAspect;
      subjectCenterX = (1170.0 - photoW / 2.0);
      subjectCenterY = -180.0;
    }

    camera.left = -viewW / 2.0 + subjectCenterX;
    camera.right = viewW / 2.0 + subjectCenterX;
    camera.top = viewH / 2.0 + subjectCenterY;
    camera.bottom = -viewH / 2.0 + subjectCenterY;
    camera.updateProjectionMatrix();

    if (dotMaterial && dotMaterial.uniforms.uViewportWidth) {
      dotMaterial.uniforms.uViewportWidth.value = w;
    }
  }

  updateCameraFrustum();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x0A0612, 0.0);
  container.appendChild(renderer.domElement);

  window.addEventListener('resize', () => {
    updateCameraFrustum();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Scroll Scoping: Smoothly fade out intro container so photo NEVER appears outside Page 1
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 10) {
      container.style.opacity = Math.max(0, 1.0 - y / 320);
      container.style.pointerEvents = y > 200 ? 'none' : 'auto';
    } else {
      container.style.opacity = '1.0';
      container.style.pointerEvents = 'auto';
    }
  }, { passive: true });

  // -------------------------------------------------------------
  // BEHIND THE BUST: GREY FLOOR / SHAPE FADING INTO BACKGROUND AS
  // IT GOES DOWN, DIMMED WHERE IT SITS BEHIND THE BUST
  // -------------------------------------------------------------
  const floorGroup = new THREE.Group();
  const bustCenterX = 340.0;
  const bustCenterY = 140.0;

  // Grey floor geometry (curved stage plane behind bust)
  const floorGeo = new THREE.PlaneGeometry(photoW * 1.8, photoH * 1.4, 48, 32);
  const floorMat = new THREE.ShaderMaterial({
    uniforms: {
      uBustCenter: { value: new THREE.Vector2(bustCenterX, bustCenterY) }
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 uBustCenter;
      varying vec3 vPos;
      void main() {
        // Fades into background as it goes down
        float fadeDown = smoothstep(-600.0, 150.0, vPos.y);

        // Dimmed directly where it sits behind the bust
        float distToBust = length(vPos.xy - uBustCenter);
        float bustDim = smoothstep(120.0, 480.0, distToBust) * 0.75 + 0.25;

        // Soft grey-violet floor tone (#3D3254)
        vec3 floorColor = vec3(0.24, 0.20, 0.33);
        float alpha = fadeDown * bustDim * 0.28;
        gl_FragColor = vec4(floorColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  });

  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(0, -60, -90);
  floorGroup.add(floorMesh);
  scene.add(floorGroup);

  // Interaction State
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, hasMoved: false };
  let isRevealed = false;
  let revealProgress = 0.0;
  let revealStartTime = null;
  const revealDuration = 3600; // 3.6 seconds as specified

  let introProgress = 0.0;
  let introStartTime = null;
  let introActive = false;
  const introDuration = 4500.0; // 4.5 seconds grand swirling 3D dissolve into place

  let initialSweep = -0.3;
  let initialSweepStartTime = null;
  let animationFrameId = null;

  function loadBinaryDots(url) {
    return new Promise((resolve, reject) => {
      if (window.__EMBEDDED_DOTS__) {
        if (onProgress) onProgress(60);
        resolve(window.__EMBEDDED_DOTS__);
        return;
      }
      if (typeof url === 'string' && url.startsWith('data:')) {
        if (onProgress) onProgress(30);
        const base64 = url.split(',')[1];
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        if (onProgress) onProgress(60);
        resolve(bytes.buffer);
        return;
      }
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'arraybuffer';
      xhr.onprogress = (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded / e.total) * 60);
          if (onProgress) onProgress(pct);
        }
      };
      xhr.onload = () => {
        if (xhr.status === 200) {
          resolve(xhr.response);
        } else {
          reject(new Error(`Failed to load dots binary: ${xhr.status}`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error loading dots'));
      xhr.send();
    });
  }

  function loadPhoto(url) {
    return new Promise((resolve, reject) => {
      const textureLoader = new THREE.TextureLoader();
      const actualUrl = (window.__EMBEDDED_PHOTO__) ? window.__EMBEDDED_PHOTO__ : url;
      textureLoader.load(
        actualUrl,
        (texture) => {
          texture.generateMipmaps = true;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          if (onProgress) onProgress(100);
          resolve(texture);
        },
        (e) => {
          if (e.lengthComputable) {
            const pct = 60 + Math.round((e.loaded / e.total) * 40);
            if (onProgress) onProgress(pct);
          }
        },
        (err) => reject(err)
      );
    });
  }

  // Load real assets
  Promise.all([loadBinaryDots(dotsUrl), loadPhoto(photoCutoutUrl)])
    .then(([buffer, texture]) => {
      setupSceneObjects(buffer, texture);
      if (onLoaded) onLoaded();
    })
    .catch((err) => {
      console.error('Asset load error:', err);
    });

  function setupSceneObjects(buffer, photoTex) {
    const floatData = new Float32Array(buffer);
    const numDots = Math.floor(floatData.length / 8);

    const positions = new Float32Array(numDots * 3);
    const ringPositions = new Float32Array(numDots * 3);
    const normals = new Float32Array(numDots * 3);
    const rands = new Float32Array(numDots);
    const brightnesses = new Float32Array(numDots);
    const uvs = new Float32Array(numDots * 2);

    const zCenter = 215.0;

    for (let i = 0; i < numDots; i++) {
      const idx = i * 8;
      const rawX = floatData[idx + 0];
      const rawY = floatData[idx + 1];
      const rawZ = floatData[idx + 2];
      const nx = floatData[idx + 3];
      const ny = floatData[idx + 4];
      const nz = floatData[idx + 5];
      const rand = floatData[idx + 6];
      const bright = floatData[idx + 7];

      const wx = rawX - photoW / 2.0;
      const wy = (photoH / 2.0) - rawY;
      const wz = (rawZ - zCenter) * 1.05;

      positions[i * 3 + 0] = wx;
      positions[i * 3 + 1] = wy;
      positions[i * 3 + 2] = wz;

      // Initial ring positions corresponding to dark violet preloader ring
      const angle = (i / numDots) * Math.PI * 2.0 + (rand - 0.5) * 0.35;
      const ringRadius = 145.0 + (rand - 0.5) * 16.0;
      ringPositions[i * 3 + 0] = Math.cos(angle) * ringRadius;
      ringPositions[i * 3 + 1] = Math.sin(angle) * ringRadius;
      ringPositions[i * 3 + 2] = (rand - 0.5) * 20.0;

      normals[i * 3 + 0] = nx;
      normals[i * 3 + 1] = -ny;
      normals[i * 3 + 2] = nz;

      rands[i] = rand;
      brightnesses[i] = bright;

      uvs[i * 2 + 0] = rawX / photoW;
      uvs[i * 2 + 1] = 1.0 - (rawY / photoH);
    }

    dotGeometry = new THREE.BufferGeometry();
    dotGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dotGeometry.setAttribute('aRingPos', new THREE.BufferAttribute(ringPositions, 3));
    dotGeometry.setAttribute('aNormal', new THREE.BufferAttribute(normals, 3));
    dotGeometry.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));
    dotGeometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1));
    dotGeometry.setAttribute('aUv', new THREE.BufferAttribute(uvs, 2));

    // CUSTOM GLSL SHADER: CYBER VIOLET MAKER
    // Soft round dots, varying size, additive blending
    // Violet family: electric violet core (#8B5CF6) with faint hot-pink (#EC4899) and cyan (#22D3EE) sparks
    // Mostly even shading plus key light and rim, cursor light, sweep light
    dotMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uViewportWidth: { value: window.innerWidth },
        uPhotoTex: { value: photoTex },
        uIntroProgress: { value: 0.0 },
        uInitialSweep: { value: -0.5 },
        uRevealProgress: { value: 0.0 },
        uHeadRotation: { value: new THREE.Vector2(0, 0) },
        uCursorPos: { value: new THREE.Vector2(9999, 9999) }
      },
      vertexShader: `
        attribute vec3 aRingPos;
        attribute vec3 aNormal;
        attribute float aRand;
        attribute float aBrightness;
        attribute vec2 aUv;

        uniform float uTime;
        uniform float uViewportWidth;
        uniform float uIntroProgress;
        uniform float uInitialSweep;
        uniform float uRevealProgress;
        uniform vec2 uHeadRotation;
        uniform vec2 uCursorPos;

        varying vec3 vNormal;
        varying vec2 vUv;
        varying float vRand;
        varying float vBrightness;
        varying float vSweepLight;
        varying float vCursorLight;
        varying float vRevealFade;
        varying vec3 vWorldPos;

        vec3 rotateHead(vec3 p, vec2 rot) {
          vec3 pivot = vec3(340.0, 140.0, 0.0);
          vec3 rel = p - pivot;

          float relY = p.y;
          float influence = 0.0;
          if (relY > 60.0) {
            influence = 1.0;
          } else if (relY > -140.0) {
            influence = smoothstep(-140.0, 60.0, relY) * 0.8 + 0.2;
          } else if (relY > -340.0) {
            influence = smoothstep(-340.0, -140.0, relY) * 0.2;
          }

          rot *= (1.0 - uRevealProgress);
          rot *= influence;

          float cy = cos(rot.x), sy = sin(rot.x);
          mat3 rotY = mat3(
            cy, 0.0, sy,
            0.0, 1.0, 0.0,
            -sy, 0.0, cy
          );

          float cx = cos(rot.y), sx = sin(rot.y);
          mat3 rotX = mat3(
            1.0, 0.0, 0.0,
            0.0, cx, -sx,
            0.0, sx, cx
          );

          return pivot + rotX * (rotY * rel);
        }

        void main() {
          vUv = aUv;
          vRand = aRand;
          vBrightness = aBrightness;

          // Grand 4-5s Swirling 3D vortex motion from ring to silhouette
          float dotIntro = clamp((uIntroProgress - aRand * 0.22) / 0.78, 0.0, 1.0);
          float easeIntro = 1.0 - pow(1.0 - dotIntro, 3.2);

          vec3 baseP = mix(aRingPos, position, easeIntro);

          // Add 3D vortex swirl when in transit
          if (easeIntro < 0.999) {
            float swirlFactor = (1.0 - easeIntro);
            float swirlAngle = swirlFactor * 3.14159 * 2.2 * (aRand > 0.5 ? 1.0 : -1.0);
            float sCos = cos(swirlAngle);
            float sSin = sin(swirlAngle);
            vec3 center = vec3(120.0, 50.0, 0.0);
            vec3 d = baseP - center;
            vec3 swirled = vec3(
              d.x * sCos - d.y * sSin,
              d.x * sSin + d.y * sCos,
              d.z + sin(swirlFactor * 3.14159) * (aRand - 0.5) * 380.0
            );
            baseP = mix(baseP, center + swirled, swirlFactor * 0.82);
          }

          vec3 currentP = rotateHead(baseP, uHeadRotation);

          float normY = 1.0 - aUv.y;
          float sweepY = mix(-0.15, 1.15, uRevealProgress);

          // Above sweep band, dots flatten onto photo plane
          float flattenFactor = clamp((sweepY - normY) * 4.0, 0.0, 1.0);
          currentP.z = mix(currentP.z, 0.0, flattenFactor);

          vWorldPos = currentP;

          // Single initial light sweep after fly-in
          float initialSweepY = uInitialSweep;
          float initialDist = abs(normY - initialSweepY);
          vSweepLight = exp(-pow(initialDist * 14.0, 2.0));

          // Cursor interactive light brightening near side
          float cursorDist = length(currentP.xy - uCursorPos);
          vCursorLight = exp(-pow(cursorDist / 420.0, 2.0)) * (1.0 - uRevealProgress);

          // Reveal fade
          vRevealFade = 1.0 - clamp((sweepY - normY) * 3.5, 0.0, 1.0);

          vNormal = aNormal;

          // Responsive point size scaling (soft, round, varying in size)
          float pointScale = clamp(uViewportWidth / 1440.0, 0.42, 1.0);
          float baseSize = (4.4 + aRand * 3.4) * pointScale;
          baseSize *= (0.85 + aBrightness * 0.4 + vSweepLight * 0.5);

          gl_PointSize = baseSize * (1.0 + 0.14 * sin(uTime * 2.0 + aRand * 6.28));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(currentP, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uPhotoTex;
        uniform float uRevealProgress;
        uniform float uTime;

        varying vec3 vNormal;
        varying vec2 vUv;
        varying float vRand;
        varying float vBrightness;
        varying float vSweepLight;
        varying float vCursorLight;
        varying float vRevealFade;
        varying vec3 vWorldPos;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float distSq = dot(coord, coord);
          if (distSq > 0.25) discard;

          // Soft round dot profile
          float alpha = exp(-distSq * 9.5);

          // CYBER VIOLET MAKER PALETTE:
          // Electric violet core: vec3(0.545, 0.361, 0.965) (#8B5CF6)
          // Hot pink sparks: vec3(0.925, 0.282, 0.600) (#EC4899)
          // Cyan sparks: vec3(0.133, 0.827, 0.933) (#22D3EE)
          // Deep violet-black base: vec3(0.04, 0.02, 0.07) (#0A0612)
          vec3 deepBase = vec3(0.04, 0.02, 0.07);
          vec3 electricViolet = vec3(0.545, 0.361, 0.965);
          vec3 hotPink = vec3(0.925, 0.282, 0.600);
          vec3 cyan = vec3(0.133, 0.827, 0.933);

          // Subtly inject hot-pink and cyan sparks using pseudo-random aRand
          vec3 coreTone = electricViolet;
          if (vRand > 0.88) {
            coreTone = mix(electricViolet, hotPink, 0.75);
          } else if (vRand < 0.12) {
            coreTone = mix(electricViolet, cyan, 0.70);
          }

          // Mostly even shading plus key light and rim
          vec3 keyDir = normalize(vec3(0.45, 0.6, 0.65));
          float key = max(0.0, dot(vNormal, keyDir));
          float rim = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.2);

          // Cyan/violet rim light highlight
          vec3 rimLight = cyan * pow(max(0.0, dot(vNormal, vec3(-0.8, 0.2, 0.4))), 3.0) * 0.55;

          float shade = 0.48 + 0.52 * key + 0.35 * rim;
          vec3 dotColor = mix(deepBase, coreTone, vBrightness) * (1.6 * shade) + rimLight;

          // Cursor interactive lighting
          dotColor += cyan * (vCursorLight * 0.9);

          // Sweep light band in violet-white (#F3EEFF)
          dotColor += vec3(0.95, 0.93, 1.0) * (vSweepLight * 1.8);

          // Take photo colors as reveal band passes
          vec4 photoColor = texture2D(uPhotoTex, vUv);
          float normY = 1.0 - vUv.y;
          float sweepY = mix(-0.15, 1.15, uRevealProgress);

          float colorBlend = clamp((sweepY - normY) * 4.5, 0.0, 1.0);
          dotColor = mix(dotColor, photoColor.rgb * 1.25, colorBlend);

          float finalAlpha = alpha * vRevealFade;
          gl_FragColor = vec4(dotColor, finalAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    dotPoints = new THREE.Points(dotGeometry, dotMaterial);
    scene.add(dotPoints);

    // Photo mesh opening through a grid of tiny circles that grow until they join
    const planeGeo = new THREE.PlaneGeometry(photoW, photoH);
    photoMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: photoTex },
        uRevealProgress: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform float uRevealProgress;
        varying vec2 vUv;

        void main() {
          vec4 color = texture2D(uTexture, vUv);
          if (color.a < 0.01) discard;

          float normY = 1.0 - vUv.y;
          float sweepY = mix(-0.15, 1.15, uRevealProgress);

          vec2 gridCount = vec2(140.0, 78.0);
          vec2 gridUv = fract(vUv * gridCount) - 0.5;
          float circleDist = length(gridUv);

          float r = clamp((sweepY - normY) * 3.2, 0.0, 1.0);
          float radius = r * 0.74;

          float circleMask = smoothstep(radius + 0.04, radius - 0.04, circleDist);
          if (circleMask < 0.01) discard;

          // Reveal banner turns violet fading to near-black in step with band
          float edgeBand = exp(-pow((normY - sweepY) * 16.0, 2.0));
          vec3 violetColor = vec3(0.545, 0.361, 0.965);
          vec3 nearBlack = vec3(0.039, 0.024, 0.071);
          vec3 bannerColor = mix(violetColor, nearBlack, clamp((normY - sweepY) * 6.0, 0.0, 1.0));
          vec3 finalRGB = color.rgb + bannerColor * edgeBand * 0.85;

          gl_FragColor = vec4(finalRGB, color.a * circleMask);
        }
      `,
      transparent: true,
      depthWrite: false
    });

    photoMesh = new THREE.Mesh(planeGeo, photoMaterial);
    photoMesh.position.z = -5.0;
    scene.add(photoMesh);

    // Faint drifting dust particles in violet, pink, and cyan
    const dustCount = 420;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);

    const cV = new THREE.Color(0x8B5CF6);
    const cP = new THREE.Color(0xEC4899);
    const cC = new THREE.Color(0x22D3EE);

    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3 + 0] = (Math.random() - 0.5) * photoW * 1.5;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * photoH * 1.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 600.0;

      const r = Math.random();
      const col = r < 0.6 ? cV : (r < 0.82 ? cP : cC);
      dustColors[i * 3 + 0] = col.r;
      dustColors[i * 3 + 1] = col.g;
      dustColors[i * 3 + 2] = col.b;
    }

    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));

    const dustMat = new THREE.PointsMaterial({
      size: 2.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Start intro sequence: 4.5s swirling 3D motion, then 1 band of light sweeps down
    introActive = true;
    introStartTime = performance.now();

    setTimeout(() => {
      initialSweepStartTime = performance.now();
    }, 4500);

    setTimeout(() => {
      if (onDotsRevealed) onDotsRevealed();
    }, 6200);

    // Mouse listener
    window.addEventListener('mousemove', (e) => {
      mouse.hasMoved = true;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.targetX = nx;
      mouse.targetY = ny;

      const vector = new THREE.Vector3(nx, ny, 0).unproject(camera);
      dotMaterial.uniforms.uCursorPos.value.set(vector.x, vector.y);
    });

    animate(performance.now());
  }

  function toggleReveal() {
    isRevealed = !isRevealed;
    revealStartTime = performance.now();
    return isRevealed;
  }

  function animate(now) {
    animationFrameId = requestAnimationFrame(animate);

    const time = now * 0.001;
    if (dotMaterial) {
      dotMaterial.uniforms.uTime.value = time;
    }

    if (introActive && introStartTime) {
      const elapsed = now - introStartTime;
      introProgress = Math.min(1.0, elapsed / introDuration);
      if (dotMaterial) dotMaterial.uniforms.uIntroProgress.value = introProgress;
      if (introProgress >= 1.0) {
        introActive = false;
      }
    }

    if (initialSweepStartTime) {
      const elapsed = now - initialSweepStartTime;
      const sweepProgress = elapsed / 1600.0;
      if (sweepProgress <= 1.3) {
        initialSweep = -0.3 + sweepProgress * 1.5;
        if (dotMaterial) dotMaterial.uniforms.uInitialSweep.value = initialSweep;
      } else {
        initialSweep = -999.0;
        if (dotMaterial) dotMaterial.uniforms.uInitialSweep.value = initialSweep;
        initialSweepStartTime = null;
      }
    }

    if (revealStartTime !== null) {
      const elapsed = now - revealStartTime;
      const t = Math.min(1.0, elapsed / revealDuration);
      const easeT = t * t * (3.0 - 2.0 * t);

      if (isRevealed) {
        revealProgress = easeT;
      } else {
        revealProgress = 1.0 - easeT;
      }

      if (dotMaterial) dotMaterial.uniforms.uRevealProgress.value = revealProgress;
      if (photoMaterial) photoMaterial.uniforms.uRevealProgress.value = revealProgress;

      if (t >= 1.0) {
        revealStartTime = null;
      }
    }

    if (!isRevealed) {
      if (!mouse.hasMoved) {
        mouse.targetX = Math.sin(time * 0.65) * 0.18;
        mouse.targetY = Math.cos(time * 0.45) * 0.12;
      }

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      const maxRotX = 0.52; // ~30 degrees
      const maxRotY = 0.30;
      if (dotMaterial) {
        dotMaterial.uniforms.uHeadRotation.value.set(
          mouse.x * maxRotX,
          mouse.y * maxRotY
        );
      }
    } else {
      mouse.x += (0 - mouse.x) * 0.08;
      mouse.y += (0 - mouse.y) * 0.08;
      if (dotMaterial) {
        dotMaterial.uniforms.uHeadRotation.value.set(mouse.x, mouse.y);
        dotMaterial.uniforms.uCursorPos.value.set(9999, 9999);
      }
    }

    if (dustPoints) {
      const dPos = dustPoints.geometry.attributes.position.array;
      for (let i = 0; i < 420; i++) {
        dPos[i * 3 + 1] += 0.22;
        if (dPos[i * 3 + 1] > photoH * 0.75) {
          dPos[i * 3 + 1] = -photoH * 0.75;
        }
      }
      dustPoints.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    } else {
      animate(performance.now());
    }
  });

  return {
    toggleReveal,
    dispose: () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      renderer.dispose();
    }
  };
}
