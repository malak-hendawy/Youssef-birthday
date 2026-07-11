/**
 * Authentication Module
 */
const AuthModule = (() => {
  let authenticated = false;
  let usedQuotes = [];

  function init() {
    const questionEl = document.getElementById('auth-question-text');
    const input = document.getElementById('auth-input');
    const submitBtn = document.getElementById('auth-submit');

    if (questionEl) questionEl.textContent = SITE_CONFIG.authQuestion;

    if (submitBtn) submitBtn.addEventListener('click', () => handleSubmit(input));

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleSubmit(input);
        if (e.key === ' ') e.stopPropagation();
        AudioManager.play('typing');
      });
    }
  }

  function handleSubmit(input) {
    const answer = input.value.trim().toLowerCase();
    if (!answer) return;

    AudioManager.play('click');

    if (answer === SITE_CONFIG.agentNickname.toLowerCase()) {
      showSuccess();
    } else {
      showError();
      input.value = '';
      input.focus();
    }
  }

  function showSuccess() {
    const questionBlock = document.getElementById('auth-question-block');
    const result = document.getElementById('auth-result');
    const success = document.getElementById('auth-success');
    const successText = document.getElementById('auth-success-text');

    questionBlock.classList.add('hidden');
    result.classList.remove('hidden');
    success.classList.remove('hidden');

    successText.textContent = `Welcome Agent ${capitalize(SITE_CONFIG.agentNickname)}.`;

    AudioManager.play('success');
    LightningFX.successBurst();

    authenticated = true;
    document.body.classList.add('authenticated');
    localStorage.setItem('agent_authenticated', 'true');

    const lockedOverlay = document.getElementById('locked-overlay');
    if (lockedOverlay) lockedOverlay.classList.add('hidden');

    AudioManager.play('unlock');
    window.dispatchEvent(new CustomEvent('auth:unlocked'));

    if (window.MissionFlow) {
      window.MissionFlow.onAuthSuccess();
    }
  }

  function showError() {
    let quote = getRandomQuote(AUTH_WRONG_QUOTES, usedQuotes);
    usedQuotes.push(quote);
    if (usedQuotes.length >= AUTH_WRONG_QUOTES.length) usedQuotes = [];

    AudioManager.play('notification');
    LightningFX.triggerFlash(1.2);
    showFlashQuote(quote);

    const input = document.getElementById('auth-input');
    const terminal = document.getElementById('auth-terminal');
    if (input) gsap.to(input, { x: [-10, 10, -6, 6, 0], duration: 0.4 });
    if (terminal) gsap.to(terminal, { x: [-4, 4, -2, 2, 0], duration: 0.3 });
  }

  function showFlashQuote(text) {
    const el = document.getElementById('auth-flash-quote');
    if (!el) return;

    el.textContent = text;
    el.classList.remove('hidden');

    gsap.killTweensOf(el);
    gsap.fromTo(el,
      { opacity: 0, scale: 0.85, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'power3.out' }
    );
    gsap.to(el, {
      opacity: 0,
      scale: 1.05,
      y: -10,
      duration: 0.5,
      delay: 2.2,
      ease: 'power2.in',
      onComplete: () => el.classList.add('hidden'),
    });
  }

  function isAuthenticated() {
    return authenticated;
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function getRandomQuote(quotes, used) {
    const available = quotes.filter((q) => !used.includes(q));
    const pool = available.length ? available : quotes;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  return { init, isAuthenticated };
})();
