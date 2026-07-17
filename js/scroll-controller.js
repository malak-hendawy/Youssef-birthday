/**
 * Scroll Controller — gated mission flow → years hub
 */
const ScrollController = (() => {
  const STAGES = {
    WELCOME: 'welcome',
    VIDEO: 'video',
    AUTH: 'auth',
    JOURNEY: 'journey',
    CTF: 'ctf',
    FREE: 'free',
  };

  const STORAGE_KEY = 'mission_stage';
  let lenis = null;
  let stage = STAGES.WELCOME;
  let locked = true;
  let welcomeOnly = false;

  function init(lenisInstance) {
    lenis = lenisInstance;
    preventManualScroll();
    bindWelcomeScrollClamp();
    seedCompletedResumeState();
    restoreStage();
  }

  /**
   * Mark 2026 missions complete (archive ready inside the year tab).
   * Always restart at welcome so authentication stays the first gate.
   */
  function seedCompletedResumeState() {
    const total = typeof CTF_QUESTIONS !== 'undefined' ? CTF_QUESTIONS.length : 20;
    const allIds = Array.from({ length: total }, (_, i) => i + 1);

    localStorage.setItem('ctf_progress', JSON.stringify({
      current: total + 1,
      solved: allIds,
      phase: 'done',
    }));
    localStorage.setItem(STORAGE_KEY, STAGES.WELCOME);
    localStorage.removeItem('agent_authenticated');
    localStorage.removeItem('open_year_chapter');
  }

  function getWelcomeMaxScroll() {
    const welcome = document.getElementById('welcome');
    if (!welcome) return 0;
    return Math.max(0, welcome.offsetHeight - window.innerHeight);
  }

  function bindWelcomeScrollClamp() {
    if (!lenis) return;

    lenis.on('scroll', () => {
      if (stage === STAGES.WELCOME) {
        const max = getWelcomeMaxScroll();
        if (lenis.scroll > max + 2) {
          lenis.scrollTo(max, { immediate: true });
        }
      }

      if (stage === STAGES.JOURNEY) {
        const message = document.getElementById('message');
        if (!message) return;
        const top = message.offsetTop;
        const max = Math.max(top, top + message.offsetHeight - window.innerHeight);
        if (lenis.scroll < top - 2) lenis.scrollTo(top, { immediate: true });
        if (lenis.scroll > max + 2) lenis.scrollTo(max, { immediate: true });
      }
    });

    window.addEventListener('resize', () => {
      if (stage === STAGES.WELCOME) {
        const max = getWelcomeMaxScroll();
        if (lenis.scroll > max + 2) lenis.scrollTo(max, { immediate: true });
      }
    });
  }

  function getActiveScrollContainer(target) {
    if (!target?.closest) return null;
    return target.closest('.ctf-stage-active, .message-stage-active, .auth-stage-active, .fullscreen-video-stage');
  }

  function preventManualScroll() {
    const block = (e) => {
      if (!locked) return;
      if (welcomeOnly && e.target?.closest?.('#welcome')) return;

      const scrollEl = getActiveScrollContainer(e.target);
      if (scrollEl) {
        if (e.type === 'wheel') {
          scrollEl.scrollTop += e.deltaY;
          e.preventDefault();
        }
        return;
      }

      e.preventDefault();
    };

    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });
    window.addEventListener('keydown', (e) => {
      if (!locked) return;
      if (e.target.matches('input, textarea, [contenteditable="true"]')) return;
      const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
      if (keys.includes(e.key)) e.preventDefault();
    });
  }

  function lock() {
    locked = true;
    welcomeOnly = false;
    document.body.classList.remove('scroll-welcome-only');
    document.body.classList.add('scroll-locked');
    if (lenis) lenis.stop();
  }

  function lockWelcomeOnly() {
    locked = false;
    welcomeOnly = true;
    document.body.classList.remove('scroll-locked');
    document.body.classList.add('scroll-welcome-only');
    if (lenis) lenis.start();
  }

  function unlock() {
    locked = false;
    welcomeOnly = false;
    document.body.classList.remove('scroll-locked', 'scroll-welcome-only');
    if (lenis) lenis.start();
  }

  function setStage(newStage) {
    stage = newStage;
    document.body.dataset.flowStage = newStage;
    localStorage.setItem(STORAGE_KEY, newStage);

    document.body.classList.toggle('chrome-hidden', newStage === STAGES.VIDEO);

    if (newStage === STAGES.FREE) {
      document.body.classList.add('flow-complete');
      unlock();
      return;
    }

    if (newStage === STAGES.WELCOME) {
      lockWelcomeOnly();
      return;
    }

    if (newStage === STAGES.JOURNEY) {
      lockJourneyScroll();
      return;
    }

    if (newStage === STAGES.CTF) {
      lockCtfScroll();
      return;
    }

    lock();
  }

  function lockCtfScroll() {
    locked = true;
    welcomeOnly = false;
    document.body.classList.remove('scroll-locked', 'scroll-welcome-only');
    document.getElementById('ctf')?.setAttribute('data-lenis-prevent', '');
    if (lenis) lenis.stop();
  }

  function lockJourneyScroll() {
    locked = true;
    welcomeOnly = false;
    document.body.classList.remove('scroll-locked', 'scroll-welcome-only');
    if (lenis) lenis.start();
  }

  function getStage() {
    return stage;
  }

  function isFree() {
    return stage === STAGES.FREE;
  }

  function scrollTo(target, options = {}) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return Promise.resolve();

    const durationSec = options.duration ?? 2;
    const wasLocked = locked;

    if (wasLocked) {
      document.body.classList.remove('scroll-locked');
      if (lenis) lenis.start();
    }

    return new Promise((resolve) => {
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (wasLocked) lock();
        resolve();
      };

      const fallback = setTimeout(done, durationSec * 1000 + 800);

      if (lenis) {
        lenis.scrollTo(el, {
          offset: options.offset ?? 0,
          duration: durationSec,
          onComplete: () => {
            clearTimeout(fallback);
            done();
          },
        });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => {
          clearTimeout(fallback);
          done();
        }, durationSec * 1000);
      }
    });
  }

  function enableFreeScroll() {
    setStage(STAGES.FREE);
    localStorage.setItem(STORAGE_KEY, STAGES.FREE);
  }

  function enterCtfStage() {
    setStage(STAGES.CTF);
    const ctf = document.getElementById('ctf');
    if (ctf) {
      ctf.classList.add('revealed', 'ctf-stage-active');
      ctf.style.display = '';
      ctf.setAttribute('data-lenis-prevent', '');
      ctf.scrollTop = 0;
    }

    // CTF lives inside a year chapter — ensure 2026 is open
    if (typeof YearsHub !== 'undefined' && !YearsHub.isOpen()) {
      YearsHub.openYear(2026, { scroll: false, silent: true });
    }
  }

  function exitCtfStage() {
    const ctf = document.getElementById('ctf');
    if (ctf) {
      ctf.classList.remove('ctf-stage-active');
      ctf.removeAttribute('data-lenis-prevent');
    }
  }

  function getCtfProgress() {
    try {
      return JSON.parse(localStorage.getItem('ctf_progress')) || {};
    } catch {
      return {};
    }
  }

  function isCtfComplete() {
    if (typeof CTFModule !== 'undefined') {
      return CTFModule.isFullyComplete();
    }
    const ctf = getCtfProgress();
    const total = typeof CTF_QUESTIONS !== 'undefined' ? CTF_QUESTIONS.length : 20;
    return ctf.current > total || (ctf.solved && ctf.solved.length >= total) || ctf.phase === 'done';
  }

  function isPhase1Complete() {
    if (typeof CTFModule !== 'undefined') {
      return CTFModule.isPhase1Complete();
    }
    const ctf = getCtfProgress();
    const phase1 = typeof CTF_PHASE_1_COUNT !== 'undefined' ? CTF_PHASE_1_COUNT : 10;
    return ctf.phase === 2 || ctf.phase === 'done' ||
      (ctf.solved && ctf.solved.filter((id) => id <= phase1).length >= phase1);
  }

  function shouldResumeCtf() {
    const authenticated = localStorage.getItem('agent_authenticated') === 'true';
    if (!authenticated || isCtfComplete()) return false;

    const saved = localStorage.getItem(STORAGE_KEY);
    const ctf = getCtfProgress();
    const hasProgress = (ctf.solved && ctf.solved.length > 0) || (ctf.current && ctf.current > 1);

    if (ctf.phase === 2) {
      return saved === STAGES.CTF || hasProgress;
    }

    if (isPhase1Complete()) return false;

    return saved === STAGES.CTF || saved === STAGES.JOURNEY || hasProgress;
  }

  function restoreStage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const authenticated = localStorage.getItem('agent_authenticated') === 'true';

    // After auth + completed missions → hub home
    if (authenticated && (isCtfComplete() || saved === STAGES.FREE)) {
      stage = STAGES.FREE;
      document.body.dataset.flowStage = STAGES.FREE;
      document.body.classList.add('flow-complete', 'authenticated', 'final-mission-complete');
      unlock();
      revealHub();
      exitCtfStage();
      return;
    }

    if (shouldResumeCtf()) {
      stage = STAGES.CTF;
      document.body.dataset.flowStage = STAGES.CTF;
      document.body.classList.add('authenticated');
      document.getElementById('welcome')?.classList.add('hidden');
      document.getElementById('auth')?.classList.add('hidden');
      revealHub();
      if (typeof YearsHub !== 'undefined') {
        YearsHub.openYear(2026, { scroll: false, silent: true });
      }
      enterCtfStage();
      lockCtfScroll();
      return;
    }

    if (saved === STAGES.AUTH) {
      stage = STAGES.AUTH;
      document.body.dataset.flowStage = STAGES.AUTH;
      lock();
      window.scrollTo(0, 0);
      return;
    }

    // Fresh visit / not authenticated → start at welcome (auth comes after video)
    stage = STAGES.WELCOME;
    document.body.dataset.flowStage = STAGES.WELCOME;
    localStorage.setItem(STORAGE_KEY, STAGES.WELCOME);
    lockWelcomeOnly();
    window.scrollTo(0, 0);
  }

  /** Post-auth home: hub + lifetime timeline + countdown */
  function revealHub() {
    document.getElementById('locked-overlay')?.classList.add('hidden');
    document.getElementById('auth')?.classList.add('hidden');

    ['years-hub', 'timeline', 'next-year'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('hidden-section', 'hidden');
        el.classList.add('revealed');
        el.style.display = '';
        el.style.removeProperty('opacity');
      }
    });

    document.querySelector('.site-footer')?.classList.add('revealed');

    if (typeof VaultModule !== 'undefined') {
      VaultModule.startNextYearCountdown?.();
    }
  }

  function revealAllSections() {
    revealHub();

    const openYear = document.body.dataset.openYear || localStorage.getItem('open_year_chapter');
    if (openYear && typeof YearsHub !== 'undefined') {
      YearsHub.openYear(Number(openYear), { scroll: false, silent: true });
    }
  }

  function revealPostAuthSections() {
    revealHub();
  }

  function prepareJourneyLayout() {
    if (typeof YearsHub !== 'undefined') {
      YearsHub.openYear(2026, { scroll: false, silent: true });
    }
    ['message', 'ctf'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('hidden');
        el.classList.add('revealed');
        el.style.display = '';
      }
    });
  }

  return {
    STAGES,
    init,
    lock,
    lockWelcomeOnly,
    unlock,
    setStage,
    getStage,
    isFree,
    scrollTo,
    enableFreeScroll,
    enterCtfStage,
    exitCtfStage,
    lockCtfScroll,
    revealAllSections,
    revealPostAuthSections,
    revealHub,
    prepareJourneyLayout,
  };
})();
