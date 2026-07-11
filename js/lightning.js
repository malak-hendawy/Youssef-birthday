/**
 * Lightning Effects — cinematic flash and bolt animations
 */
const LightningFX = (() => {
  let overlay;

  function init() {
    overlay = document.getElementById('lightning-overlay');
    if (!overlay) return;

    setInterval(randomFlash, 8000 + Math.random() * 12000);
  }

  function randomFlash() {
    if (Math.random() > 0.4) triggerFlash();
  }

  function triggerFlash(intensity = 1) {
    if (!overlay) return;

    const flash = document.createElement('div');
    flash.className = 'lightning-flash';
    flash.style.setProperty('--lx', `${20 + Math.random() * 60}%`);
    flash.style.setProperty('--ly', `${10 + Math.random() * 40}%`);
    overlay.appendChild(flash);

    gsap.timeline()
      .to(flash, { opacity: intensity * 0.6, duration: 0.05 })
      .to(flash, { opacity: 0, duration: 0.1 })
      .to(flash, { opacity: intensity * 0.3, duration: 0.05 })
      .to(flash, { opacity: 0, duration: 0.3, onComplete: () => flash.remove() });

    if (intensity > 0.5) createBolt();
  }

  function createBolt() {
    const bolt = document.createElement('div');
    bolt.className = 'lightning-bolt';
    const x = 20 + Math.random() * 60;
    bolt.style.left = `${x}%`;
    bolt.style.top = '0';
    bolt.style.height = `${30 + Math.random() * 40}%`;
    bolt.style.transform = `rotate(${-15 + Math.random() * 30}deg)`;
    overlay.appendChild(bolt);

    gsap.timeline()
      .to(bolt, { opacity: 1, duration: 0.05 })
      .to(bolt, { opacity: 0, duration: 0.2, onComplete: () => bolt.remove() });
  }

  function successBurst() {
    triggerFlash(1.5);
    setTimeout(() => triggerFlash(0.8), 200);
  }

  return { init, triggerFlash, successBurst };
})();
