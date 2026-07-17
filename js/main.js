/**
 * Main Application — Welcome → Auth → Years Home → Year Mission
 *
 * Flow:
 * 1. Youssef announcement (welcome)
 * 2. Start Mission → authentication (no video)
 * 3. Home: year tabs + timeline (∞) + countdown
 * 4. Open 2026 → intro video → full mission → truth message
 * 5. Back → return to years home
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
/** 'gate' = unused; 'year' = video plays as start of year chapter */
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
  if (ScrollController.isFree()) {
    AudioManager.playBgMusic();
    document.getElementById('welcome')?.classList.add('hidden');
    document.getElementById('auth')?.classList.add('hidden');
    ScrollController.revealHub();
    setTimeout(() => ScrollController.scrollTo('#years-hub', { duration: 1.2 }), 350);
    return;
  }

  const stage = ScrollController.getStage();

  if (stage === ScrollController.STAGES.AUTH) {
    resumeAuth();
    return;
  }

  if (stage === ScrollController.STAGES.CTF) {
    YearsHub.openYear(2026, { scroll: false, silent: true });
    window.dispatchEvent(new CustomEvent('flow:ctf-started'));
    return;
  }

  const startBtn = document.getElementById('start-mission-btn');
  if (startBtn && stage === ScrollController.STAGES.WELCOME) {
    startBtn.addEventListener('click', startMission);
  }
}

/** Welcome → Auth directly (intro video removed from this path) */
function startMission() {
  AudioManager.play('click');
  const welcome = document.getElementById('welcome');
  const startBtn = document.getElementById('start-mission-btn');
  if (startBtn) startBtn.disabled = true;

  gsap.to(welcome, {
    opacity: 0,
    duration: 0.9,
    ease: 'power2.inOut',
    onComplete: () => {
      welcome.classList.add('hidden');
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
  gsap.fromTo(auth, { opacity: 0 }, { opacity: 1, duration: 0.85, ease: 'power2.out' });

  setTimeout(() => document.getElementById('auth-input')?.focus(), 500);
}

function resumeAuth() {
  document.getElementById('welcome')?.classList.add('hidden');
  revealAuth();
}

function onAuthSuccess() {
  const auth = document.getElementById('auth');

  gsap.to(auth, {
    opacity: 0,
    duration: 0.9,
    delay: 1.35,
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
  document.body.classList.remove('year-chapter-open');
  YearsHub.closeYear();

  ScrollController.enableFreeScroll();
  ScrollController.revealHub();

  document.getElementById('welcome')?.classList.add('hidden');
  document.getElementById('auth')?.classList.add('hidden');

  const hub = document.getElementById('years-hub');
  if (hub) {
    gsap.fromTo(hub, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.95, ease: 'power2.out' });
  }

  await delay(280);
  await ScrollController.scrollTo('#years-hub', { duration: 1.15 });
  AudioManager.playBgMusic();
}

/**
 * Open a year chapter — 2026 starts with intro video then full mission.
 */
async function enterYearChapter(yearId) {
  if (yearId !== 2026) return;

  AudioManager.play('click');
  YearsHub.openYear(2026, { scroll: false, silent: true });

  // Immersive year mode: home stays in DOM but visually replaced by chapter
  document.body.classList.add('year-mission-active');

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

  setTimeout(() => ScrollController.scrollTo('#years-hub', { duration: 1.1 }), 80);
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
  gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.7 });

  video.currentTime = 0;
  video.muted = false;

  const tryPlay = () => {
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {
        if (!videoEndedHandled) setTimeout(onVideoEnded, 1800);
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
    duration: 0.85,
    ease: 'power2.inOut',
    onComplete: finish,
  });
}

/** After intro video inside 2026: full website → truth message */
async function beginYearMissionAfterVideo() {
  YearsHub.openYear(2026, { scroll: false, silent: true });
  document.body.classList.add('year-mission-active', 'authenticated');

  const fullyDone = typeof CTFModule !== 'undefined' && CTFModule.isFullyComplete();

  if (fullyDone) {
    document.body.classList.add('final-mission-complete');
    ScrollController.enableFreeScroll();
    revealYearExperienceComplete();
    AudioManager.playBgMusic();
    await delay(200);
    await ScrollController.scrollTo('#message', { duration: 1.4 });
    return;
  }

  // Incomplete: run classic gated journey (message → CTF → …)
  await journeyToCtf();
}

function revealYearExperienceComplete() {
  ['message', 'ctf', 'final-message'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden', 'hidden-section');
    el.classList.add('revealed');
    el.style.display = 'flex';
    el.style.removeProperty('opacity');
    el.removeAttribute('data-lenis-prevent');
  });

  document.getElementById('message-continue-btn')?.classList.add('hidden');
  document.getElementById('final-message-continue-btn')?.classList.add('hidden');
  document.getElementById('vault')?.classList.add('hidden');

  if (typeof CTFModule !== 'undefined' && CTFModule.isFullyComplete()) {
    // Archive already built on init; ensure visible
    document.getElementById('ctf-archive')?.classList.remove('hidden');
  }

  if (typeof VaultModule !== 'undefined') {
    VaultModule.updateVaultButtonState?.();
  }
}

async function journeyToCtf() {
  YearsHub.openYear(2026, { scroll: false, silent: true });
  ScrollController.setStage(ScrollController.STAGES.JOURNEY);
  ScrollController.prepareJourneyLayout();

  const message = document.getElementById('message');
  const continueBtn = document.getElementById('message-continue-btn');

  if (message) {
    message.classList.remove('hidden');
    message.classList.add('revealed', 'message-stage-active');
    message.style.display = 'flex';
    message.setAttribute('data-lenis-prevent', '');
    gsap.fromTo(message, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' });
  }

  await delay(500);

  if (continueBtn) {
    continueBtn.classList.remove('hidden');
    continueBtn.disabled = false;
    gsap.fromTo(continueBtn, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, delay: 0.25 });

    await new Promise((resolve) => {
      continueBtn.addEventListener('click', () => {
        AudioManager.play('click');
        continueBtn.disabled = true;
        resolve();
      }, { once: true });
    });
  }

  if (message) {
    gsap.to(message, {
      opacity: 0,
      duration: 0.7,
      onComplete: () => {
        message.classList.remove('message-stage-active');
        message.removeAttribute('data-lenis-prevent');
      },
    });
    await delay(700);
  }

  ScrollController.enterCtfStage();
  window.dispatchEvent(new CustomEvent('flow:ctf-started'));
}

function onCtfComplete() {
  ScrollController.exitCtfStage();
  ScrollController.enableFreeScroll();
  AudioManager.releaseCtfMedia();
  document.getElementById('message-continue-btn')?.classList.add('hidden');

  YearsHub.openYear(2026, { scroll: false, silent: true });
  document.getElementById('message')?.classList.remove('hidden');
  document.getElementById('ctf')?.classList.remove('ctf-stage-active');

  setTimeout(async () => {
    await ScrollController.scrollTo('#vault', { duration: 2 });
    AudioManager.playBgMusic();
  }, 500);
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
  document.body.classList.add('final-mission-complete');
  YearsHub.openYear(2026, { scroll: false, silent: true });

  const finalMessage = document.getElementById('final-message');
  const continueBtn = document.getElementById('final-message-continue-btn');

  ScrollController.setStage(ScrollController.STAGES.JOURNEY);
  document.getElementById('message')?.classList.add('hidden');
  document.getElementById('ctf')?.classList.remove('ctf-stage-active');
  document.getElementById('vault')?.classList.add('hidden');

  if (finalMessage) {
    finalMessage.classList.remove('hidden', 'hidden-section');
    finalMessage.classList.add('revealed', 'message-stage-active');
    finalMessage.style.display = 'flex';
    finalMessage.setAttribute('data-lenis-prevent', '');
    gsap.fromTo(finalMessage, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' });
  }

  await delay(500);

  if (continueBtn) {
    continueBtn.classList.remove('hidden');
    continueBtn.disabled = false;
    gsap.fromTo(continueBtn, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 });

    await new Promise((resolve) => {
      continueBtn.addEventListener('click', () => {
        AudioManager.play('click');
        continueBtn.disabled = true;
        resolve();
      }, { once: true });
    });
  }

  if (finalMessage) {
    finalMessage.classList.remove('message-stage-active');
    finalMessage.removeAttribute('data-lenis-prevent');
  }

  // Stay inside year chapter ending on truth — free scroll, back goes home
  ScrollController.enableFreeScroll();
  revealYearExperienceComplete();
  document.body.classList.add('final-mission-complete', 'year-mission-active');

  await delay(200);
  await ScrollController.scrollTo('#final-message', { duration: 1.6 });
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
  resumeAuth,
  enterYearsHub,
  journeyToCtf,
  enterYearChapter,
  exitYearChapter,
};
