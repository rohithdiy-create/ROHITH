import Lenis from 'lenis';
import { initIntroScene } from './introScene.js';
import { initCyberVioletScene } from './cyberVioletScene.js';
import { initTiltGlass } from './tiltGlass.js';

// 1. Procedural Film Grain Overlay (Light Film Grain as Specified)
(function initGrain() {
  const canvas = document.getElementById('grain-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function renderNoise() {
    const w = canvas.width, h = canvas.height;
    if (w > 0 && h > 0) {
      const imgData = ctx.createImageData(w, h);
      const buffer = new Uint32Array(imgData.data.buffer);
      const len = buffer.length;
      for (let i = 0; i < len; i++) {
        if (Math.random() < 0.16) {
          const gray = Math.floor(Math.random() * 255);
          buffer[i] = (255 << 24) | (gray << 16) | (gray << 8) | gray;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }
    requestAnimationFrame(renderNoise);
  }
  renderNoise();
})();

// 2. Preloader: Dark Violet Ring Showing Only the Real Download Percentage
const preloader = document.getElementById('preloader');
const preloaderBar = document.getElementById('preloader-bar');
const preloaderNum = document.getElementById('preloader-num');
const circumference = 2 * Math.PI * 90; // 565.48

function updatePreloader(pct) {
  const offset = circumference - (pct / 100) * circumference;
  if (preloaderBar) preloaderBar.style.strokeDashoffset = offset;
  if (preloaderNum) preloaderNum.textContent = pct;
}

// 3. Initialize Lenis Smooth Scroll
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: 'vertical',
  smoothWheel: true,
});
window.lenis = lenis;

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Navigation Smooth Anchor Travel with Eased Scroll
document.querySelectorAll('.glass-nav a').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = anchor.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    }
  });
});

// 4. Initialize Intro 3D Dot Matrix Scene (78k dots, orthographic camera, 4.5s swirl, sweep, reveal)
const introController = initIntroScene({
  containerId: 'intro-canvas-container',
  dotsUrl: '/dots.bin',
  photoCutoutUrl: '/photo-cutout.png',
  onProgress: (pct) => {
    updatePreloader(pct);
  },
  onLoaded: () => {
    updatePreloader(100);
    setTimeout(() => {
      if (preloader) preloader.classList.add('fade-out');
    }, 450);
  },
  onDotsRevealed: () => {
    // Animate in name "Rohith K" & title after sweep completes
    const introTypography = document.getElementById('intro-typography');
    if (introTypography) {
      introTypography.classList.add('revealed');
    }
  }
});

// 5. Wire up Reveal Button: "Reveal" toggles to "Back to dots"
const revealBtn = document.getElementById('reveal-toggle-btn');
const revealLabel = document.getElementById('reveal-btn-label');

if (revealBtn && introController) {
  revealBtn.addEventListener('click', () => {
    const isNowRevealed = introController.toggleReveal();
    if (revealLabel) {
      revealLabel.textContent = isNowRevealed ? 'Back to dots' : 'Reveal';
    }
  });
}

// 6. Initialize Background 3D Cyber Violet Scene (Game Controller, Drone, Microchip, Particles)
initCyberVioletScene('cyber-violet-canvas-container');

// 7. Initialize Pure Transparent 3D Glass Tilt & Organic Floating
initTiltGlass();
