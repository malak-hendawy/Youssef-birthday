/**
 * Audio Manager — background music, SFX, and CTF media priority
 * Priority: 1) CTF video  2) CTF audio  3) website background music
 */
const AudioManager = (() => {
  let muted = false;
  let volume = 0.7;
  const sounds = {};
  let bgMusic = null;
  let bgSuppressed = false;
  let activeCtfMedia = null;
  let introVideoActive = false;

  function encodePath(path) {
    return path.split('/').map((part) => encodeURIComponent(part)).join('/');
  }

  function getBgStartTime() {
    return SITE_CONFIG.audio.backgroundMusicStart ?? 0.12;
  }

  function applyBgStartTime() {
    if (!bgMusic) return;
    const start = getBgStartTime();
    const setStart = () => {
      if (bgMusic.duration && bgMusic.currentTime < start - 0.05) {
        bgMusic.currentTime = start;
      }
    };
    if (bgMusic.readyState >= 1) setStart();
    else bgMusic.addEventListener('loadedmetadata', setStart, { once: true });
  }

  function init() {
    bgMusic = document.getElementById('bg-music');
    if (bgMusic && SITE_CONFIG.audio.backgroundMusic) {
      bgMusic.src = encodePath(SITE_CONFIG.audio.backgroundMusic);
      bgMusic.volume = volume * 0.5;
      bgMusic.preload = 'auto';
      bgMusic.load();
      applyBgStartTime();

      bgMusic.addEventListener('play', () => {
        const start = getBgStartTime();
        if (bgMusic.currentTime < start - 0.05) {
          bgMusic.currentTime = start;
        }
      });
    }

    const soundPaths = SITE_CONFIG.audio.sounds;
    Object.entries(soundPaths).forEach(([key, path]) => {
      const audio = new Audio(encodePath(path));
      audio.preload = 'auto';
      audio.volume = volume;
      sounds[key] = audio;
    });

    setupControls();
    bindAutoplayUnlock();
    tryPlayBgMusic();
  }

  function bindAutoplayUnlock() {
    const unlock = () => {
      applyBgStartTime();
      if (!introVideoActive && !bgSuppressed) tryPlayBgMusic();
    };
    ['click', 'keydown', 'touchstart'].forEach((event) => {
      document.addEventListener(event, unlock, { passive: true });
    });
  }

  function setupControls() {
    const muteBtn = document.getElementById('mute-btn');
    const muteIcon = document.getElementById('mute-icon');
    const volumeSlider = document.getElementById('volume-slider');

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        muted = !muted;
        muteIcon.className = muted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
        if (bgMusic) bgMusic.muted = muted;
        if (activeCtfMedia) activeCtfMedia.muted = muted;
        play('click');
      });
    }

    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        volume = e.target.value / 100;
        if (bgMusic) bgMusic.volume = volume * 0.5;
        Object.values(sounds).forEach((s) => { s.volume = volume; });
        if (activeCtfMedia) activeCtfMedia.volume = volume;
      });
    }
  }

  function tryPlayBgMusic() {
    if (!bgMusic || muted || bgSuppressed || introVideoActive) return;
    applyBgStartTime();
    bgMusic.play().catch(() => {});
  }

  function playBgMusic() {
    if (!bgMusic || muted) return;
    applyBgStartTime();
    bgMusic.play().catch(() => {});
  }

  function pauseBgMusic() {
    if (bgMusic) bgMusic.pause();
  }

  function pauseBgForIntro() {
    introVideoActive = true;
    pauseBgMusic();
  }

  function resumeAfterIntro() {
    introVideoActive = false;
    if (!bgSuppressed) tryPlayBgMusic();
  }

  function onCtfMediaStart(element, type) {
    if (!element) return;
    activeCtfMedia = element;
    bgSuppressed = true;
    pauseBgMusic();

    if (type === 'video') {
      element.muted = muted;
      element.volume = volume;
    } else {
      element.volume = volume;
      element.muted = muted;
    }
  }

  function onCtfMediaEnd(element) {
    if (activeCtfMedia === element) activeCtfMedia = null;
    bgSuppressed = false;
    if (!introVideoActive) tryPlayBgMusic();
  }

  function releaseCtfMedia() {
    activeCtfMedia = null;
    bgSuppressed = false;
    if (!introVideoActive) tryPlayBgMusic();
  }

  function play(name) {
    if (muted || !sounds[name]) return;
    const clone = sounds[name].cloneNode();
    clone.volume = volume;
    clone.play().catch(() => {});
  }

  function stopBgMusic() {
    pauseBgMusic();
  }

  function encodeMediaPath(path) {
    return encodePath(path);
  }

  return {
    init,
    play,
    playBgMusic,
    stopBgMusic,
    pauseBgForIntro,
    resumeAfterIntro,
    onCtfMediaStart,
    onCtfMediaEnd,
    releaseCtfMedia,
    encodeMediaPath,
  };
})();
