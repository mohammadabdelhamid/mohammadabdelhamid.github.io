(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');
  const bar = document.getElementById('progress-bar');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax] img'));

  // intro
  requestAnimationFrame(() => document.body.classList.add('is-loaded'));

  // reveal on scroll
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  reveals.forEach((el) => {
    const group = el.parentElement;
    const siblings = group ? Array.from(group.children).filter((c) => c.classList.contains('reveal')) : [];
    const i = siblings.indexOf(el);
    if (i > 0 && i < 6) el.style.transitionDelay = (i * 90) + 'ms';
  });

  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }

  // hero shots: scale-in when they enter
  const heroShots = Array.from(document.querySelectorAll('.shot--hero'));
  if ('IntersectionObserver' in window && !reduced) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io2.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    heroShots.forEach((el) => io2.observe(el));
  } else {
    heroShots.forEach((el) => el.classList.add('in-view'));
  }

  // scroll: nav state, progress, parallax
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('nav--solid', y > 24);

    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      bar.style.width = pct.toFixed(2) + '%';
    }

    if (!reduced && window.innerWidth >= 768) {
      const vh = window.innerHeight;
      parallaxItems.forEach((img) => {
        const fig = img.closest('[data-parallax]');
        if (!fig) return;
        const r = fig.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const progress = (r.top + r.height / 2 - vh / 2) / vh; // -1 .. 1
        const shift = Math.max(-26, Math.min(26, progress * -26));
        img.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
      });
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // cursor dot (desktop, fine pointer only)
  if (window.matchMedia('(pointer: fine)').matches && !reduced) {
    const dot = document.createElement('div');
    dot.className = 'cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;

    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      dot.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) translate(-50%,-50%)';
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      dot.classList.add('is-on');
      const link = e.target.closest('a, button');
      dot.classList.toggle('is-link', !!link);
      if (!raf) loop();
    }, { passive: true });

    window.addEventListener('pointerdown', () => { dot.style.opacity = '0.6'; });
    window.addEventListener('pointerup', () => { dot.style.opacity = ''; });
    document.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
  }
})();
