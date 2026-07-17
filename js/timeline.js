/**
 * Timeline Module — lifetime strip ending with infinity
 */
const TimelineModule = (() => {
  const MILESTONE_LABELS = {
    2026: 'First Year With Me',
    2027: 'And so on…',
    2030: 'Still choosing you',
    2040: 'Growing old with you',
    2050: 'Halfway to forever',
    2060: 'Our story keeps writing',
    2070: 'Hand in hand',
    2080: 'Every birthday together',
    2090: 'Love without an end date',
    2100: 'Rest of our lives',
  };

  function buildYears() {
    const start = SITE_CONFIG.timelineStartYear || 2026;
    const end = SITE_CONFIG.timelineEndYear || 2100;
    const years = [];

    for (let year = start; year <= end; year++) {
      const isFirst = year === start;
      let label = MILESTONE_LABELS[year];

      if (!label) {
        if (year === start + 1) label = 'And so on…';
        else if (year % 10 === 0) label = 'Still with you';
        else label = '…';
      }

      years.push({ year, label, active: isFirst });
    }

    return years;
  }

  function init() {
    const track = document.getElementById('timeline-track');
    if (!track) return;

    const YEARS = buildYears();

    YEARS.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = `timeline-item${item.active ? ' timeline-item--active' : ''}`;

      el.innerHTML = `
        <div class="timeline-year">${item.year}</div>
        <div class="timeline-dot"></div>
        <div class="timeline-label">
          ${item.active ? '<span class="check" aria-hidden="true">✔</span> ' : ''}${item.label}
        </div>
      `;
      track.appendChild(el);

      if (i < 14 || item.year % 10 === 0 || i === YEARS.length - 1) {
        gsap.fromTo(el, { opacity: 0, y: 20 }, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          delay: Math.min(i, 8) * 0.04,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
        });
      }
    });

    // Infinity marker — forever with him
    const infinity = document.createElement('div');
    infinity.className = 'timeline-item timeline-item--infinity';
    infinity.innerHTML = `
      <div class="timeline-year timeline-infinity-sign" aria-label="Infinity">∞</div>
      <div class="timeline-dot timeline-dot--infinity"></div>
      <div class="timeline-label">Forever with you</div>
    `;
    track.appendChild(infinity);

    gsap.fromTo(infinity, { opacity: 0, scale: 0.85 }, {
      opacity: 1,
      scale: 1,
      duration: 0.7,
      scrollTrigger: {
        trigger: infinity,
        start: 'top 90%',
        toggleActions: 'play none none reverse',
      },
    });

    gsap.to(track, {
      scrollLeft: () => Math.min(track.scrollWidth * 0.12, 520),
      ease: 'none',
      scrollTrigger: {
        trigger: '#timeline',
        start: 'top center',
        end: 'bottom center',
        scrub: 1,
      },
    });
  }

  return { init };
})();
