/**
 * Timeline Module — horizontal scrollable future timeline
 */
const TimelineModule = (() => {
  const YEARS = [
    { year: 2026, label: '✔ First Year With Me', active: true },
    { year: 2027, label: 'Coming Soon', active: false },
    { year: 2028, label: 'Coming Soon', active: false },
    { year: 2029, label: 'Coming Soon', active: false },
    { year: 2030, label: 'Coming Soon', active: false },
    { year: 2031, label: 'Coming Soon', active: false },
    { year: 2032, label: 'Coming Soon', active: false },
    { year: 2033, label: 'Coming Soon', active: false },
    { year: 2034, label: 'Coming Soon', active: false },
    { year: 2035, label: 'Coming Soon', active: false },
  ];

  function init() {
    const track = document.getElementById('timeline-track');
    if (!track) return;

    YEARS.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = `timeline-item${item.active ? ' timeline-item--active' : ''}`;
      el.innerHTML = `
        <div class="timeline-year">${item.year}</div>
        <div class="timeline-dot"></div>
        <div class="timeline-label">${item.label}</div>
      `;
      track.appendChild(el);

      gsap.fromTo(el, { opacity: 0, y: 30 }, {
        opacity: 1, y: 0, duration: 0.6, delay: i * 0.1,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });
    });

    gsap.to(track, {
      scrollLeft: 200,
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
