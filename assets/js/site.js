/* DVA Development — progressive enhancements only: the site works without this file. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Mobile menu
  var toggle = doc.querySelector('[data-nav-toggle]'), nav = doc.querySelector('[data-nav]');
  if (toggle && nav) {
    root.classList.add('js');
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    doc.addEventListener('focusin', function (e) {
      if (!nav.contains(e.target) && e.target !== toggle) setOpen(false);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  }

  // Only sections below the fold enter on scroll. No hidden or JS-dependent initial state.
  var items = doc.querySelectorAll('[data-reveal]');
  if (!motion.matches && 'IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        if (!motion.matches && !entry.target.matches(':focus-within')) entry.target.classList.add('is-in');
      });
    });
    doc.addEventListener('animationend', function (event) {
      if (event.animationName === 'enter') event.target.classList.remove('is-in');
    });
    root.classList.add('reveal-ready');
    items.forEach(function (item) {
      if (item.getBoundingClientRect().top >= window.innerHeight) io.observe(item);
    });
  }

  // Galleries: accessible previous / next buttons over native scroll snap
  doc.querySelectorAll('[data-gallery]').forEach(function (list) {
    var section = list.closest('section');
    var prev = section.querySelector('[data-gal-prev]'), next = section.querySelector('[data-gal-next]');
    var step = function (dir) {
      var item = list.querySelector('li');
      var gap = parseFloat(getComputedStyle(list).columnGap) || 16;
      list.scrollBy({ left: dir * (item ? item.getBoundingClientRect().width + gap : list.clientWidth * 0.8), behavior: motion.matches ? 'auto' : 'smooth' });
    };
    var sync = function () {
      var max = list.scrollWidth - list.clientWidth - 2;
      if (prev) prev.disabled = list.scrollLeft <= 2;
      if (next) next.disabled = list.scrollLeft >= max;
    };
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    list.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  // Contact form
  var form = doc.querySelector('[data-contact-form]');
  if (form) {
    var topic = form.querySelector('#c-topic'), title = form.querySelector('#c-title'), message = form.querySelector('#c-message');
    var status = form.querySelector('[data-form-status]'), error = form.querySelector('[data-form-error]');
    var lang = root.lang === 'en' ? 'en' : 'fr';
    var showHint = function () {
      form.querySelectorAll('[data-topic-hint]').forEach(function (h) { h.classList.toggle('is-shown', h.getAttribute('data-topic-hint') === topic.value); });
    };
    topic.addEventListener('change', showHint);
    showHint();
    var body = function () {
      var lines = [];
      if (title && title.value) lines.push((lang === 'fr' ? 'Titre concerné : ' : 'Title: ') + title.value, '');
      lines.push(message.value.trim());
      return lines.join('\n');
    };
    form.addEventListener('submit', function (e) {
      if (form.querySelector('[name="_gotcha"]').value) { e.preventDefault(); return; }
      if (!message.value.trim()) {
        e.preventDefault();
        error.hidden = false; message.setAttribute('aria-invalid', 'true'); message.focus();
        return;
      }
      error.hidden = true; message.removeAttribute('aria-invalid');
      if (form.getAttribute('data-mode') !== 'mailto') return;      // endpoint mode: native POST
      e.preventDefault();
      var subject = '[DVA Development] ' + topic.value + (title && title.value ? ' – ' + title.value : '');
      var href = 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body());
      window.location.href = href;
      if (status) { status.hidden = false; }
    });
    var copy = form.querySelector('[data-copy]'), ok = form.querySelector('[data-copy-ok]');
    if (copy) copy.addEventListener('click', function () {
      var text = body();
      var done = function () { if (ok) ok.hidden = false; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { message.select(); });
      else { message.select(); }
    });
  }
})();
