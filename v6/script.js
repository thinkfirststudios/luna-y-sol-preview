/* Luna y Sol v6: script.js

   BOOKING LINKS: each stylist's Fresha page lives in BOOKING below.
   - "Book with Hector/Sarah" buttons (data-stylist) go straight to that stylist.
   - Every other "Book" button opens a chooser for the two.
   - Without JavaScript, general Book buttons fall back to the stylists page. */

const BOOKING = {
  hector: {
    name: 'Hector',
    role: 'Curl specialist',
    url: 'https://www.fresha.com/a/hector-luna-y-sol-pasadena-300-east-colorado-blvd-unit-241-cbuogd77/all-offer?menu=true&pId=757938',
  },
  sarah: {
    name: 'Sarah',
    role: 'Cut and color specialist',
    url: 'https://www.fresha.com/a/sarah-luna-y-sol-pasadena-300-east-colorado-boulevard-unit-241-kzy2sj7s',
  },
};

function buildBookingDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'book-dialog';
  dialog.setAttribute('aria-labelledby', 'book-dialog-title');
  const choices = Object.values(BOOKING).map(s => `
      <a class="book-choice" href="${s.url}" target="_blank" rel="noopener">
        <span><strong>${s.name}</strong><span class="book-role">${s.role}</span></span>
        <span class="book-go">Book with ${s.name}<span class="sr-only"> (opens Fresha in a new tab)</span></span>
      </a>`).join('');
  dialog.innerHTML = `
    <div class="book-dialog-inner">
      <button class="book-dialog-close" type="button" aria-label="Close">&times;</button>
      <h2 id="book-dialog-title">Who's doing your hair?</h2>
      <p class="book-note">Booking opens on Fresha in a new tab.</p>
      <div class="book-choices">${choices}</div>
    </div>`;
  document.body.appendChild(dialog);
  dialog.querySelector('.book-dialog-close').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('.book-choice').forEach(a => a.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  return dialog;
}

document.addEventListener('DOMContentLoaded', () => {
  // Booking buttons
  document.querySelectorAll('.book-btn[data-stylist]').forEach(btn => {
    const s = BOOKING[btn.dataset.stylist];
    if (!s) return;
    btn.href = s.url;
    btn.target = '_blank';
    btn.rel = 'noopener';
  });
  const bookDialog = typeof HTMLDialogElement === 'function' ? buildBookingDialog() : null;
  document.querySelectorAll('.book-btn:not([data-stylist])').forEach(btn => {
    btn.setAttribute('href', 'stylists.html');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', e => {
      if (!bookDialog) return;
      e.preventDefault();
      bookDialog.showModal();
    });
  });

  // Header line on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const tick = () => header.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', tick, { passive: true });
    tick();
  }

  // Mobile nav
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    const open = () => {
      nav.style.setProperty('--nav-top', `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
      toggle.classList.add('open'); nav.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      toggle.classList.remove('open'); nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', () => nav.classList.contains('open') ? close() : open());
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { close(); toggle.focus(); }
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 1120 && nav.classList.contains('open')) close(); });
  }

  // Active nav link
  const file = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(a => {
    if (a.getAttribute('href') === file) a.setAttribute('aria-current', 'page');
  });

  // Gentle fade-ups (off for reduced motion, handled in CSS too)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('[data-reveal]');
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => io.observe(el));

    // Footer columns: own observer with no bottom margin, so the last row still fires at the very bottom of the page
    const footerIo = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        footerIo.unobserve(en.target);
      });
    }, { threshold: 0 });
    document.querySelectorAll('[data-footer-reveal]').forEach(el => footerIo.observe(el));

    // Headings: word-by-word "fade-in-blur" reveal (21st.dev TextReveal, rebuilt without React).
    // Screen readers get the whole heading from a visually hidden copy; the animated words are aria-hidden.
    const splitWords = el => {
      if ([...el.childNodes].some(n => n.nodeType !== 3)) return false; // plain-text headings only
      const text = el.textContent;
      const parts = text.split(/([ \t\n]+)/); // keeps non-breaking spaces inside their word
      let i = 0;
      el.textContent = '';
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = text.trim();
      el.appendChild(sr);
      parts.forEach(part => {
        if (!part) return;
        if (/^[ \t\n]+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'tr-word';
        w.setAttribute('aria-hidden', 'true');
        w.style.setProperty('--i', i++);
        w.textContent = part;
        el.appendChild(w);
      });
      el.classList.add('tr');
      return true;
    };
    const heads = [...document.querySelectorAll('.duo-name, .duo-tag, .h2, .page-h1, .closing h2, .visit-h3')].filter(splitWords);
    const heroHeads = heads.filter(h => h.closest('.hero'));
    const headIo = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('tr-on');
        headIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.2 });
    heads.filter(h => !heroHeads.includes(h)).forEach(h => headIo.observe(h));
    const playHero = () => requestAnimationFrame(() => heroHeads.forEach(h => h.classList.add('tr-on')));
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(playHero);
  }
});
