/**
 * Main Application Entry Point — gated mission flow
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
  TimelineModule.init();
  VaultModule.init();
  Animations.init();
}

function initMissionFlow() {
  if (ScrollController.isFree()) {
    AudioManager.playBgMusic();

    // Land at the vault so he can press Start Final Mission
    if (typeof CTFModule !== 'undefined' && !CTFModule.isFullyComplete()) {
      setTimeout(async () => {
        if (typeof VaultModule !== 'undefined') {
          VaultModule.revealVault();
          VaultModule.updateVaultButtonState();
        }
        await ScrollController.scrollTo('#vault', { duration: 1.8 });
      }, 700);
    }
    return;
  }

  initFullscreenVideo();

  const stage = ScrollController.getStage();

  if (stage === ScrollController.STAGES.AUTH) {
    resumeAuth();
    return;
  }

  if (stage === ScrollController.STAGES.CTF) {
    window.dispatchEvent(new CustomEvent('flow:ctf-started'));
    return;
  }

  const startBtn = document.getElementById('start-mission-btn');
  if (startBtn && stage === ScrollController.STAGES.WELCOME) {
    startBtn.addEventListener('click', startMission);
  }
}

function startMission() {
  AudioManager.play('click');
  AudioManager.pauseBgForIntro();
  ScrollController.setStage(ScrollController.STAGES.VIDEO);

  const welcome = document.getElementById('welcome');
  const startBtn = document.getElementById('start-mission-btn');
  if (startBtn) startBtn.disabled = true;

  gsap.to(welcome, {
    opacity: 0,
    duration: 1.2,
    ease: 'power2.inOut',
    onComplete: () => {
      welcome.classList.add('hidden');
      playFullscreenVideo();
    },
  });
}

function initFullscreenVideo() {
  const video = document.getElementById('intro-video-fullscreen');
  if (!video) return;

  if (SITE_CONFIG.video?.intro) {
    video.src = SITE_CONFIG.video.intro;
  }

  video.addEventListener('ended', onVideoEnded);
  video.addEventListener('error', () => {
    if (!videoEndedHandled) setTimeout(onVideoEnded, 1200);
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
  gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.8 });

  video.currentTime = 0;
  video.muted = false;

  const tryPlay = () => {
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {
        if (!videoEndedHandled) setTimeout(onVideoEnded, 2000);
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

  if (!stage || stage.classList.contains('hidden')) {
    revealAuth();
    return;
  }

  gsap.to(stage, {
    opacity: 0,
    duration: 1,
    ease: 'power2.inOut',
    onComplete: () => {
      stage.classList.add('hidden');
      revealAuth();
    },
  });
}

function revealAuth() {
  AudioManager.resumeAfterIntro();
  ScrollController.setStage(ScrollController.STAGES.AUTH);

  const auth = document.getElementById('auth');
  if (!auth) return;

  auth.classList.remove('hidden-section', 'hidden');
  auth.classList.add('revealed', 'auth-stage-active');
  auth.style.display = '';

  gsap.set(auth, { opacity: 1 });

  setTimeout(() => document.getElementById('auth-input')?.focus(), 600);
}

function resumeAuth() {
  document.getElementById('welcome')?.classList.add('hidden');
  revealAuth();
}

function onAuthSuccess() {
  const auth = document.getElementById('auth');

  gsap.to(auth, {
    opacity: 0,
    duration: 1,
    delay: 1.5,
    ease: 'power2.inOut',
    onComplete: () => {
      auth.classList.remove('auth-stage-active');
      auth.classList.add('hidden');
      journeyToCtf();
    },
  });
}

async function journeyToCtf() {
  ScrollController.setStage(ScrollController.STAGES.JOURNEY);
  ScrollController.revealPostAuthSections();
  ScrollController.prepareJourneyLayout();

  document.getElementById('welcome')?.classList.add('hidden');

  const message = document.getElementById('message');
  const continueBtn = document.getElementById('message-continue-btn');

  if (message) {
    message.classList.remove('hidden');
    message.classList.add('revealed', 'message-stage-active');
    message.style.display = 'flex';
    message.setAttribute('data-lenis-prevent', '');

    gsap.fromTo(message, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' });
    gsap.fromTo('.message-center', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: 0.2 });
  }

  await delay(600);

  if (continueBtn) {
    continueBtn.classList.remove('hidden');
    continueBtn.disabled = false;
    gsap.fromTo(continueBtn, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.4 });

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
      duration: 0.8,
      onComplete: () => {
        message.classList.remove('message-stage-active');
        message.removeAttribute('data-lenis-prevent');
      },
    });
    await delay(800);
  }

  ScrollController.enterCtfStage();
  window.dispatchEvent(new CustomEvent('flow:ctf-started'));
}

function onCtfComplete() {
  ScrollController.exitCtfStage();
  ScrollController.enableFreeScroll();
  ScrollController.revealAllSections();

  AudioManager.releaseCtfMedia();

  const welcome = document.getElementById('welcome');
  const auth = document.getElementById('auth');
  const message = document.getElementById('message');

  welcome?.classList.remove('hidden');
  welcome?.style.removeProperty('display');
  welcome?.style.removeProperty('opacity');

  auth?.classList.remove('hidden', 'auth-stage-active');
  auth?.style.removeProperty('display');
  auth?.style.removeProperty('opacity');

  message?.classList.remove('hidden', 'message-stage-active');
  message?.removeAttribute('data-lenis-prevent');
  message?.style.removeProperty('display');
  message?.style.removeProperty('opacity');

  document.getElementById('message-continue-btn')?.classList.add('hidden');

  setTimeout(async () => {
    await ScrollController.scrollTo('#timeline', { duration: 2.5 });
    AudioManager.playBgMusic();
  }, 600);
}

function startFinalMission() {
  AudioManager.play('click');
  CTFModule.startPhase2();
  ScrollController.enterCtfStage();
  window.dispatchEvent(new CustomEvent('flow:final-mission-started'));
}

async function onFinalCtfComplete() {
  ScrollController.exitCtfStage();
  AudioManager.releaseCtfMedia();
  document.body.classList.add('final-mission-complete');

  const finalMessage = document.getElementById('final-message');
  const continueBtn = document.getElementById('final-message-continue-btn');

  ScrollController.setStage(ScrollController.STAGES.JOURNEY);
  document.getElementById('message')?.classList.add('hidden');
  document.getElementById('ctf')?.classList.remove('ctf-stage-active');

  if (finalMessage) {
    finalMessage.classList.remove('hidden', 'hidden-section');
    finalMessage.classList.add('revealed', 'message-stage-active');
    finalMessage.style.display = 'flex';
    finalMessage.setAttribute('data-lenis-prevent', '');
    finalMessage.style.opacity = '1';

    gsap.fromTo(finalMessage, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' });
    gsap.fromTo('#final-message .message-center', { y: 30, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, delay: 0.2,
    });
  }

  await delay(600);

  if (continueBtn) {
    continueBtn.classList.remove('hidden');
    continueBtn.disabled = false;
    gsap.fromTo(continueBtn, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.3 });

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

  ScrollController.enableFreeScroll();
  ScrollController.revealAllSections();

  document.body.classList.add('final-mission-complete');

  document.getElementById('welcome')?.classList.remove('hidden');
  document.getElementById('auth')?.classList.remove('hidden', 'auth-stage-active');
  document.getElementById('message')?.classList.remove('hidden', 'message-stage-active');

  finalMessage?.classList.remove('hidden', 'hidden-section');
  finalMessage?.style.removeProperty('display');
  finalMessage?.style.removeProperty('opacity');

  const nextYear = document.getElementById('next-year');
  nextYear?.classList.remove('hidden', 'hidden-section');
  nextYear?.classList.add('revealed');
  nextYear?.style.removeProperty('display');
  nextYear?.style.removeProperty('opacity');

  const vault = document.getElementById('vault');
  vault?.classList.add('hidden');

  if (typeof VaultModule !== 'undefined') {
    VaultModule.updateVaultButtonState();
    VaultModule.startNextYearCountdown?.();
  }

  setTimeout(async () => {
    await ScrollController.scrollTo('#next-year', { duration: 2.5 });
    AudioManager.playBgMusic();
  }, 400);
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
};
