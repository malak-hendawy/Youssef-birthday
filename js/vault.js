/**
 * Vault Module — countdown + final mission unlock button
 */
const VaultModule = (() => {
  let countdownInterval;
  let nextYearInterval;

  function init() {
    checkUnlock();
    startCountdown();
    startNextYearCountdown();
    bindFinalMissionButton();
  }

  function checkUnlock() {
    const now = new Date();
    const unlockDate = SITE_CONFIG.vaultUnlockDate;

    if (now >= unlockDate) {
      revealVault();
    }
  }

  function startCountdown() {
    const unlockDate = SITE_CONFIG.vaultUnlockDate;

    function update() {
      const now = new Date();
      const diff = unlockDate - now;

      if (diff <= 0) {
        revealVault();
        clearInterval(countdownInterval);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdownValue('cd-days', days);
      setCountdownValue('cd-hours', hours);
      setCountdownValue('cd-minutes', minutes);
      setCountdownValue('cd-seconds', seconds);
    }

    update();
    countdownInterval = setInterval(update, 1000);
  }

  function startNextYearCountdown() {
    const target = SITE_CONFIG.nextYearCountdownDate;
    if (!target) return;

    if (nextYearInterval) clearInterval(nextYearInterval);

    function update() {
      const now = new Date();
      const diff = target - now;

      if (diff <= 0) {
        setCountdownValue('ny-days', 0);
        setCountdownValue('ny-hours', 0);
        setCountdownValue('ny-minutes', 0);
        setCountdownValue('ny-seconds', 0);
        clearInterval(nextYearInterval);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdownValue('ny-days', days);
      setCountdownValue('ny-hours', hours);
      setCountdownValue('ny-minutes', minutes);
      setCountdownValue('ny-seconds', seconds);
    }

    update();
    nextYearInterval = setInterval(update, 1000);
  }

  function setCountdownValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value).padStart(2, '0');
  }

  function revealVault() {
    if (typeof CTFModule !== 'undefined' && CTFModule.isFullyComplete()) return;

    const locked = document.getElementById('vault-locked');
    const unlocked = document.getElementById('vault-unlocked');

    if (!locked || !unlocked) return;
    if (locked.classList.contains('hidden')) return;

    locked.classList.add('hidden');
    unlocked.classList.remove('hidden');
    unlocked.classList.add('vault-unlock-anim');

    AudioManager.play('unlock');
    LightningFX.successBurst();
    updateVaultButtonState();

    gsap.from('.vault-reveal > *', {
      opacity: 0, y: 30, duration: 0.8, stagger: 0.2, ease: 'power3.out',
    });
  }

  function updateVaultButtonState() {
    const startBtn = document.getElementById('start-final-mission-btn');
    const doneNote = document.getElementById('vault-mission-done');
    if (!startBtn) return;

    if (typeof CTFModule !== 'undefined' && CTFModule.isFullyComplete()) {
      startBtn.classList.add('hidden');
      if (doneNote) doneNote.classList.remove('hidden');
      document.getElementById('vault')?.classList.add('hidden');
    } else if (typeof CTFModule !== 'undefined' && CTFModule.getPhase() === 2) {
      startBtn.querySelector('.btn-text').textContent = 'Continue Final Mission';
      startBtn.classList.remove('hidden');
      if (doneNote) doneNote.classList.add('hidden');
    } else {
      startBtn.classList.remove('hidden');
      if (doneNote) doneNote.classList.add('hidden');
    }
  }

  function bindFinalMissionButton() {
    const startBtn = document.getElementById('start-final-mission-btn');
    if (!startBtn) return;

    startBtn.addEventListener('click', () => {
      AudioManager.play('click');
      if (window.MissionFlow) window.MissionFlow.startFinalMission();
    });

    updateVaultButtonState();
  }

  return { init, updateVaultButtonState, revealVault, startNextYearCountdown };
})();
