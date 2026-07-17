/**
 * Years Hub — year tabs that open birthday chapters
 * Add new years in SITE_CONFIG.years + matching #year-YYYY markup.
 */
const YearsHub = (() => {
  const STORAGE_KEY = 'open_year_chapter';
  let activeYear = null;

  function init() {
    renderTabs();
    bindClose();

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && document.getElementById(`year-${saved}`)) {
      openYear(Number(saved), { scroll: false, silent: true });
    }
  }

  function getYears() {
    return Array.isArray(SITE_CONFIG.years) ? SITE_CONFIG.years : [];
  }

  function renderTabs() {
    const tabs = document.getElementById('year-tabs');
    if (!tabs) return;

    tabs.innerHTML = '';

    getYears().forEach((year) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'year-tab';
      btn.setAttribute('role', 'tab');
      btn.dataset.year = String(year.id);
      btn.setAttribute('aria-selected', 'false');

      if (!year.unlocked) {
        btn.classList.add('year-tab--locked');
        btn.disabled = true;
        btn.innerHTML = `
          <span class="year-tab-year">${year.label}</span>
          <span class="year-tab-status"><i class="fas fa-lock"></i> Soon</span>
        `;
      } else {
        const done = year.status === 'complete';
        btn.innerHTML = `
          <span class="year-tab-year">${year.label}</span>
          <span class="year-tab-status">
            ${done ? '<i class="fas fa-check"></i> Complete' : '<i class="fas fa-bolt"></i> Open'}
          </span>
        `;
        btn.addEventListener('click', () => openYear(year.id));
      }

      tabs.appendChild(btn);
    });

    syncTabSelection();
  }

  function bindClose() {
    document.getElementById('close-year-btn')?.addEventListener('click', () => {
      if (typeof AudioManager !== 'undefined') AudioManager.play('click');
      closeYear();
    });
  }

  function openYear(yearId, options = {}) {
    const { scroll = true, silent = false } = options;
    const chapter = document.getElementById(`year-${yearId}`);
    if (!chapter) return;

    if (!silent && typeof AudioManager !== 'undefined') AudioManager.play('click');

    closeAllChapters();
    activeYear = yearId;
    chapter.hidden = false;
    chapter.classList.add('year-chapter--open');
    document.body.classList.add('year-chapter-open');
    document.body.dataset.openYear = String(yearId);
    localStorage.setItem(STORAGE_KEY, String(yearId));

    syncTabSelection();

    const hint = document.getElementById('years-hub-hint');
    if (hint) hint.classList.add('hidden');

    if (scroll && typeof ScrollController !== 'undefined') {
      setTimeout(() => {
        ScrollController.scrollTo(`#year-${yearId}`, { duration: 1.4, offset: -8 });
      }, 80);
    }

    window.dispatchEvent(new CustomEvent('years:opened', { detail: { year: yearId } }));
  }

  function closeYear() {
    closeAllChapters();
    activeYear = null;
    document.body.classList.remove('year-chapter-open');
    delete document.body.dataset.openYear;
    localStorage.removeItem(STORAGE_KEY);
    syncTabSelection();

    const hint = document.getElementById('years-hub-hint');
    if (hint) hint.classList.remove('hidden');

    if (typeof ScrollController !== 'undefined') {
      ScrollController.scrollTo('#years-hub', { duration: 1.2 });
    }

    window.dispatchEvent(new CustomEvent('years:closed'));
  }

  function closeAllChapters() {
    document.querySelectorAll('.year-chapter').forEach((el) => {
      el.hidden = true;
      el.classList.remove('year-chapter--open');
    });
  }

  function syncTabSelection() {
    document.querySelectorAll('.year-tab').forEach((tab) => {
      const isActive = Number(tab.dataset.year) === activeYear;
      tab.classList.toggle('year-tab--active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  function getActiveYear() {
    return activeYear;
  }

  function isOpen() {
    return activeYear != null;
  }

  return { init, openYear, closeYear, getActiveYear, isOpen, renderTabs };
})();
