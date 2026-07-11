/**
 * CTF Challenge Module
 */
const CTFModule = (() => {
  let currentQuestion = 1;
  let solvedQuestions = [];
  let usedWrongQuotes = [];
  const STORAGE_KEY = 'ctf_progress';

  function init() {
    loadProgress();
    renderCurrentQuestion();
    updateProgress();

    window.addEventListener('auth:unlocked', () => renderCurrentQuestion());
    window.addEventListener('flow:ctf-started', () => renderCurrentQuestion());

    if (ScrollController.isFree()) {
      showArchive();
    }
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        currentQuestion = saved.current || 1;
        solvedQuestions = saved.solved || [];
        if (currentQuestion > CTF_QUESTIONS.length) currentQuestion = CTF_QUESTIONS.length + 1;
      }
    } catch (e) {
      currentQuestion = 1;
      solvedQuestions = [];
    }
  }

  function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      current: currentQuestion,
      solved: solvedQuestions,
    }));
  }

  function isComplete() {
    return currentQuestion > CTF_QUESTIONS.length ||
      solvedQuestions.length >= CTF_QUESTIONS.length;
  }

  function hasQuestionAudio(question) {
    return !!(question.audio && question.audio.trim());
  }

  function renderCurrentQuestion() {
    const container = document.getElementById('ctf-container');
    if (!container) return;

    container.innerHTML = '';
    AudioManager.releaseCtfMedia();

    if (isComplete()) {
      showArchive();
      if (!ScrollController.isFree() && window.MissionFlow) {
        window.MissionFlow.onCtfComplete();
      }
      return;
    }

    const q = CTF_QUESTIONS[currentQuestion - 1];
    const card = createQuestionCard(q);
    container.appendChild(card);

    if (solvedQuestions.includes(q.id)) {
      initRevealMedia(card, q);
      addContinueButton(q, card);
    }

    gsap.fromTo(card, { opacity: 0, y: 40, scale: 0.95 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out',
      onComplete: () => {
        document.getElementById('ctf')?.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }

  function buildRevealContent(question, options = {}) {
    const compact = options.compact || false;
    const manualAllVideos = options.manualAllVideos || false;
    let videoCount = 0;

    let html = `<div class="ctf-reveal-content${compact ? ' ctf-reveal-content--compact' : ''}">`;

    if (question.date) {
      html += `<p class="ctf-reveal-date"><i class="fas fa-calendar-alt"></i> ${escapeHtml(question.date)}</p>`;
    }

    if (question.media && question.media.length) {
      html += `<div class="ctf-reveal-media${compact ? ' ctf-reveal-media--compact' : ''}">`;
      question.media.forEach((item) => {
        if (item.type === 'photo') {
          html += `
            <div class="ctf-reveal-photo">
              <img src="${escapeHtml(item.src)}" alt="Memory ${question.id}" loading="lazy"
                onerror="this.src='assets/images/placeholder-photo.svg'">
            </div>`;
        } else if (item.type === 'video') {
          const isFirstVideo = videoCount === 0;
          videoCount++;
          const autoplay = isFirstVideo && !manualAllVideos;
          html += `
            <div class="ctf-reveal-video${autoplay ? '' : ' ctf-reveal-video--manual'}">
              <video class="${autoplay ? 'ctf-autoplay-video' : 'ctf-manual-video'}" playsinline preload="metadata"
                ${autoplay ? '' : 'controls'}
                src="${escapeHtml(item.src)}"></video>
              ${autoplay ? `
                <button type="button" class="ctf-video-replay hidden" aria-label="Replay video">
                  <i class="fas fa-redo"></i> Watch Again
                </button>` : `
                <button type="button" class="ctf-video-play-btn" aria-label="Play video">
                  <i class="fas fa-play"></i>
                  <span>Play Video</span>
                </button>`}
            </div>`;
        }
      });
      html += '</div>';
    }

    if (hasQuestionAudio(question)) {
      const audioSrc = AudioManager.encodeMediaPath(question.audio);
      html += `
        <div class="ctf-reveal-audio">
          <audio class="ctf-autoplay-audio" preload="auto" src="${audioSrc}"></audio>
        </div>`;
    }

    html += `<p class="ctf-reveal-message${compact ? ' ctf-reveal-message--compact' : ''}" dir="auto">${escapeHtml(question.message)}</p>`;
    html += '</div>';
    return html;
  }

  function initRevealMedia(container, question, options = {}) {
    initRevealVideos(container, question, options);
    initRevealAudio(container, question, options);
  }

  function initRevealVideos(container, question, options = {}) {
    const autoplayFirst = options.autoplayFirst !== false;
    const questionHasAudio = hasQuestionAudio(question);

    container.querySelectorAll('.ctf-reveal-video').forEach((wrap) => {
      const video = wrap.querySelector('video');
      const replayBtn = wrap.querySelector('.ctf-video-replay');
      const playBtn = wrap.querySelector('.ctf-video-play-btn');
      if (!video || video.dataset.initialized) return;

      video.dataset.initialized = 'true';

      const startVideoWithSound = () => {
        if (questionHasAudio) {
          video.muted = true;
          video.setAttribute('muted', '');
        } else {
          AudioManager.onCtfMediaStart(video, 'video');
          video.muted = false;
          video.removeAttribute('muted');
        }
      };

      const onVideoFinished = () => {
        if (replayBtn) replayBtn.classList.remove('hidden');
        if (!questionHasAudio) AudioManager.onCtfMediaEnd(video);
      };

      if (wrap.classList.contains('ctf-reveal-video--manual') || !autoplayFirst) {
        if (playBtn) {
          playBtn.addEventListener('click', () => {
            playBtn.classList.add('hidden');
            video.controls = true;
            startVideoWithSound();
            video.play().catch(() => {
              video.muted = true;
              video.play().catch(() => {});
            });
          });
        }
        video.addEventListener('ended', onVideoFinished);
        return;
      }

      startVideoWithSound();

      const tryPlay = () => {
        video.play().catch(() => {
          video.controls = true;
        });
      };

      if (video.readyState >= 2) tryPlay();
      else video.addEventListener('loadeddata', tryPlay, { once: true });

      video.addEventListener('ended', onVideoFinished);

      if (replayBtn) {
        replayBtn.addEventListener('click', () => {
          replayBtn.classList.add('hidden');
          video.currentTime = 0;
          if (!questionHasAudio) AudioManager.onCtfMediaStart(video, 'video');
          video.play().catch(() => {});
        });
      }
    });
  }

  function initRevealAudio(container, question, options = {}) {
    if (!hasQuestionAudio(question)) return;

    const audio = container.querySelector('.ctf-autoplay-audio');
    if (!audio || audio.dataset.initialized) return;

    audio.dataset.initialized = 'true';

    if (options.autoplayFirst === false) {
      audio.controls = true;
      return;
    }

    AudioManager.onCtfMediaStart(audio, 'audio');

    const tryPlay = () => {
      audio.load();
      audio.play().catch(() => {
        audio.controls = true;
      });
    };

    if (audio.readyState >= 2) tryPlay();
    else audio.addEventListener('canplay', tryPlay, { once: true });

    audio.addEventListener('ended', () => AudioManager.onCtfMediaEnd(audio));
  }

  function createQuestionCard(question) {
    const card = document.createElement('div');
    card.className = 'ctf-card glass-panel';
    card.dataset.questionId = question.id;

    const isSolved = solvedQuestions.includes(question.id);

    card.innerHTML = `
      <div class="ctf-card-header">
        <span class="ctf-mission-number">MISSION ${String(question.id).padStart(2, '0')}</span>
        <span class="ctf-status ${isSolved ? 'ctf-status--solved' : 'ctf-status--active'}">
          ${isSolved ? '✓ SOLVED' : '● ACTIVE'}
        </span>
      </div>
      <p class="ctf-question" dir="auto">${escapeHtml(question.question)}</p>
      ${!isSolved ? `
        <div class="ctf-input-group">
          <input type="text" class="ctf-input" id="ctf-input-${question.id}" placeholder="Enter your answer..." autocomplete="off" spellcheck="false">
          <button class="btn btn-submit" data-submit="${question.id}">
            <i class="fas fa-bolt"></i> Submit
          </button>
        </div>
        <div class="ctf-error hidden" id="ctf-error-${question.id}"></div>
      ` : `
        <p class="ctf-answer-label"><i class="fas fa-check-circle"></i> Answer: ${escapeHtml(question.answer)}</p>
      `}
      <div class="ctf-reveal ${isSolved ? '' : 'hidden'}" id="ctf-reveal-${question.id}">
        ${buildRevealContent(question)}
      </div>
      <div class="ctf-success-burst"></div>
    `;

    if (!isSolved) {
      const submitBtn = card.querySelector('[data-submit]');
      const input = card.querySelector('.ctf-input');

      submitBtn.addEventListener('click', () => handleAnswer(question, input, card));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleAnswer(question, input, card);
        if (e.key === ' ') e.stopPropagation();
      });
    }

    return card;
  }

  function handleAnswer(question, input, card) {
    const answer = normalizeAnswer(input.value);
    if (!answer) return;

    AudioManager.play('click');

    if (answer === normalizeAnswer(question.answer)) {
      handleCorrect(question, card);
    } else {
      handleWrong(question.id);
      input.value = '';
      gsap.to(input, { x: [-8, 8, -4, 4, 0], duration: 0.4 });
    }
  }

  function handleCorrect(question, card) {
    if (!solvedQuestions.includes(question.id)) {
      solvedQuestions.push(question.id);
      saveProgress();
    }

    AudioManager.play('success');
    LightningFX.successBurst();

    const ctfSection = document.getElementById('ctf');
    if (ctfSection) ctfSection.scrollTop = 0;

    const burst = card.querySelector('.ctf-success-burst');
    gsap.to(burst, { opacity: 1, duration: 0.3, yoyo: true, repeat: 1 });

    const inputGroup = card.querySelector('.ctf-input-group');
    const errorEl = card.querySelector('.ctf-error');
    if (inputGroup) inputGroup.classList.add('hidden');
    if (errorEl) errorEl.classList.add('hidden');

    const status = card.querySelector('.ctf-status');
    status.className = 'ctf-status ctf-status--solved';
    status.textContent = '✓ SOLVED';

    const reveal = card.querySelector(`#ctf-reveal-${question.id}`);
    reveal.classList.remove('hidden');

    gsap.fromTo(reveal, { opacity: 0, height: 0 }, {
      opacity: 1, height: 'auto', duration: 0.8, ease: 'power2.out',
      onComplete: () => {
        initRevealMedia(card, question);
        addContinueButton(question, card);
      },
    });

    updateProgress();
  }

  function addContinueButton(question, card) {
    const reveal = card.querySelector(`#ctf-reveal-${question.id}`);
    if (!reveal || reveal.querySelector('.ctf-continue-btn')) return;

    const isLast = question.id >= CTF_QUESTIONS.length;
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary btn-continue ctf-continue-btn';
    btn.innerHTML = isLast
      ? '<span>Complete All Missions</span><i class="fas fa-trophy"></i>'
      : '<span>Next Mission</span><i class="fas fa-arrow-right"></i>';

    btn.addEventListener('click', () => {
      AudioManager.play('click');
      btn.disabled = true;
      advanceToNext(card);
    });

    reveal.appendChild(btn);
    gsap.fromTo(btn, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
  }

  function advanceToNext(card) {
    AudioManager.releaseCtfMedia();
    currentQuestion++;
    saveProgress();

    if (isComplete()) {
      gsap.to(card, {
        opacity: 0, y: -20, duration: 0.5,
        onComplete: () => {
          showArchive();
          if (window.MissionFlow) window.MissionFlow.onCtfComplete();
        },
      });
    } else {
      gsap.to(card, {
        opacity: 0, y: -20, duration: 0.5,
        onComplete: () => renderCurrentQuestion(),
      });
    }
  }

  function handleWrong(questionId) {
    AudioManager.play('notification');

    const errorEl = document.getElementById(`ctf-error-${questionId}`);
    if (!errorEl) return;

    let quote = getRandomQuote(CTF_WRONG_QUOTES, usedWrongQuotes);
    usedWrongQuotes.push(quote);
    if (usedWrongQuotes.length >= CTF_WRONG_QUOTES.length) usedWrongQuotes = [];

    errorEl.textContent = quote;
    errorEl.classList.remove('hidden');

    gsap.fromTo(errorEl, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3 });
  }

  function updateProgress() {
    const fill = document.getElementById('ctf-progress-fill');
    const text = document.getElementById('ctf-progress-text');
    const solved = solvedQuestions.length;
    const total = CTF_QUESTIONS.length;

    if (fill) fill.style.width = `${(solved / total) * 100}%`;
    if (text) text.textContent = `Mission ${solved} / ${total}`;
  }

  function showArchive() {
    const archive = document.getElementById('ctf-archive');
    const grid = document.getElementById('archive-grid');
    const container = document.getElementById('ctf-container');
    if (!archive || !grid) return;

    if (container) container.innerHTML = '';
    archive.classList.remove('hidden');
    grid.innerHTML = '';

    CTF_QUESTIONS.forEach((q) => {
      const card = document.createElement('div');
      card.className = 'archive-card glass-panel';
      card.innerHTML = `
        <div class="archive-card-number">MISSION ${String(q.id).padStart(2, '0')}</div>
        <p class="archive-card-question" dir="auto">${escapeHtml(q.question)}</p>
        <p class="archive-card-answer"><i class="fas fa-key"></i> ${escapeHtml(q.answer)}</p>
        ${buildRevealContent(q, { compact: true, manualAllVideos: true })}
      `;
      grid.appendChild(card);
      initRevealMedia(card, q, { autoplayFirst: false });
    });

    gsap.fromTo('.archive-card', { opacity: 0, y: 30 }, {
      opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out',
    });
  }

  function normalizeAnswer(str) {
    return str.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function getRandomQuote(quotes, used) {
    const available = quotes.filter((q) => !used.includes(q));
    const pool = available.length ? available : quotes;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  return { init, isComplete };
})();
