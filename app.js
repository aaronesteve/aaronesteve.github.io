/* ============================================================
   Aarón Esteve — app.js
   - Cada sección tiene su propio enlace (#catalogue, #news…)
   - Filtro del catálogo
   - Agenda: los eventos pasados se mueven solos a "Past events"
   - El "Next up" del inicio sale de la propia agenda
   ============================================================ */
(function () {
  'use strict';

  var TABS = ['about', 'catalogue', 'news', 'commissions', 'press', 'contact'];
  var SITE = 'Aarón Esteve';
  var baseTitle = document.title;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('nav-links');

  /* ---------- menú móvil ---------- */
  function setMenu(open) {
    if (!hamburger || !navLinks) return;
    hamburger.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
  }

  if (hamburger) {
    hamburger.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('open'));
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- secciones con URL propia ---------- */
  function currentTab() {
    var id = location.hash.replace('#', '');
    return TABS.indexOf(id) > -1 ? id : 'home';
  }

  function route(isFirst) {
    var id = currentTab();

    document.querySelectorAll('.tab-panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'tab-' + id);
    });

    document.querySelectorAll('.nav-links a[data-tab]').forEach(function (a) {
      var on = a.dataset.tab === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    var panel = document.getElementById('tab-' + id);
    document.title = panel && panel.dataset.title ? panel.dataset.title + ' — ' + SITE : baseTitle;

    // el selector de idioma conserva la sección
    document.querySelectorAll('a.lang-switch').forEach(function (a) {
      a.setAttribute('href', a.dataset.href + (id === 'home' ? '' : '#' + id));
    });

    setMenu(false);

    var behavior = (isFirst || reduceMotion) ? 'auto' : 'smooth';
    if (id === 'home') {
      if (!isFirst) window.scrollTo({ top: 0, behavior: behavior });
    } else {
      var hero = document.querySelector('.hero');
      window.scrollTo({ top: hero ? hero.offsetHeight : 0, behavior: behavior });
    }
  }

  window.addEventListener('hashchange', function () { route(false); });

  /* ---------- filtro del catálogo ---------- */
  document.querySelectorAll('.cat-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.cat;
      document.querySelectorAll('.cat-tab').forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      document.querySelectorAll('#works-list .work-row').forEach(function (row) {
        row.classList.toggle('hidden', !(cat === 'all' || row.dataset.cat === cat));
      });
    });
  });

  /* ---------- agenda ---------- */
  function sortAgenda() {
    var upcoming = document.getElementById('agenda-upcoming');
    var past = document.getElementById('agenda-past');
    if (!upcoming || !past) return;

    var pastList = past.querySelector('.agenda-list');
    var now = new Date();

    upcoming.querySelectorAll('.agenda-row').forEach(function (row) {
      var end = new Date(row.dataset.end + 'T23:59:59');
      if (end < now) pastList.prepend(row);
    });

    var remaining = upcoming.querySelectorAll('.agenda-row');
    past.hidden = pastList.children.length === 0;
    upcoming.hidden = remaining.length === 0;

    // "Next up" en el inicio
    var next = document.getElementById('hero-next');
    if (next) {
      if (remaining.length) {
        next.querySelector('.hero-next-text').textContent = remaining[0].dataset.next;
        next.hidden = false;
      } else {
        next.hidden = true;
      }
    }
  }

  /* ---------- año del footer ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  sortAgenda();
  route(true);
})();
