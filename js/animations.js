/**
 * GSAP Animations & Scroll Triggers
 */
const Animations = (() => {
  function init() {
    gsap.registerPlugin(ScrollTrigger);

    animateWelcome();
    animateSections();
    animateScrollProgress();
  }

  function animateWelcome() {
    const elements = document.querySelectorAll('#welcome [data-animate]');
    gsap.set(elements, { opacity: 0, y: 30 });
    gsap.to(elements, {
      opacity: 1,
      y: 0,
      duration: 1,
      stagger: 0.15,
      delay: 0.3,
      ease: 'power3.out',
    });

    gsap.from('.title-name', {
      scale: 0.8,
      opacity: 0,
      duration: 1.2,
      delay: 0.5,
      ease: 'power4.out',
    });
  }

  function animateSections() {
    const sections = document.querySelectorAll('.section:not(#welcome)');

    sections.forEach(section => {
      const header = section.querySelector('.section-header');
      if (header) {
        gsap.from(header, {
          opacity: 0,
          y: 50,
          duration: 0.8,
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
          },
        });
      }
    });

  }

  function animateScrollProgress() {
    /* Handled via Lenis scroll in main.js */
  }

  function revealSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    section.classList.add('revealed');
    gsap.fromTo(section, { opacity: 0, y: 40 }, {
      opacity: 1, y: 0, duration: 1, ease: 'power3.out',
    });
  }

  function scrollToSection(target, lenis) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;

    if (lenis) {
      lenis.scrollTo(el, { offset: 0, duration: 2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return { init, revealSection, scrollToSection };
})();
