/**
 * Vault Module — countdown and date-based unlock
 */
const VaultModule = (() => {
  let countdownInterval;

  const VAULT_CONTENT = {
    title: 'VAULT UNLOCKED',
    subtitle: 'Happy Birthday, Agent Toti',
    paragraphs: [
      'You made it through every storm, every challenge, every locked door.',
      'This vault was sealed until your birthday — and now it\'s yours.',
      'Replace this message with your special surprise content, photos, or gifts.',
      'Every year, this vault will hold something new. Our story is just beginning.',
    ],
    love: 'I love you, Youssef. Forever and always.',
    signature: '— Malak ⚡💙',
  };

  function init() {
    checkUnlock();
    startCountdown();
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

  function setCountdownValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value).padStart(2, '0');
  }

  function revealVault() {
    const locked = document.getElementById('vault-locked');
    const unlocked = document.getElementById('vault-unlocked');

    if (!locked || !unlocked || !unlocked.classList.contains('hidden')) return;
    if (locked.classList.contains('hidden')) return;

    locked.classList.add('hidden');
    unlocked.classList.remove('hidden');
    unlocked.classList.add('vault-unlock-anim');

    AudioManager.play('unlock');
    LightningFX.successBurst();

    populateVaultContent();

    gsap.from('.vault-reveal > *', {
      opacity: 0, y: 30, duration: 0.8, stagger: 0.2, ease: 'power3.out',
    });
  }

  function populateVaultContent() {
    const messageEl = document.querySelector('.vault-message');
    if (!messageEl) return;

    messageEl.innerHTML = VAULT_CONTENT.paragraphs
      .map(p => `<p>${p}</p>`)
      .join('')
      + `<p class="vault-love">${VAULT_CONTENT.love}</p>`
      + `<p class="vault-signature">${VAULT_CONTENT.signature}</p>`;
  }

  return { init };
})();
