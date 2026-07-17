/**
 * Timeline Module — lifetime strip from first birthday year → 2100
 */
const TimelineModule = (() => {
  const MILESTONE_LABELS = {
    2026: '✔ First Year With Me',
    2027: 'And so on…',
    2030: 'Still choosing you',
    2040: 'Growing old with you',
    2050: 'Halfway to forever',
    2060: 'Our story keeps writing',
    2070: 'Hand in hand',
    2080: 'Every birthday together',
    2090: 'Love without an end date',
    2100: 'Rest of our lives ♥',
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

      years.push({
        year,
        label,
        active: isFirst,
      });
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
      if (item.year === (SITE_CONFIG.timelineEndYear || 2100)) {
        el.classList.add('timeline-item--forever');
      }

      const check = item.active
        ? '<span class="check" aria-hidden="true">✔</span> '
        : '';

      el.innerHTML = `
        <div class="timeline-year">${item.year}</div>
        <div class="timeline-dot"></div>
        <div class="timeline-label">${check}${item.label.replace(/^✔\s*/, '')}</div>
      `;
      track.appendChild(el);

      // Animate only nearby years for performance (75 years)
      if (i < 12 || item.year % 10 === 0 || i === YEARS.length - 1) {
        gsap.fromTo(el, { opacity: 0, y: 24 }, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          delay: Math.min(i, 10) * 0.05,
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        });
      }
    });

    gsap.to(track, {
      scrollLeft: () => Math.min(track.scrollWidth * 0.15, 600),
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
