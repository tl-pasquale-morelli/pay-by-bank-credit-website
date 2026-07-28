const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);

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
window.addEventListener('load', () => setTimeout(openModal, 500));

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

/* ---------- Panel visuals: idle float + pointer tilt (each panel tilts as its own rigid group) ---------- */
function attachCursorTilt(el, maxTilt) {
  if (!el) return;
  gsap.to(el, { y: -10, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  const setRotX = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
  const setRotY = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setRotY(px * maxTilt);
    setRotX(py * -maxTilt);
  });
  el.addEventListener('mouseleave', () => { setRotX(0); setRotY(0); });
}

if (!reduceMotion) {
  attachCursorTilt(document.querySelector('.panel1-visual .panel-stage'), 8);
  attachCursorTilt(document.querySelector('.panel2-visual .panel-stage'), 8);
}

/* ---------- Bed card: the one sticky, scroll-driven thread through all three stops ----------
   Base CSS position sits under panel 1's visual (right side, above the phone). From there:
   panel 1 -> panel 2 it moves left (panel 2's visual is on the left) and settles briefly,
   then panel 2 -> dreaming it drops to dock beside the installment schedule, where the
   sticky container (spanning #heroThread) ends and it resumes normal, non-sticky scroll. */
if (!reduceMotion) {
  gsap.set('#bedCard', { rotate: -6 });

  if (window.innerWidth > 900) {
    gsap.timeline({
      scrollTrigger: {
        trigger: '#heroThread',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
      },
    })
      .to('#bedCard', { x: -600, y: 160, scale: 0.85, rotate: -3, duration: 1 })
      .to('#bedCard', { x: -600, y: 160, duration: 0.4 }) // brief pause in panel 2
      // Docks beside the schedule, comfortably inside the lavender band — no extra
      // rotateY here (that's what was reading as a "stretched" distortion before).
      .to('#bedCard', { x: -560, y: 260, scale: 0.7, rotate: -6, duration: 1.4 });
  }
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

/* ---------- Explore section: floating parallax products ---------- */
if (!reduceMotion) {
  gsap.utils.toArray('.floater').forEach((el, i) => {
    gsap.to(el, {
      y: i % 2 === 0 ? -60 : 60,
      scrollTrigger: {
        trigger: '.explore',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    });
  });
}

/* ---------- App CTA: phone drifts at a different rate than the lavender card ---------- */
if (!reduceMotion) {
  gsap.to('#ctaPhone', {
    y: -70,
    ease: 'none',
    scrollTrigger: {
      trigger: '.app-cta',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
    },
  });
}
