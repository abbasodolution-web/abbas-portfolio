(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');

  // Theme: follows the visitor's device until they choose; the choice is remembered.
  const themeBtn = document.querySelector('#theme');
  const applyTheme = theme => {
    root.dataset.theme = theme;
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#121417' : '#ffffff';
  };
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  themeBtn.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* works without storage */ }
  });

  document.querySelector('#year').textContent = new Date().getFullYear();

  // Mobile menu
  const menu = document.querySelector('#links'), burger = document.querySelector('#burger');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    if (open) menu.querySelector('a').focus();
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) setMenu(false); });

  menu.addEventListener('focusout', e => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== burger) setMenu(false);
  });

  // Load previews shortly before they scroll into view.
  const media = document.querySelectorAll('img[data-src]');
  const loadMedia = el => {
    if (el.dataset.srcset) el.srcset = el.dataset.srcset;
    el.src = el.dataset.src;
  };
  if ('IntersectionObserver' in window) {
    const loader = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        loader.unobserve(entry.target);
        loadMedia(entry.target);
      }
    }, { rootMargin: '400px 0px' });
    media.forEach(el => loader.observe(el));
  } else {
    media.forEach(loadMedia);
  }

  // Show the entire poster until the visitor chooses to play the video.
  const cover = document.querySelector('.video-cover');
  if (cover) {
    const video = cover.nextElementSibling;
    video.hidden = true;
    cover.hidden = false;
    cover.addEventListener('click', () => {
      cover.hidden = true;
      video.hidden = false;
      video.focus();
      video.play().catch(() => { /* Native controls remain available. */ });
    });
  }

  // Screenshot galleries
  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const slides = [...gallery.querySelectorAll('.gallery-stage figure')];
    const count = gallery.querySelector('.count');
    let i = 0;
    slides.slice(1).forEach(slide => { slide.hidden = true; });
    gallery.classList.add('enhanced');
    const pad = n => String(n).padStart(2, '0');
    const show = step => {
      slides[i].hidden = true;
      i = (i + step + slides.length) % slides.length;
      slides[i].hidden = false;
      count.textContent = pad(i + 1) + ' / ' + pad(slides.length);
    };
    show(0);
    gallery.querySelector('[data-prev]').addEventListener('click', () => show(-1));
    gallery.querySelector('[data-next]').addEventListener('click', () => show(1));
  });

  // The home page also has an Apps section. Keep the catalog link intact.
  if (document.getElementById('home')) {
    const links = [...menu.querySelectorAll('a')];
    const sections = links.map(a => document.getElementById(a.hash.slice(1) || 'apps'));
    let current;
    const highlight = () => {
      const marker = Math.max(96, innerHeight * 0.28);
      const atEnd = scrollY + innerHeight >= root.scrollHeight - 1;
      const active = atEnd ? links.at(-1) : links[sections.findLastIndex(s => s.getBoundingClientRect().top <= marker)];
      if (!active || current === active) return;
      links.forEach(link => link.removeAttribute('aria-current'));
      active.setAttribute('aria-current', active === links[0] ? 'page' : 'location');
      current = active;
    };
    addEventListener('scroll', highlight, { passive: true });
    addEventListener('resize', highlight);
    highlight();
  }

  // Legacy project URLs and links into collapsed sections.
  const openAnchor = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (target.hasAttribute('data-project-anchor')) {
      location.replace('projects.html' + location.hash);
      return;
    }
    const details = target.closest('details') || target.querySelector('[data-open-on-anchor]');
    if (details && !details.open) {
      details.open = true;
      target.scrollIntoView();
    }
  };
  addEventListener('hashchange', openAnchor);
  openAnchor();

  const catalog = document.querySelector('#catalog-tools');
  if (catalog) {
    const search = catalog.querySelector('#project-search');
    const count = catalog.querySelector('#project-count');
    const cards = [...document.querySelectorAll('#project-list .app')].map(card => ({
      card,
      categories: card.dataset.categories.split(' '),
      text: card.querySelector('.app-copy').textContent.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ')
    }));
    const filter = () => {
      const query = search.value.trim().toLowerCase().replace(/’/g, "'").split(/\s+/);
      const category = catalog.querySelector('input[name="category"]:checked').value;
      let shown = 0;
      cards.forEach(({ card, categories, text }) => {
        const matches = (category === 'all' || categories.includes(category))
          && query.every(word => text.includes(word));
        card.hidden = !matches;
        if (matches) shown += 1;
      });
      count.textContent = shown ? shown + (shown === 1 ? ' app' : ' apps') : 'No apps match. Try another search or category.';
    };
    catalog.addEventListener('input', filter);
    catalog.hidden = false;
    filter();
  }

  // Contact form: prepares an email draft or a WhatsApp message (no server)
  const form = document.querySelector('#form');
  if (!form) return;
  form.hidden = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    for (const name of ['name', 'message']) {
      const f = form.elements.namedItem(name);
      f.setCustomValidity(f.value.trim() ? '' : 'Please fill out this field.');
    }
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const text = d.get('message').trim() + '\n\nName: ' + d.get('name').trim() + '\nEmail: ' + d.get('email') + '\nBudget: ' + d.get('budget');
    const note = document.querySelector('#note');
    if (e.submitter && e.submitter.value === 'whatsapp') {
      const link = Object.assign(document.createElement('a'), { href: 'https://wa.me/923182335569?text=' + encodeURIComponent('Hello Abbas, I need help with Odoo.\n\n' + text), target: '_blank', rel: 'noopener' });
      document.body.append(link); link.click(); link.remove();
      note.textContent = 'WhatsApp opens with your text. Press send there.';
      return;
    }
    location.href = 'mailto:abbas031911@gmail.com?subject=' + encodeURIComponent('Odoo project enquiry from ' + d.get('name').trim()) + '&body=' + encodeURIComponent(text);
    note.textContent = 'Your email draft is ready. If no email app opens, write to abbas031911@gmail.com.';
  });
  form.querySelectorAll('input, textarea').forEach(f => f.addEventListener('input', () => f.setCustomValidity('')));
})();
