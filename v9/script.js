/* Luna y Sol v6: script.js

   BOOKING LINKS: each stylist's Fresha page lives in BOOKING below.
   - "Book with Sarah/Hector" buttons (data-stylist) go straight to that stylist. Sarah is listed first everywhere.
   - Every other "Book" button opens a chooser for the two.
   - Without JavaScript, general Book buttons fall back to the stylists page. */

const BOOKING = {
  sarah: {
    name: 'Sarah',
    role: 'Owner & curly hair specialist',
    best: 'Curly hair and lived-in color, like balayage and highlights',
    url: 'https://www.fresha.com/a/sarah-luna-y-sol-pasadena-300-east-colorado-boulevard-unit-241-kzy2sj7s',
  },
  hector: {
    name: 'Hector',
    role: 'Curl specialist, dry cutting',
    best: 'A dry cut, curl by curl, that brings your curl pattern back',
    url: 'https://www.fresha.com/a/hector-luna-y-sol-pasadena-300-east-colorado-blvd-unit-241-cbuogd77/all-offer?menu=true&pId=757938',
  },
};

function buildBookingDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'book-dialog';
  dialog.setAttribute('aria-labelledby', 'book-dialog-title');
  const choices = Object.values(BOOKING).map(s => `
      <a class="book-choice" href="${s.url}" target="_blank" rel="noopener">
        <span><strong>${s.name}</strong><span class="book-role">${s.role}</span><span class="book-best">Best for: ${s.best}</span></span>
        <span class="book-go">Book with ${s.name}<span class="sr-only"> (opens Fresha in a new tab)</span></span>
      </a>`).join('');
  dialog.innerHTML = `
    <div class="book-dialog-inner">
      <button class="book-dialog-close" type="button" aria-label="Close">&times;</button>
      <h2 id="book-dialog-title">Who's doing your hair?</h2>
      <p class="book-note">Not sure? Either one starts with a consultation. Booking opens on Fresha in a new tab.</p>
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

  // Slide tabs: a dark block follows the hovered or focused nav link and returns to the current page
  const navList = document.querySelector('.main-nav ul');
  if (navList) {
    const cursor = document.createElement('li');
    cursor.className = 'nav-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    navList.appendChild(cursor);
    const links = [...navList.querySelectorAll('a')];
    const current = links.find(a => a.getAttribute('aria-current') === 'page') || null;
    const moveTo = a => {
      links.forEach(l => l.classList.toggle('is-under', l === a));
      if (!a) { cursor.style.opacity = '0'; return; }
      const li = a.parentElement;
      cursor.style.width = `${li.offsetWidth}px`;
      cursor.style.transform = `translateX(${li.offsetLeft}px)`;
      cursor.style.opacity = '1';
    };
    links.forEach(a => {
      a.addEventListener('mouseenter', () => moveTo(a));
      a.addEventListener('focus', () => moveTo(a));
    });
    navList.addEventListener('mouseleave', () => moveTo(current));
    navList.addEventListener('focusout', e => { if (!navList.contains(e.relatedTarget)) moveTo(current); });
    const place = () => {
      cursor.classList.add('no-anim');
      moveTo(current);
      void cursor.offsetWidth;
      cursor.classList.remove('no-anim');
    };
    place();
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(place);
    window.addEventListener('resize', place);
  }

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
    // Plays when a quarter of each piece is on screen, and again every time you scroll back down to it
    const footerIo = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) en.target.classList.add('is-in');
        else if (en.boundingClientRect.top > 0) en.target.classList.remove('is-in');
      });
    }, { threshold: 0.25 });
    document.querySelectorAll('[data-footer-reveal]').forEach(el => footerIo.observe(el));

    // Review marquee: copy the cards once (hidden from screen readers) so the row loops seamlessly
    document.querySelectorAll('[data-marquee]').forEach(m => {
      const track = m.querySelector('.marquee-track');
      if (!track) return;
      [...track.children].forEach(card => {
        const copy = card.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('[role="img"]').forEach(n => n.removeAttribute('role'));
        track.appendChild(copy);
      });
      m.classList.add('marquee--on');
    });
    // Pause control: moving content must be stoppable by keyboard and touch users too (WCAG 2.2.2)
    document.querySelectorAll('.marquee-toggle').forEach(btn => {
      const m = btn.closest('section').querySelector('.marquee--on');
      if (!m) return;
      btn.hidden = false;
      btn.addEventListener('click', () => {
        const paused = m.classList.toggle('is-paused');
        btn.setAttribute('aria-pressed', String(paused));
        btn.textContent = paused ? 'Play reviews' : 'Pause reviews';
      });
    });

    // Headings: word-by-word "fade-in-blur" reveal (21st.dev TextReveal, rebuilt without React).
    // Screen readers get the whole heading from a visually hidden copy; the animated words are aria-hidden.
    const splitWords = el => {
      // Plain text, plus an optional <span class="gold-word"> that animates as one word
      const nodes = [...el.childNodes];
      if (nodes.some(n => n.nodeType === 1 && !n.classList.contains('gold-word') && !n.classList.contains('script'))) return false;
      if (nodes.some(n => n.nodeType !== 1 && n.nodeType !== 3)) return false;
      const text = el.textContent;
      let i = 0;
      el.textContent = '';
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = text.trim();
      el.appendChild(sr);
      const word = () => {
        const w = document.createElement('span');
        w.className = 'tr-word';
        w.setAttribute('aria-hidden', 'true');
        w.style.setProperty('--i', i++);
        el.appendChild(w);
        return w;
      };
      let glue = null; // a word ending in a non-breaking space stays with the gold word after it
      nodes.forEach(n => {
        if (n.nodeType === 1) {
          const w = glue || word();
          if (n.classList.contains('script')) w.classList.add('tr-block');
          w.appendChild(n);
          glue = null;
          return;
        }
        const parts = n.textContent.split(/([ \t\n]+)/); // non-breaking spaces stay inside their word
        parts.forEach((part, k) => {
          if (!part) return;
          if (/^[ \t\n]+$/.test(part)) { el.appendChild(document.createTextNode(' ')); glue = null; return; }
          const w = word();
          w.textContent = part;
          glue = (k === parts.length - 1 && / $/.test(part)) ? w : null;
        });
      });
      el.classList.add('tr');
      return true;
    };
    const heads = [...document.querySelectorAll('.duo-name, .h2, .page-h1, .closing h2, .visit-h3')].filter(splitWords);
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

    // Hero tagline: a band of gold shimmers left to right across the line (the line is visible from the first frame)
    // (21st.dev DiaText, rebuilt without React; brand gold and warm white instead of its rainbow).
    const tag = document.querySelector('.duo-tag');
    if (tag) {
      const root = getComputedStyle(document.documentElement);
      const WHITE = root.getPropertyValue('--white').trim(), GOLD = root.getPropertyValue('--gold').trim();
      const BAND = [GOLD, WHITE, GOLD], HALF = 17;
      const parts = [];
      [...tag.childNodes].forEach(n => {
        let el = n;
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          el = document.createElement('span');
          el.textContent = n.textContent;
          n.replaceWith(el);
        }
        el.classList.add('dia-part');
        el.dataset.end = el.classList.contains('gold-word') ? GOLD : WHITE;
        parts.push(el);
      });
      const gradient = (pos, end) => {
        const a = pos - HALF, b = pos + HALF, stops = [];
        if (a > 0) stops.push(`${end} 0%`, `${end} ${a.toFixed(2)}%`);
        BAND.forEach((c, i) => stops.push(`${c} ${(a + (i / (BAND.length - 1)) * HALF * 2).toFixed(2)}%`));
        if (b < 100) stops.push(`${end} ${b.toFixed(2)}%`, `${end} 100%`); // text stays visible ahead of the band: no empty gap
        return `linear-gradient(90deg, ${stops.join(', ')})`;
      };
      const paint = pos => {
        const line = tag.getBoundingClientRect();
        parts.forEach(p => {
          const r = p.getBoundingClientRect();
          p.style.backgroundSize = `${line.width}px 100%`;
          p.style.backgroundPosition = `${line.left - r.left}px 0`;
          p.style.backgroundImage = gradient(pos, p.dataset.end);
        });
      };
      const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
      tag.classList.add('dia');
      paint(-HALF);
      const sweep = () => {
        const start = performance.now(), dur = 1500;
        const step = now => {
          const t = Math.min(1, (now - start) / dur);
          paint(-HALF + ease(t) * (100 + 2 * HALF));
          if (t < 1) return requestAnimationFrame(step);
          tag.classList.remove('dia');
          parts.forEach(p => { p.style.backgroundImage = ''; });
        };
        requestAnimationFrame(step);
      };
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(sweep, 250)); // shimmer passes over text that is already showing
    }
  }
});
