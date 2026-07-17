/**
 * Years Hub — home tabs + open/close birthday chapters
 */
const YearsHub = (() => {
  const STORAGE_KEY = 'open_year_chapter';
  let activeYear = null;

  function init() {
    renderTabs();
    bindClose();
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
      btn.title = year.hint || '';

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
            ${done ? '<i class="fas fa-check"></i> Open' : '<i class="fas fa-bolt"></i> Open'}
          </span>
        `;
        btn.addEventListener('click', () => {
          if (typeof MissionFlow !== 'undefined' && MissionFlow.enterYearChapter) {
            MissionFlow.enterYearChapter(year.id);
          } else {
            openYear(year.id);
          }
        });
      }

      tabs.appendChild(btn);
    });

    syncTabSelection();
  }

  function bindClose() {
    document.querySelectorAll('[data-close-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof AudioManager !== 'undefined') AudioManager.play('click');
        if (typeof MissionFlow !== 'undefined' && MissionFlow.exitYearChapter) {
          MissionFlow.exitYearChapter();
        } else {
          closeYear();
        }
      });
    });
  }

  function openYear(yearId, options = {}) {
    const { scroll = true, silent = false } = options;
    const chapter = document.getElementById(`year-${yearId}`);
    if (!chapter) return false;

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
        ScrollController.scrollTo(`#year-${yearId}`, { duration: 1.2, offset: -8 });
      }, 60);
    }

    window.dispatchEvent(new CustomEvent('years:opened', { detail: { year: yearId } }));
    return true;
  }

  function closeYear() {
    // Stop intro video if still playing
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

    closeAllChapters();
    activeYear = null;
    document.body.classList.remove('year-chapter-open');
    delete document.body.dataset.openYear;
    localStorage.removeItem(STORAGE_KEY);
    syncTabSelection();

    const hint = document.getElementById('years-hub-hint');
    if (hint) hint.classList.remove('hidden');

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
