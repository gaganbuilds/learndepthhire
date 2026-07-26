document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     Mobile hamburger menu
  --------------------------------------------------------- */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navLinks = document.getElementById('navLinks');

  function closeMenu(){
    hamburgerBtn.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleMenu(){
    const isOpen = navLinks.classList.toggle('is-open');
    hamburgerBtn.classList.toggle('is-open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
  }

  hamburgerBtn.addEventListener('click', toggleMenu);

  // Close menu after a link is tapped (mobile UX)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when resizing back up to desktop width
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu();
  });

  /* ---------------------------------------------------------
     Live countdown timer for the offer banner
  --------------------------------------------------------- */
  const countdownEl = document.getElementById('countdown');

  // Target = 6 days 3h 23m 10s from first page load
  const target = new Date();
  target.setDate(target.getDate() + 6);
  target.setHours(target.getHours() + 3);
  target.setMinutes(target.getMinutes() + 23);
  target.setSeconds(target.getSeconds() + 10);

  function tick(){
    const now = new Date();
    let diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);
    const minutes = Math.floor(diff / (1000 * 60));
    diff -= minutes * (1000 * 60);
    const seconds = Math.floor(diff / 1000);

    countdownEl.textContent = `${days} days ${hours}h ${minutes}m ${seconds}s`;

    if (days === 0 && hours === 0 && minutes === 0 && seconds === 0){
      clearInterval(timerId);
    }
  }

  tick();
  const timerId = setInterval(tick, 1000);

});

/* =========================================================
   MENTORSHIP / STATS SECTION — scroll-triggered reveal
   Adds .is-visible to #mentorshipSection the first time it
   scrolls into the viewport, which fires the topline glow,
   the spotlight beam, the heading, and the stat cards
   (all defined in mentorship-section.css). Runs once, then
   disconnects — the effect won't replay on re-scroll.
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  const section = document.getElementById('mentorshipSection');
  if (!section) return;

  // Respect reduced-motion users: just show it immediately, no observer needed
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion){
    section.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        section.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.25,        // trigger once ~25% of the section is visible
    rootMargin: '0px 0px -80px 0px'
  });

  observer.observe(section);

});


/* =========================================================
   TESTIMONIALS SLIDER SECTION
   Centers the active card in the viewport by translating the
   track, so neighboring cards peek in on both sides. Includes
   auto-slide (pauses on hover/touch and after manual use),
   manual prev/next buttons, and window-resize recalculation.
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  const viewport = document.getElementById('testimonialViewport');
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');

  if (!viewport || !track || !prevBtn || !nextBtn) return;

  const cards = Array.from(track.children);
  let index = Math.floor(cards.length / 2); // start roughly centered in the set
  let autoTimer = null;
  const AUTO_DELAY = 4500;

  function goTo(newIndex){
    // wrap around in both directions
    index = (newIndex + cards.length) % cards.length;

    const card = cards[index];
    const offset = (viewport.clientWidth / 2) - (card.offsetLeft + card.offsetWidth / 2);
    track.style.transform = `translateX(${offset}px)`;

    cards.forEach((c, i) => c.classList.toggle('is-active', i === index));
  }

  function next(){ goTo(index + 1); }
  function prev(){ goTo(index - 1); }

  function startAuto(){
    stopAuto();
    autoTimer = setInterval(next, AUTO_DELAY);
  }

  function stopAuto(){
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = null;
  }

  function restartAutoAfterInteraction(){
    stopAuto();
    startAuto();
  }

  // manual controls
  nextBtn.addEventListener('click', () => { next(); restartAutoAfterInteraction(); });
  prevBtn.addEventListener('click', () => { prev(); restartAutoAfterInteraction(); });

  // pause on hover / touch, resume on leave
  viewport.addEventListener('mouseenter', stopAuto);
  viewport.addEventListener('mouseleave', startAuto);
  viewport.addEventListener('touchstart', stopAuto, { passive: true });
  viewport.addEventListener('touchend', startAuto, { passive: true });

  // keep the active card centered if the viewport is resized
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => goTo(index), 120);
  });

  // initial position (no transition on first paint)
  track.style.transition = 'none';
  goTo(index);
  requestAnimationFrame(() => {
    track.style.transition = '';
  });

  startAuto();

});

/* =========================================================
   CONTACT SECTION — submit via Web3Forms, no backend needed
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('contactForm');
  const status = document.getElementById('contactStatus');
  const submitBtn = document.getElementById('contactSubmitBtn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // simple honeypot check — if this hidden field got filled, it's a bot
    if (form.botcheck && form.botcheck.checked) return;

    submitBtn.disabled = true;
    status.textContent = 'Sending...';
    status.className = 'contact-status';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });

      const result = await response.json();

      if (result.success) {
        status.textContent = "Thanks! Your message has been sent — we'll get back to you soon.";
        status.classList.add('is-success');
        form.reset();
      } else {
        status.textContent = result.message || 'Something went wrong. Please try again.';
        status.classList.add('is-error');
      }
    } catch (err) {
      status.textContent = 'Network error — please check your connection and try again.';
      status.classList.add('is-error');
    } finally {
      submitBtn.disabled = false;
    }
  });

});