/* Crewdesk site script (vanilla JS) */
(() => {
  'use strict';

  /* EDIT: company details. Empty values keep the placeholders. */
  const CONFIG = {
    EMAIL: 'contact@crewdeskltd.com',
    PHONE: '',
    ADDRESS: '',
    WHATSAPP: '',      // digits only, e.g. 234XXXXXXXXXX
    FORM_ENDPOINT: 'https://formsubmit.co/ajax/12848dc3431267749177dfa129378280', // delivers to contact@
  };

  /* EDIT: real projects only. images: ['images/a.jpg', 'images/b.jpg'] */
  const PROJECTS = [
    {
      "name": "Illuminated 4-bedroom duplex",
      "category": "Residential construction",
      "status": "Completed",
      "location": "Woji, Port Harcourt, Rivers State",
      "description": "A 4-bedroom duplex with a white and dark-grey facade, a sloping roofline, recessed exterior lighting, a carport and a paved compound.",
      "images": [
        "images/project1.jpg"
      ]
    },
    {
      "name": "Contemporary 4-bedroom duplex",
      "category": "Residential construction",
      "status": "Completed",
      "location": "Port Harcourt, Rivers State",
      "description": "A 4-bedroom duplex with layered flat rooflines, a full-height dark glazed bay with timber-tone slats, a glass-railed balcony and a fenced frontage.",
      "images": [
        "images/project2.jpg"
      ]
    },
    {
      "name": "Grey minimalist 4-bedroom duplex",
      "category": "Residential construction",
      "status": "Completed",
      "location": "Port Harcourt, Rivers State",
      "description": "A 4-bedroom duplex with clean grey elevations, tall black-framed windows, a glass balcony and a two-tone zigzag paved forecourt.",
      "images": [
        "images/project3.jpg"
      ]
    },
    {
      "name": "White 4-bedroom duplex",
      "category": "Residential construction",
      "status": "Completed",
      "location": "Port Harcourt, Rivers State",
      "description": "A 4-bedroom duplex with a columned entrance, fluted vertical details, a covered balcony and a tiled compound.",
      "images": [
        "images/project4.jpg"
      ]
    },
    {
      "name": "Columned 4-bedroom duplex",
      "category": "Residential construction",
      "status": "Completed",
      "location": "Port Harcourt, Rivers State",
      "description": "A 4-bedroom duplex in cream and grey, with slender columns, vertical fins, private balconies and an interlocking paved forecourt.",
      "images": [
        "images/project5.jpg"
      ]
    },
    {
      "name": "Timber-accent 4-bedroom duplex",
      "category": "Residential construction",
      "status": "Completed",
      "location": "Port Harcourt, Rivers State",
      "description": "A 4-bedroom duplex with a crisp white facade, a timber-look feature panel, narrow vertical windows and a wide private driveway.",
      "images": [
        "images/project6.jpg"
      ]
    },
    {
      "name": "4-bedroom duplex terrace",
      "category": "Residential construction",
      "status": "Ongoing",
      "location": "Port Harcourt, Rivers State",
      "description": "4-bedroom duplexes with angled white balconies, glass railings, textured grey columns and covered parking, with final works in progress.",
      "images": [
        "images/project7.jpg"
      ]
    }
  ];

  const Log = { warn: (...a) => console.warn(...a) };

  /* ==============================================================
     4. DOM HELPERS
     ============================================================== */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const on = (el, evt, handler, opts) => el && el.addEventListener(evt, handler, opts);

  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') node.className = v;
      else if (k === 'dataset') Object.assign(node.dataset, v);
      else if (k === 'html') node.innerHTML = v;             // caller must pre-escape
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined) node.setAttribute(k, v);
    }
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  };

  const clear = (node) => { while (node && node.firstChild) node.removeChild(node.firstChild); };
  const refreshIcons = () => {
    try {
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    } catch (err) {
      Log.warn('refreshIcons: icon library unavailable or failed to run', err);
    }
  };
  const qsGet = (name) => new URLSearchParams(location.search).get(name);

  /* ==============================================================
     6. SECURITY — XSS PREVENTION / SANITIZATION / ESCAPING
     ============================================================== */
  const escapeHTML = (str) => String(str ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const sanitizeInput = (str, max = 2000) => String(str ?? '').replace(/[\u0000-\u001F\u007F]/g, '').slice(0, max).trim();

  /* ==============================================================
     8. VALIDATORS
     ============================================================== */
  const Validate = {
    required: (v) => String(v ?? '').trim().length > 0,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()),
    minLen: (v, n) => String(v ?? '').trim().length >= n,
    phone: (v) => /^[+\d][\d\s-]{6,}$/.test(String(v || '').trim()),
  };

  /* ==============================================================
     14. NOTIFICATION MANAGER (toasts)
     ============================================================== */
  const Notify = (() => {
    let stack;
    const icons = {
      success: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
      error: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      warning: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    };
    const ensure = () => { if (!stack) { stack = el('div', { class: 'toast-stack', 'aria-live': 'polite', role: 'status' }); document.body.appendChild(stack); } return stack; };
    const show = (msg, type = 'success', ms = 3200) => {
      const t = el('div', { class: `toast ${type}` });
      t.innerHTML = `<span class="ti">${icons[type] || icons.info}</span><span>${escapeHTML(msg)}</span>`;
      ensure().appendChild(t);
      requestAnimationFrame(() => t.classList.add('show'));
      const close = () => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); };
      const timer = setTimeout(close, ms);
      on(t, 'click', () => { clearTimeout(timer); close(); });
      return close;
    };
    return {
      show, success: (m, ms) => show(m, 'success', ms), error: (m, ms) => show(m, 'error', ms || 4500),
      warning: (m, ms) => show(m, 'warning', ms), info: (m, ms) => show(m, 'info', ms),
    };
  })();

  /* ==============================================================
     16. MODAL MANAGER (with focus trap + escape handling)
     ============================================================== */
  const Modal = (() => {
    let active = null, lastFocused = null;
    const focusable = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';
    const trap = (e) => {
      if (e.key !== 'Tab' || !active) return;
      const nodes = $$(focusable, active).filter((n) => n.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    return {
      open(id) {
        const bg = typeof id === 'string' ? document.getElementById(id) : id;
        if (!bg) return;
        lastFocused = document.activeElement;
        bg.classList.add('on'); bg.setAttribute('aria-hidden', 'false');
        active = bg; document.body.style.overflow = 'hidden';
        setTimeout(() => { const f = $(focusable, bg); f && f.focus(); }, 40);
        document.addEventListener('keydown', trap);
      },
      close(id) {
        const bg = id ? (typeof id === 'string' ? document.getElementById(id) : id) : active;
        if (!bg) return;
        bg.classList.remove('on'); bg.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        document.removeEventListener('keydown', trap);
        if (active === bg) active = null;
        lastFocused && lastFocused.focus?.();
      },
      init() {
        on(document, 'click', (e) => {
          if (e.target.classList?.contains('modal-bg')) this.close(e.target);
          const closer = e.target.closest('[data-modal-close]');
          if (closer) this.close(closer.closest('.modal-bg'));
          const opener = e.target.closest('[data-modal-open]');
          if (opener) this.open(opener.dataset.modalOpen);
        });
        on(document, 'keydown', (e) => { if (e.key === 'Escape' && active) this.close(); });
      },
    };
  })();

  /* ==============================================================
     17. DRAWER MANAGER (mobile nav)
     Expects markup: #<id> (panel) + #<id>-bg (backdrop), both toggle the
     shared ".on" class. e.g.
     #mobile-nav / #mobile-nav-bg.
     ============================================================== */
  const Drawer = {
    open(id) { const d = document.getElementById(id); if (!d) return; d.classList.add('on'); const bg = document.getElementById(`${id}-bg`); bg && bg.classList.add('on'); document.body.style.overflow = 'hidden'; },
    close(id) { const d = document.getElementById(id); if (!d) return; d.classList.remove('on'); const bg = document.getElementById(`${id}-bg`); bg && bg.classList.remove('on'); document.body.style.overflow = ''; },
    init() {
      on(document, 'click', (e) => {
        const o = e.target.closest('[data-drawer-open]'); if (o) this.open(o.dataset.drawerOpen);
        const c = e.target.closest('[data-drawer-close]'); if (c) this.close(c.dataset.drawerClose || c.closest('[class*="-bg"]')?.id.replace('-bg', '') || c.closest('.mobile-nav')?.id);
        if (e.target.id?.endsWith('-bg')) this.close(e.target.id.replace('-bg', ''));
      });
      on(document, 'keydown', (e) => { if (e.key === 'Escape') { this.close('mobile-nav'); } });
    },
  };

  /* Accordion */
  on(document, 'click', (e) => {
    const head = e.target.closest('.accordion-head');
    if (!head) return;
    const open = head.closest('.accordion-item').classList.toggle('open');
    head.setAttribute('aria-expanded', String(open));
  });

  /* Company details from CONFIG */
  const initDetails = () => {
    $$('[data-cfg]').forEach((n) => { const v = CONFIG[n.dataset.cfg]; if (v) n.textContent = v; });
    const wa = $('#whatsapp');
    if (wa && CONFIG.WHATSAPP) { wa.href = `https://wa.me/${CONFIG.WHATSAPP}`; wa.hidden = false; }
  };

  const initNav = () => {
    const header = $('.site-header');
    const scroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    on(window, 'scroll', scroll, { passive: true }); scroll();
    on($('.mob-toggle'), 'click', () => Drawer.open('mobile-nav'));
  };

  const initReveal = () => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
    }), { threshold: 0.1 });
    $$('.reveal').forEach((n) => io.observe(n));
  };

  const photo = (src, alt) => src
    ? el('img', { class: 'photo', src, alt, loading: 'lazy' })
    : el('div', { class: 'photo', text: 'Project photograph to be supplied' });

  const openProject = (p) => {
    const box = $('#project-body'); clear(box);
    const main = el('div', {}, photo(p.images[0], p.name));
    const thumbs = el('div', { class: 'thumbs' }, p.images.length > 1 ? p.images.map((src, i) =>
      el('button', { type: 'button', 'aria-label': `Show photo ${i + 1}`, onclick: () => { clear(main); main.append(photo(src, p.name)); } }, photo(src, ''))) : []);
    box.append(main, thumbs, el('h2', { id: 'project-title', text: p.name }),
      el('p', { text: `${p.category}. ${p.status}. ${p.location}` }), el('p', { text: p.description }));
    Modal.open('project-modal');
  };

  const initProjects = () => {
    const grid = $('#projects');
    if (!grid) return;
    const bar = $('#filters');
    const render = (filter) => {
      clear(grid);
      const list = PROJECTS.filter((p) => filter === 'All' || p.category === filter || p.status === filter)
        .slice(0, Number(grid.dataset.limit) || PROJECTS.length);
      if (!list.length) grid.append(el('p', { text: 'No projects in this category yet.' }));
      list.forEach((p) => grid.append(el('button', { class: 'card project', type: 'button', onclick: () => openProject(p) },
        [photo(p.images[0], p.name), el('strong', { text: p.name }), el('span', { text: `${p.category}, ${p.status.toLowerCase()}` })])));
    };
    if (bar) ['All', ...new Set(PROJECTS.flatMap((p) => [p.category, p.status]))].forEach((f, i) =>
      bar.append(el('button', { class: 'chip', type: 'button', text: f, 'aria-pressed': String(!i), onclick: (e) => {
        $$('.chip', bar).forEach((c) => c.setAttribute('aria-pressed', String(c === e.currentTarget))); render(f);
      } })));
    render('All');
  };

  const initForm = () => {
    const form = $('#enquiry');
    if (!form) return;
    const wanted = new URLSearchParams(location.search).get('service');
    if (wanted) form.elements.service.value = wanted;
    const rules = {
      name: [(v) => Validate.minLen(v, 2), 'Enter your name.'],
      email: [Validate.email, 'Enter a valid email address.'],
      phone: [Validate.phone, 'Enter a valid phone number.'],
      message: [(v) => Validate.minLen(v, 20), 'Describe your project in at least 20 characters.'],
    };
    const check = (key) => {
      const field = form.elements[key];
      const ok = rules[key][0](field.value);
      field.setAttribute('aria-invalid', String(!ok));
      $(`#${key}-error`).textContent = ok ? '' : rules[key][1];
      return ok;
    };
    Object.keys(rules).forEach((k) => on(form.elements[k], 'blur', () => check(k)));
    on(form, 'submit', async (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((k) => !check(k));
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      if (form.elements._honey.value) return; // spam trap
      const status = $('#form-status');
      const fallback = `Please email ${CONFIG.EMAIL} directly.`;
      if (location.protocol === 'file:') {
        status.textContent = `The form only sends from a hosted website. ${fallback}`;
        return;
      }
      const data = Object.fromEntries(new FormData(form));
      delete data._honey;
      data._subject = `Website enquiry: ${data.service}`;
      const button = $('[type="submit"]', form);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000);
      button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const res = await fetch(CONFIG.FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
          signal: ctrl.signal,
        });
        const out = await res.json();
        if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || 'The form service rejected the message.');
        form.reset();
        status.textContent = 'Thank you. Your message has been sent.';
        Notify.success('Message sent.');
      } catch (err) {
        const reason = err.name === 'AbortError' ? 'The request timed out.' : err.message;
        status.textContent = `Your message was not sent. ${reason} ${fallback}`;
        Notify.error('Message not sent.');
      } finally {
        clearTimeout(timer);
        button.disabled = false;
      }
    });
  };

  [Modal, Drawer].forEach((m) => m.init());
  initNav(); initDetails(); initProjects(); initForm(); initReveal();
})();
