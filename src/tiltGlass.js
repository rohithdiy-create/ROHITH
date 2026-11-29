export function initTiltGlass() {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isReducedMotion) return;

  const cards = document.querySelectorAll('.liquid-glass-card, .skill-glass-chip, .contact-card-link');

  cards.forEach((card, index) => {
    let bounds;
    let currentRotateX = 0, currentRotateY = 0;
    let targetRotateX = 0, targetRotateY = 0;
    let isHovered = false;

    // Subtle individual float phase for gentle organic floating
    const floatPhase = index * 0.75;

    function onMouseEnter() {
      isHovered = true;
      bounds = card.getBoundingClientRect();
    }

    function onMouseMove(e) {
      if (!bounds) bounds = card.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;

      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;

      // Max tilt: ~7deg for chips, ~10deg for cards
      const maxTilt = card.classList.contains('skill-glass-chip') ? 7 : 10;

      targetRotateY = ((x - centerX) / centerX) * maxTilt;
      targetRotateX = -((y - centerY) / centerY) * maxTilt;
    }

    function onMouseLeave() {
      isHovered = false;
      targetRotateX = 0;
      targetRotateY = 0;
    }

    card.addEventListener('mouseenter', onMouseEnter);
    card.addEventListener('mousemove', onMouseMove);
    card.addEventListener('mouseleave', onMouseLeave);

    // Smooth frame update loop
    function updateTilt() {
      currentRotateX += (targetRotateX - currentRotateX) * 0.08;
      currentRotateY += (targetRotateY - currentRotateY) * 0.08;

      const time = performance.now() * 0.0014;
      // Gentle floating motion (amplitude ~3.5px)
      const floatY = Math.sin(time + floatPhase) * 3.5;

      if (isHovered) {
        card.style.transform = `perspective(1000px) translateY(${floatY - 3}px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg) translateZ(10px)`;
      } else {
        card.style.transform = `perspective(1000px) translateY(${floatY}px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg) translateZ(0px)`;
      }

      requestAnimationFrame(updateTilt);
    }

    updateTilt();
  });
}
