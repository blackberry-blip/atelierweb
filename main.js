/* ══ Intro curtain ══ */
document.body.style.overflow = 'hidden';

setTimeout(() => {
  document.body.classList.add('intro-done');
  setTimeout(() => {
    const intro = document.getElementById('intro');
    if (intro) intro.remove();
    if (window.innerWidth <= 600) {
      document.body.style.overflow = '';
      document.body.classList.add('mobile-mode');
      initMobilePages();
    } else {
      document.body.style.overflow = '';
    }
  }, 900);
}, 2400);

/* ══ Hero mouse parallax ══ */
const heroImg = document.getElementById('hero-img');
if (heroImg) {
  document.querySelector('.hero')?.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth  - 0.5) * 18;
    const y = (e.clientY / window.innerHeight - 0.5) * 14;
    heroImg.style.transform = `scale(1.08) translate(${x}px, ${y}px)`;
  });
  document.querySelector('.hero')?.addEventListener('mouseleave', () => {
    heroImg.style.transform = 'scale(1.08) translate(0,0)';
  });
}

/* ══ Nav shadow on scroll ══ */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
  // Hide float cta near hero
  const floatCta = document.getElementById('float-cta');
  if (floatCta) floatCta.style.opacity = window.scrollY > window.innerHeight * 0.7 ? '1' : '0';
}, { passive: true });

// Start float-cta hidden
const floatCta = document.getElementById('float-cta');
if (floatCta) {
  floatCta.style.opacity = '0';
  floatCta.style.transition = 'opacity 0.4s, transform 0.2s, box-shadow 0.2s, background 0.2s';
}

/* ══ Hamburger ══ */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('nav-menu');
hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navMenu.classList.toggle('open');
});
navMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  hamburger.classList.remove('open');
  navMenu.classList.remove('open');
}));

/* ══ Scroll reveal (IntersectionObserver) ══ */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) {
      el.target.classList.add('visible');
      revealObs.unobserve(el.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ══ Lightbox ══ */
const items  = Array.from(document.querySelectorAll('.art-card[data-src]'));
const lb     = document.getElementById('lightbox');
const lbImg  = document.getElementById('lb-img');
const lbTitle = document.getElementById('lb-title');
let current  = 0;

function openLb(i) {
  current = i;
  lbImg.src = items[current].dataset.src;
  lbTitle.textContent = items[current].dataset.title;
  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeLb() {
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
function navLb(dir) {
  current = (current + dir + items.length) % items.length;
  lbImg.src = items[current].dataset.src;
  lbTitle.textContent = items[current].dataset.title;
}

items.forEach((card, i) => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('.art-overlay')) return;
    openLb(i);
  });
});

document.getElementById('lb-close')?.addEventListener('click', closeLb);
document.getElementById('lb-prev')?.addEventListener('click', () => navLb(-1));
document.getElementById('lb-next')?.addEventListener('click', () => navLb(1));
lb?.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });

document.addEventListener('keydown', (e) => {
  if (!lb?.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLb();
  if (e.key === 'ArrowLeft')  navLb(-1);
  if (e.key === 'ArrowRight') navLb(1);
});

/* ══ MOBILE PAGE NAVIGATION ══ */

const mPageEls = [
  document.querySelector('.hero'),        // 0 = Home
  document.getElementById('portfolio'),   // 1 = Works
  document.getElementById('contact'),     // 2 = Contact
];

let mCurrentPage = 0;

function mNavigate(to) {
  if (to === mCurrentPage || to < 0 || to > 2) return;
  const from = mCurrentPage;
  const goingForward = to > from;

  // Move current page away
  mPageEls[from].classList.remove('m-active', 'm-behind', 'm-ahead');
  mPageEls[from].classList.add(goingForward ? 'm-behind' : 'm-ahead');

  // Bring target into view
  mPageEls[to].classList.remove('m-active', 'm-behind', 'm-ahead');
  mPageEls[to].classList.add('m-active');

  // Scroll sub-pages to top on arrival
  if (to !== 0) mPageEls[to].scrollTop = 0;

  // Show/hide main nav
  if (to === 0) {
    document.body.classList.remove('m-subpage');
  } else {
    document.body.classList.add('m-subpage');
    // Force float-cta visible on subpages
    const fCta = document.getElementById('float-cta');
    if (fCta) fCta.style.opacity = '1';
  }

  mCurrentPage = to;

  // Close hamburger menu if open
  document.getElementById('hamburger')?.classList.remove('open');
  document.getElementById('nav-menu')?.classList.remove('open');
}

function initMobilePages() {
  // Set initial page states
  mPageEls[0].classList.add('m-active');
  mPageEls[1].classList.add('m-ahead');
  mPageEls[2].classList.add('m-ahead');

  // Hero CTA buttons
  document.getElementById('m-btn-works')?.addEventListener('click', () => mNavigate(1));
  document.getElementById('m-btn-contact')?.addEventListener('click', () => mNavigate(2));

  // Back buttons
  document.getElementById('m-back-works')?.addEventListener('click', () => mNavigate(0));
  document.getElementById('m-back-contact')?.addEventListener('click', () => mNavigate(0));

  // Float CTA → contact page
  document.getElementById('float-cta')?.addEventListener('click', (e) => {
    e.preventDefault();
    mNavigate(2);
  });

  // Global link interceptor for all #anchor links
  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('mobile-mode')) return;
    const anchor = e.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (href === '#portfolio') { e.preventDefault(); mNavigate(1); }
    else if (href === '#contact') { e.preventDefault(); mNavigate(2); }
    else if (href === '#about' || href === '#top') { e.preventDefault(); mNavigate(0); }
  });

  // Nav menu links on mobile
  document.querySelectorAll('#nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
      // intercepted by the global handler above
      document.getElementById('hamburger')?.classList.remove('open');
      document.getElementById('nav-menu')?.classList.remove('open');
    });
  });

  // Swipe gesture: swipe right = back
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!document.body.classList.contains('mobile-mode')) return;
    if (lb?.classList.contains('open')) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dy) > Math.abs(dx) || Math.abs(dx) < 60) return;
    if (dx > 0 && mCurrentPage > 0) mNavigate(mCurrentPage - 1); // swipe right = back
  }, { passive: true });
}
