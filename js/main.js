/**
 * Main Application
 *
 * 1. Announcement (no scroll to rest of site)
 * 2. Start Mission → Auth
 * 3. Correct answer → Years home (tabs + timeline ∞ + countdown)
 * 4. Press 2026 → intro video → full mission (message, CTF archive, truth)
 * 5. Back → years home
 */
document.addEventListener('DOMContentLoaded', () => {
  initLenis();
  initConfig();
  initPersonalMessage();
  initModules();
  initMissionFlow();
});

let lenisInstance = null;
let videoEndedHandled = false;
let videoContext = 'year';

function initLenis() {
  lenisInstance = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
  });

  lenisInstance.on('scroll', ({ scroll }) => {
    ScrollTrigger.update();
    const bar = document.getElementById('scroll-progress-bar');
    if (bar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scroll / docHeight) * 100 : 0;
      bar.style.width = `${progress}%`;
    }
  });

  gsap.ticker.add((time) => {
    lenisInstance.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  ScrollController.init(lenisInstance);
}

function initConfig() {
  const nameEl = document.getElementById('recipient-name');
  if (nameEl) nameEl.textContent = SITE_CONFIG.recipientName;
  document.title = `Agent ${capitalize(SITE_CONFIG.agentNickname)} — Birthday Mission`;
}

function initPersonalMessage() {
  const greeting = document.getElementById('message-greeting');
  const body = document.getElementById('message-body');
  const signature = document.getElementById('message-signature');

  if (greeting) greeting.textContent = PERSONAL_MESSAGE.greeting;
  if (body) {
    body.innerHTML = PERSONAL_MESSAGE.paragraphs.map((p) => `<p>${p}</p>`).join('');
  }
  if (signature) {
    signature.textContent = `${PERSONAL_MESSAGE.signature} ${PERSONAL_MESSAGE.signatureEmoji}`;
  }

  initFinalMessageContent();
}

function initFinalMessageContent() {
  const greeting = document.getElementById('final-message-greeting');
  const body = document.getElementById('final-message-body');
  const signature = document.getElementById('final-message-signature');
  if (!greeting || typeof FINAL_MESSAGE === 'undefined') return;

  greeting.textContent = FINAL_MESSAGE.greeting;
  body.innerHTML = FINAL_MESSAGE.paragraphs.map((p) => `<p>${p}</p>`).join('');
  signature.textContent = `${FINAL_MESSAGE.signature} ${FINAL_MESSAGE.signatureEmoji}`;
}

function initModules() {
  ParticleSystem.init();
  LightningFX.init();
  AudioManager.init();
  AuthModule.init();
  CTFModule.init();
  YearsHub.init();
  TimelineModule.init();
  VaultModule.init();
  Animations.init();
  initFullscreenVideo();
}

function initMissionFlow() {
  const startBtn = document.getElementById('start-mission-btn');
  if (startBtn) {
    startBtn.disabled = false;
    startBtn.addEventListener('click', startMission);
  }
}

/** Announcement → Auth (no intro video on this path) */
function startMission() {
  AudioManager.play('click');
  const welcome = document.getElementById('welcome');
  const startBtn = document.getElementById('start-mission-btn');
  if (startBtn) startBtn.disabled = true;

  gsap.to(welcome, {
    opacity: 0,
    duration: 0.85,
    ease: 'power2.inOut',
    onComplete: () => {
      welcome.classList.add('hidden');
      welcome.classList.remove('welcome-stage-scroll');
      revealAuth();
    },
  });
}

function revealAuth() {
  ScrollController.setStage(ScrollController.STAGES.AUTH);

  const auth = document.getElementById('auth');
  if (!auth) return;

  auth.classList.remove('hidden-section', 'hidden');
  auth.classList.add('revealed', 'auth-stage-active');
  auth.style.display = '';
  gsap.fromTo(auth, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' });

  setTimeout(() => document.getElementById('auth-input')?.focus(), 450);
}

function onAuthSuccess() {
  const auth = document.getElementById('auth');

  gsap.to(auth, {
    opacity: 0,
    duration: 0.85,
    delay: 1.2,
    ease: 'power2.inOut',
    onComplete: () => {
      auth.classList.remove('auth-stage-active');
      auth.classList.add('hidden');
      enterYearsHub();
    },
  });
}

async function enterYearsHub() {
  document.body.classList.add('authenticated');
  document.body.classList.remove('year-chapter-open', 'year-mission-active');
  YearsHub.closeYear();

  ScrollController.enableFreeScroll();
  ScrollController.revealHub();

  document.getElementById('welcome')?.classList.add('hidden');
  document.getElementById('auth')?.classList.add('hidden');

  window.scrollTo(0, 0);
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate: true });

  const hub = document.getElementById('years-hub');
  if (hub) {
    gsap.fromTo(hub, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' });
  }

  await delay(250);
  await ScrollController.scrollTo('#years-hub', { duration: 1 });
  AudioManager.playBgMusic();
}

/** Open 2026 → intro video → entire birthday mission */
async function enterYearChapter(yearId) {
  if (yearId !== 2026) return;

  AudioManager.play('click');
  YearsHub.openYear(2026, { scroll: false, silent: true });
  document.body.classList.add('year-mission-active', 'authenticated');

  AudioManager.pauseBgForIntro?.();
  videoContext = 'year';
  videoEndedHandled = false;
  ScrollController.setStage(ScrollController.STAGES.VIDEO);
  playFullscreenVideo();
}

function exitYearChapter() {
  videoEndedHandled = true;

  const video = document.getElementById('intro-video-fullscreen');
  const stage = document.getElementById('fullscreen-video-stage');
  if (video) {
    video.pause();
    video.currentTime = 0;
  }
  if (stage) {
    stage.classList.add('hidden');
    stage.setAttribute('aria-hidden', 'true');
  }

  ScrollController.exitCtfStage();
  document.body.classList.remove('year-mission-active', 'chrome-hidden');
  YearsHub.closeYear();

  ScrollController.enableFreeScroll();
  ScrollController.revealHub();
  AudioManager.resumeAfterIntro?.();
  AudioManager.playBgMusic();

  setTimeout(() => ScrollController.scrollTo('#years-hub', { duration: 1 }), 60);
}

function initFullscreenVideo() {
  const video = document.getElementById('intro-video-fullscreen');
  if (!video) return;

  if (SITE_CONFIG.video?.intro) {
    video.src = SITE_CONFIG.video.intro;
  }

  video.addEventListener('ended', onVideoEnded);
  video.addEventListener('error', () => {
    if (!videoEndedHandled) setTimeout(onVideoEnded, 1000);
  });
}

function playFullscreenVideo() {
  const stage = document.getElementById('fullscreen-video-stage');
  const video = document.getElementById('intro-video-fullscreen');
  if (!stage || !video) {
    onVideoEnded();
    return;
  }

  videoEndedHandled = false;
  stage.classList.remove('hidden');
  stage.setAttribute('aria-hidden', 'false');
  gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.65 });

  video.currentTime = 0;
  video.muted = false;

  const tryPlay = () => {
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {
        if (!videoEndedHandled) setTimeout(onVideoEnded, 1600);
      });
    });
  };

  if (video.readyState >= 2) {
    tryPlay();
  } else {
    video.addEventListener('loadeddata', tryPlay, { once: true });
    video.load();
  }
}

function onVideoEnded() {
  if (videoEndedHandled) return;
  videoEndedHandled = true;

  const stage = document.getElementById('fullscreen-video-stage');
  const video = document.getElementById('intro-video-fullscreen');
  if (video) video.pause();

  const finish = () => {
    if (stage) {
      stage.classList.add('hidden');
      stage.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('chrome-hidden');
    AudioManager.resumeAfterIntro?.();

    if (videoContext === 'year') {
      beginYearMissionAfterVideo();
    }
  };

  if (!stage || stage.classList.contains('hidden')) {
    finish();
    return;
  }

  gsap.to(stage, {
    opacity: 0,
    duration: 0.8,
    ease: 'power2.inOut',
    onComplete: finish,
  });
}

/** Full 2026 experience: message → all CTF archive (media) → truth */
async function beginYearMissionAfterVideo() {
  YearsHub.openYear(2026, { scroll: false, silent: true });
  document.body.classList.add('year-mission-active', 'authenticated', 'final-mission-complete');

  ScrollController.enableFreeScroll();
  revealFullYearExperience();
  AudioManager.playBgMusic();

  await delay(180);
  await ScrollController.scrollTo('#message', { duration: 1.25 });
}

function revealFullYearExperience() {
  // Entire mission content in order
  ['message', 'ctf', 'final-message'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden', 'hidden-section');
    el.classList.add('revealed');
    el.style.display = 'flex';
    el.style.removeProperty('opacity');
    el.removeAttribute('data-lenis-prevent');
  });

  // Hide interactive continue buttons — this is the completed archive view
  document.getElementById('message-continue-btn')?.classList.add('hidden');
  document.getElementById('final-message-continue-btn')?.classList.add('hidden');

  // Vault was a mid-mission gate — hide when showing the finished chapter
  document.getElementById('vault')?.classList.add('hidden');

  // Rebuild full CTF archive with answers, photos, videos, audio
  if (typeof CTFModule !== 'undefined') {
    if (typeof CTFModule.showArchive === 'function') {
      CTFModule.showArchive();
    }
    document.getElementById('ctf-archive')?.classList.remove('hidden');
    document.getElementById('ctf-container') && (document.getElementById('ctf-container').innerHTML = '');
  }

  const desc = document.querySelector('#ctf .section-desc');
  if (desc) desc.textContent = 'All missions solved — every memory, photo, and message';

  if (typeof VaultModule !== 'undefined') {
    VaultModule.updateVaultButtonState?.();
  }
}

function onCtfComplete() {
  ScrollController.exitCtfStage();
  ScrollController.enableFreeScroll();
  AudioManager.releaseCtfMedia();
  revealFullYearExperience();
  document.body.classList.add('year-mission-active', 'final-mission-complete');
  setTimeout(() => ScrollController.scrollTo('#final-message', { duration: 1.8 }), 400);
  AudioManager.playBgMusic();
}

function startFinalMission() {
  AudioManager.play('click');
  YearsHub.openYear(2026, { scroll: false, silent: true });
  CTFModule.startPhase2();
  ScrollController.enterCtfStage();
  window.dispatchEvent(new CustomEvent('flow:final-mission-started'));
}

async function onFinalCtfComplete() {
  ScrollController.exitCtfStage();
  AudioManager.releaseCtfMedia();
  document.body.classList.add('final-mission-complete', 'year-mission-active');
  YearsHub.openYear(2026, { scroll: false, silent: true });
  ScrollController.enableFreeScroll();
  revealFullYearExperience();
  await delay(200);
  await ScrollController.scrollTo('#final-message', { duration: 1.5 });
  AudioManager.playBgMusic();
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

window.MissionFlow = {
  onAuthSuccess,
  onCtfComplete,
  onFinalCtfComplete,
  startFinalMission,
  enterYearsHub,
  enterYearChapter,
  exitYearChapter,
};
