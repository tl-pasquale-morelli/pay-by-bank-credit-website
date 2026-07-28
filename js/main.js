const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Announcement bar ---------- */
const announceBar = document.getElementById('announceBar');
document.getElementById('announceClose').addEventListener('click', () => {
  announceBar.classList.add('is-hidden');
});

/* ---------- Rebrand modal ---------- */
const modalOverlay = document.getElementById('modalOverlay');
const openModal = () => modalOverlay.classList.add('is-open');
const closeModal = () => modalOverlay.classList.remove('is-open');
document.getElementById('modalClose').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
// ?nomodal disables the auto-open (useful for screenshots/tests); the modal itself stays functional.
if (!new URLSearchParams(window.location.search).has('nomodal')) {
  window.addEventListener('load', () => setTimeout(openModal, 500));
}

/* ---------- Scroll reveals ---------- */
const revealEls = document.querySelectorAll('[data-reveal]');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });
revealEls.forEach((el) => revealObserver.observe(el));

if (reduceMotion) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Panel visuals: cursor tilt driven by the mouse position on the whole
   screen (not just on hover). Each stage tilts toward the cursor relative to its own
   center, eased with a small lerp so the motion feels fluid. ---------- */
const tuneMode = new URLSearchParams(window.location.search).has('tune');
if (!reduceMotion && !tuneMode) {
  // Each entry: the element to tilt + a base transform to preserve (the dreaming bed
  // has a rotate(-2deg) baseline in CSS that an inline transform would override).
  const tiltStages = [
    { sel: '.panel1-visual .panel-stage', base: '' },
    { sel: '.panel2-visual .panel-stage', base: '' },
    { sel: '.dreaming-bed', base: ' rotate(-2deg)' },
  ]
    .map(({ sel, base }) => ({ stage: document.querySelector(sel), base }))
    .filter(({ stage }) => stage)
    .map(({ stage, base }) => ({ stage, base, x: 0, y: 0, tx: 0, ty: 0 }));

  if (tiltStages.length) {
    const MAX_TILT = 8;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let raf = null;

    const tick = () => {
      let settled = true;
      tiltStages.forEach((s) => {
        const rect = s.stage.getBoundingClientRect();
        // Skip offscreen stages, but keep easing toward rest.
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          // Normalize the cursor offset against the viewport so the tilt spans the whole screen.
          s.tx = Math.max(-1, Math.min(1, (mouseX - cx) / (window.innerWidth / 2))) * MAX_TILT;
          s.ty = Math.max(-1, Math.min(1, (mouseY - cy) / (window.innerHeight / 2))) * -MAX_TILT;
        }
        s.x += (s.tx - s.x) * 0.12;
        s.y += (s.ty - s.y) * 0.12;
        if (Math.abs(s.tx - s.x) > 0.01 || Math.abs(s.ty - s.y) > 0.01) settled = false;
        s.stage.style.transform = `rotateX(${s.y.toFixed(2)}deg) rotateY(${s.x.toFixed(2)}deg)${s.base}`;
      });
      raf = settled ? null : requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      wake();
    }, { passive: true });
    window.addEventListener('scroll', wake, { passive: true });
  }
}

/* ---------- Scroll parallax: explore floaters + app CTA phone ----------
   Offsets are driven by the parent section's position (not the element's own rect,
   which would feed back into itself) and applied via a --par custom property so they
   compose with each element's base transform in CSS. Each floater gets a distinct
   speed (proxy for depth/z) so they don't all drift at the same rate — closer
   "objects" (faster speed) move more than farther ones, per floater size. */
if (!reduceMotion) {
  const parallaxItems = [];
  // Bigger floater = visually "closer" = stronger parallax; smaller = farther = weaker.
  // Read each floater's own rendered width and scale speed magnitude to it (direction
  // alternates per element for visual variety, independent of size).
  const floaters = [...document.querySelectorAll('.explore .floater')];
  const widths = floaters.map((el) => el.getBoundingClientRect().width);
  const minW = Math.min(...widths);
  const maxW = Math.max(...widths);
  const range = maxW - minW || 1;
  const MIN_SPEED = 0.08;
  const MAX_SPEED = 0.22;
  floaters.forEach((el, i) => {
    const depth = (widths[i] - minW) / range; // 0 = smallest/farthest, 1 = biggest/closest
    const magnitude = MIN_SPEED + depth * (MAX_SPEED - MIN_SPEED);
    parallaxItems.push({ el, section: el.closest('section'), speed: i % 2 === 0 ? magnitude : -magnitude });
  });
  const ctaPhone = document.getElementById('ctaPhone');
  if (ctaPhone) parallaxItems.push({ el: ctaPhone, section: ctaPhone.closest('section'), speed: 0.14 });

  let ticking = false;
  const updateParallax = () => {
    const viewportCenter = window.innerHeight / 2;
    parallaxItems.forEach(({ el, section, speed }) => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
      const delta = (rect.top + rect.height / 2) - viewportCenter;
      el.style.setProperty('--par', `${(delta * speed).toFixed(1)}px`);
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); }
  }, { passive: true });
  updateParallax();
}

/* ---------- Dev tune panel (?tune) ---------- */
if (tuneMode) {
  const s = document.createElement('script');
  s.src = 'js/tune.js';
  window.addEventListener('load', () => document.body.appendChild(s));
}

/* ---------- Category cards: tilt toward cursor position ---------- */
if (!reduceMotion) {
  document.querySelectorAll('.category-card').forEach((card) => {
    card.addEventListener('mouseenter', () => card.classList.add('is-tracking'));
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) translateY(-6px) rotateX(${py * -16}deg) rotateY(${px * 16}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-tracking');
      card.style.transform = '';
    });
  });
}
