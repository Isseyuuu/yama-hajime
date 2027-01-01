(() => {
  'use strict';
  const mist = [...document.querySelectorAll('[data-mist]')];
  const photos = [...document.querySelectorAll('[data-parallax]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer;
  let frame = 0;

  const showAll = () => mist.forEach(element => element.classList.add('is-visible'));
  const render = () => {
    frame = 0;
    if (motion.matches) return;
    const viewport = window.innerHeight;
    photos.forEach(photo => {
      const scene = photo.closest('.scene');
      if (!scene) return;
      const bounds = scene.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > viewport) return;
      const progress = Math.max(0, Math.min(1, (viewport - bounds.top) / (viewport + bounds.height)));
      photo.style.transform = `translateY(${progress * -40}px)`;
    });
  };
  const schedule = () => {
    if (!motion.matches && !frame) frame = window.requestAnimationFrame(render);
  };
  const configure = () => {
    if (observer) observer.disconnect();
    if (motion.matches) {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      showAll();
      photos.forEach(photo => photo.style.removeProperty('transform'));
      return;
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.2) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.2 });
      mist.forEach(element => observer.observe(element));
    } else {
      showAll();
    }
    schedule();
  };

  // Opt into hidden states only after the content and observer are available.
  configure();
  document.documentElement.classList.add('js');
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  if (motion.addEventListener) motion.addEventListener('change', configure);
  else motion.addListener(configure);
})();
