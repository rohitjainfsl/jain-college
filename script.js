/* ═══════════════════════════════════════════
   SAVJGC — script.js
═══════════════════════════════════════════ */

'use strict';

// ── Sticky nav shadow ────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

// ── Mobile hamburger ─────────────────────────
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
});

// Close nav when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// ── Scroll reveal ─────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ── Counter animation ─────────────────────────
function animateCounter(el, target, suffix, duration = 1800) {
  let start = null;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.floor(eased * target);
    el.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const hstat = entry.target;
        const target  = parseInt(hstat.dataset.target, 10);
        const suffix  = hstat.dataset.suffix || '';
        const numEl   = hstat.querySelector('.hstat-num');
        animateCounter(numEl, target, suffix);
        statsObserver.unobserve(hstat);
      }
    });
  },
  { threshold: 0.5 }
);
document.querySelectorAll('.hstat').forEach(el => statsObserver.observe(el));

// ── Testimonial carousel ──────────────────────
const track    = document.getElementById('testimonialTrack');
const dotsWrap = document.getElementById('tDots');
const prevBtn  = document.getElementById('tPrev');
const nextBtn  = document.getElementById('tNext');

const cards = Array.from(track.children);
let current  = 0;
let autoplayTimer;

// Build dots
cards.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 't-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Slide ${i + 1}`);
  dot.addEventListener('click', () => goTo(i));
  dotsWrap.appendChild(dot);
});

function getVisible() {
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 900) return 2;
  return 3;
}

function goTo(index) {
  const visible   = getVisible();
  const maxIndex  = Math.max(0, cards.length - visible);
  current = Math.max(0, Math.min(index, maxIndex));

  const gap      = 24;
  const cardW    = cards[0].offsetWidth;
  const offset   = current * (cardW + gap);
  track.style.transform = `translateX(-${offset}px)`;

  dotsWrap.querySelectorAll('.t-dot').forEach((d, i) => {
    d.classList.toggle('active', i === current);
  });
}

prevBtn.addEventListener('click', () => { resetAutoplay(); goTo(current - 1); });
nextBtn.addEventListener('click', () => { resetAutoplay(); goTo(current + 1); });

function startAutoplay() {
  autoplayTimer = setInterval(() => {
    const visible  = getVisible();
    const maxIndex = Math.max(0, cards.length - visible);
    goTo(current >= maxIndex ? 0 : current + 1);
  }, 4500);
}

function resetAutoplay() {
  clearInterval(autoplayTimer);
  startAutoplay();
}

// Touch swipe support
let touchStartX = 0;
track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 40) {
    resetAutoplay();
    goTo(diff > 0 ? current + 1 : current - 1);
  }
}, { passive: true });

window.addEventListener('resize', () => goTo(current));
startAutoplay();

// ── Admission form ────────────────────────────
const admissionForm = document.getElementById('admissionForm');
const formNote      = document.getElementById('formNote');

function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
function validatePhone(v) {
  return /^[\d\s+\-().]{7,15}$/.test(v);
}

admissionForm.addEventListener('submit', (e) => {
  e.preventDefault();
  formNote.textContent = '';
  formNote.style.color = '#2ecc71';

  const name  = admissionForm.fullName.value.trim();
  const email = admissionForm.email.value.trim();
  const phone = admissionForm.phone.value.trim();

  let valid = true;

  const nameInput  = admissionForm.fullName;
  const emailInput = admissionForm.email;
  const phoneInput = admissionForm.phone;

  [nameInput, emailInput, phoneInput].forEach(i => i.classList.remove('error'));

  if (name.length < 2) {
    nameInput.classList.add('error');
    valid = false;
  }
  if (!validateEmail(email)) {
    emailInput.classList.add('error');
    valid = false;
  }
  if (!validatePhone(phone)) {
    phoneInput.classList.add('error');
    valid = false;
  }

  if (!valid) {
    formNote.textContent = 'Please fill in all required fields correctly.';
    formNote.style.color = '#e74c3c';
    return;
  }

  // Redirect to the real admission form (no server-side submission needed)
  formNote.textContent = '✅ Thank you! Redirecting to the official admission form…';
  setTimeout(() => {
    window.open('https://avjain.org/admission-form/', '_blank');
    admissionForm.reset();
    formNote.textContent = '';
  }, 1800);
});

// ── Back to top ───────────────────────────────
const backToTop = document.getElementById('backToTop');
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── Smooth anchor scroll ──────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH    = navbar.offsetHeight;
      const topbarH = document.querySelector('.topbar')?.offsetHeight || 0;
      const y       = target.getBoundingClientRect().top + window.scrollY - navH - topbarH;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  });
});
