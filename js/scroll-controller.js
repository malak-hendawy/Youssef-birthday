/**
 * Scroll Controller — hard-gated Welcome → Auth → Years Home → Year Mission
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

  function init(lenisInstance) {
    lenis = lenisInstance;
    preventManualScroll();
    seedMissionArchive();
    // Always start at the announcement gate
    forceWelcomeGate();
  }

  /** Archive ready inside 2026; gate always starts at welcome */
  function seedMissionArchive() {
    const total = typeof CTF_QUESTIONS !== 'undefined' ? CTF_QUESTIONS.length : 20;
    const allIds = Array.from({ length: total }, (_, i) => i + 1);

    localStorage.setItem('ctf_progress', JSON.stringify({
      current: total + 1,
      solved: allIds,
      phase: 'done',
    }));
    localStorage.removeItem('open_year_chapter');
  }

  function forceWelcomeGate() {
    localStorage.setItem(STORAGE_KEY, STAGES.WELCOME);
    localStorage.removeItem('agent_authenticated');

    document.body.classList.remove(
      'flow-complete',
      'authenticated',
      'final-mission-complete',
      'year-mission-active',
      'year-chapter-open',
      'scroll-welcome-only',
      'chrome-hidden'
    );

    document.getElementById('welcome')?.classList.remove('hidden');
    document.getElementById('welcome')?.style.removeProperty('opacity');
    document.getElementById('auth')?.classList.add('hidden');
    document.getElementById('auth')?.classList.remove('auth-stage-active', 'revealed');

    document.querySelectorAll('.year-chapter').forEach((el) => {
      el.hidden = true;
      el.classList.remove('year-chapter--open');
    });

    setStage(STAGES.WELCOME);
    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true });
  }

  function getActiveScrollContainer(target) {
    if (!target?.closest) return null;
    return target.closest(
      '#welcome.welcome-stage-scroll, .ctf-stage-active, .message-stage-active, .auth-stage-active, .fullscreen-video-stage'
    );
  }

  function preventManualScroll() {
    const block = (e) => {
      if (!locked) return;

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
      if (keys.includes(e.key)) {
        const welcome = document.getElementById('welcome');
        if (stage === STAGES.WELCOME && welcome?.classList.contains('welcome-stage-scroll')) {
          return; // allow keys inside welcome panel
        }
        e.preventDefault();
      }
    });
  }

  function lock() {
    locked = true;
    document.body.classList.remove('scroll-welcome-only');
    document.body.classList.add('scroll-locked');
    if (lenis) lenis.stop();
  }

  /** Welcome: page scroll locked; only #welcome can scroll internally */
  function lockWelcomeGate() {
    locked = true;
    document.body.classList.add('scroll-locked');
    document.body.classList.remove('scroll-welcome-only');

    const welcome = document.getElementById('welcome');
    if (welcome) {
      welcome.classList.add('welcome-stage-scroll');
      welcome.setAttribute('data-lenis-prevent', '');
      welcome.scrollTop = 0;
    }

    if (lenis) {
      lenis.stop();
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }

  function unlock() {
    locked = false;
    document.body.classList.remove('scroll-locked', 'scroll-welcome-only');
    const welcome = document.getElementById('welcome');
    if (welcome) {
      welcome.classList.remove('welcome-stage-scroll');
      welcome.removeAttribute('data-lenis-prevent');
    }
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

    document.body.classList.remove('flow-complete');

    if (newStage === STAGES.WELCOME) {
      lockWelcomeGate();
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
    document.body.classList.remove('scroll-welcome-only');
    document.body.classList.add('scroll-locked');
    document.getElementById('ctf')?.setAttribute('data-lenis-prevent', '');
    if (lenis) lenis.stop();
  }

  function lockJourneyScroll() {
    locked = true;
    document.body.classList.remove('scroll-welcome-only');
    document.body.classList.add('scroll-locked');
    if (lenis) lenis.stop();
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
        if (wasLocked && stage !== STAGES.FREE) lock();
        else if (stage === STAGES.FREE) unlock();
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

  /** Home page: tabs + timeline + countdown only */
  function revealHub() {
    document.getElementById('locked-overlay')?.classList.add('hidden');
    document.getElementById('welcome')?.classList.add('hidden');
    document.getElementById('auth')?.classList.add('hidden');
    document.body.classList.remove('year-mission-active', 'year-chapter-open');
    delete document.body.dataset.openYear;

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

    if (lenis) {
      requestAnimationFrame(() => lenis.resize?.());
    }
  }

  function revealAllSections() {
    revealHub();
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
    forceWelcomeGate,
  };
})();
