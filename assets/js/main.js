/* ==========================================================================
   Caryanams Academy — shared site behaviour
   Every module is guarded so this one file can load on every page.
   ========================================================================== */
(function () {
  'use strict';

  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Nav scroll shadow ---------- */
  (function () {
    var nav = $('#nav');
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 20); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- Mobile menu ---------- */
  (function () {
    var btn     = $('#hamburgerBtn');
    var close   = $('#menuCloseBtn');
    var menu    = $('#mobileMenu');
    var overlay = $('#menuOverlay');
    if (!btn || !menu || !overlay) return;

    function open()  { menu.classList.add('open');    overlay.classList.add('open');    document.body.style.overflow = 'hidden'; }
    function shut()  { menu.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; }

    btn.addEventListener('click', open);
    if (close) close.addEventListener('click', shut);
    overlay.addEventListener('click', shut);
    $$('a', menu).forEach(function (a) { a.addEventListener('click', shut); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  })();

  /* ---------- Scrollspy: highlight the section you are in ---------- */
  (function () {
    var links = $$('.nav-links a[href^="#"], .mobile-menu a[href^="#"]');
    if (!links.length) return;

    var byId = {};
    var targets = [];
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      if (!el) return;
      (byId[id] = byId[id] || []).push(a);
      if (targets.indexOf(el) === -1) targets.push(el);
    });
    if (!targets.length) return;

    function setActive(id) {
      links.forEach(function (a) { a.classList.remove('active'); });
      (byId[id] || []).forEach(function (a) { a.classList.add('active'); });
    }

    if (!('IntersectionObserver' in window)) return;

    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });

      // the topmost section currently on screen wins
      var current = null;
      targets.forEach(function (el) {
        if (visible[el.id] && current === null) current = el.id;
      });
      if (current) setActive(current);
    }, { rootMargin: '-96px 0px -55% 0px', threshold: 0 });

    targets.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Scroll reveal ---------- */
  (function () {
    var els = $$('.reveal, .reveal-scale, .step');
    if (!els.length) return;

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- PDI progress bar ---------- */
  (function () {
    var bar  = $('#pdiBar');
    var host = $('#pdiProgress');
    if (!bar || !host) return;

    var fill = function () { bar.style.width = (bar.dataset.target || '80%'); };
    if (!('IntersectionObserver' in window)) { fill(); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { fill(); io.disconnect(); }
      });
    }, { threshold: 0.4 });
    io.observe(host);
  })();

  /* ---------- FAQ accordion ---------- */
  (function () {
    var items = $$('.faq-item');
    if (!items.length) return;

    items.forEach(function (item) {
      var q = $('.faq-q', item);
      var a = $('.faq-a', item);
      if (!q || !a) return;

      q.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        $$('.faq-item.open').forEach(function (other) {
          if (other !== item) {
            other.classList.remove('open');
            var oa = $('.faq-a', other);
            if (oa) oa.style.maxHeight = null;
          }
        });
        if (isOpen) {
          item.classList.remove('open');
          a.style.maxHeight = null;
        } else {
          item.classList.add('open');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });
  })();

  /* ---------- Curriculum / module accordion ---------- */
  (function () {
    var modules = $$('.module');
    if (!modules.length) return;

    modules.forEach(function (mod) {
      var head = $('.module-head', mod);
      var body = $('.module-body', mod);
      if (!head || !body) return;

      head.setAttribute('aria-expanded', 'false');
      head.addEventListener('click', function () {
        var isOpen = mod.classList.toggle('open');
        head.setAttribute('aria-expanded', String(isOpen));
        body.style.maxHeight = isOpen ? body.scrollHeight + 'px' : null;
      });
    });

    // keep an open panel correctly sized after a resize
    window.addEventListener('resize', function () {
      $$('.module.open .module-body').forEach(function (body) {
        body.style.maxHeight = body.scrollHeight + 'px';
      });
    });
  })();

  /* ---------- Contact form (client-side validation only) ---------- */
  (function () {
    var form = $('#enquiryForm');
    if (!form) return;

    var status = $('#formStatus');

    function fail(field, message) {
      field.classList.add('invalid');
      var err = $('.field-error', field);
      if (err && message) err.textContent = message;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;

      $$('.field', form).forEach(function (field) {
        var input = $('input, select, textarea', field);
        if (!input || !input.required) return;

        field.classList.remove('invalid');
        var value = (input.value || '').trim();

        if (!value) {
          fail(field, 'This field is required.');
          ok = false;
        } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          fail(field, 'Enter a valid email address.');
          ok = false;
        } else if (input.type === 'tel' && value.replace(/\D/g, '').length < 10) {
          fail(field, 'Enter a valid phone number.');
          ok = false;
        }
      });

      if (!ok) {
        var firstBad = $('.field.invalid input, .field.invalid select, .field.invalid textarea', form);
        if (firstBad) firstBad.focus();
        return;
      }

      // No backend is wired up. Replace this block with a real submission
      // (fetch to your endpoint, Formspree, etc.) when the server is ready.
      if (status) {
        status.className = 'form-status ok show';
        status.textContent = 'Thanks — your enquiry has been captured. This demo form is not connected to a server yet, so nothing was sent.';
      }
      form.reset();
    });

    $$('.field input, .field select, .field textarea', form).forEach(function (input) {
      input.addEventListener('input', function () {
        var field = input.closest('.field');
        if (field) field.classList.remove('invalid');
      });
    });
  })();

  /* ---------- Open an accordion panel when linked to by hash ---------- */
  (function () {
    function openFromHash() {
      var id = (window.location.hash || '').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target || !target.classList.contains('module')) return;

      var head = $('.module-head', target);
      var body = $('.module-body', target);
      if (!head || !body || target.classList.contains('open')) return;

      target.classList.add('open');
      head.setAttribute('aria-expanded', 'true');
      body.style.maxHeight = body.scrollHeight + 'px';
      setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 60);
    }
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  })();

  /* ---------- Footer year ---------- */
  (function () {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  })();
})();
