/* ============================================================
   SM-IT-Craft — interactions
   Progressive enhancement: everything works without JS.
   ============================================================ */
(function () {
  'use strict';

  document.documentElement.classList.add('js');
  document.body.classList.add('js');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header state ---------- */
  var header = document.getElementById('siteHeader');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var nav = document.getElementById('siteNav');
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  }
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('.nav-link');
  var sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    var linkById = {};
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href');
      if (id && id.charAt(0) === '#') linkById[id.slice(1)] = link;
    });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && linkById[entry.target.id]) {
          navLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
          linkById[entry.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
  });

  /* ---------- Copy install command ---------- */
  var copyBtn = document.getElementById('copyBtn');
  var copyLabel = document.getElementById('copyLabel');
  var npmCmd = document.getElementById('npmCmd');
  if (copyBtn && npmCmd) {
    copyBtn.addEventListener('click', function () {
      var text = npmCmd.textContent.trim();
      function done() {
        if (copyLabel) copyLabel.textContent = 'Copied';
        setTimeout(function () { if (copyLabel) copyLabel.textContent = 'Copy'; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
  }

  /* ---------- Time-based greeting ---------- */
  var greeting = document.getElementById('greeting');
  if (greeting) {
    var hour = new Date().getHours();
    greeting.textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  }

  /* ---------- Hero dashboard pipeline (decorative cycle) ---------- */
  var dashStatus = document.getElementById('dashStatus');
  var dashSteps = document.querySelectorAll('.dash-step');
  var dashRoles = document.querySelectorAll('.dash-role');
  if (dashStatus && !prefersReduced && dashSteps.length) {
    var phases = [
      { text: 'Planning the screens', role: 0 },
      { text: 'Designing the components', role: 1 },
      { text: 'Building the UI and API', role: 2 },
      { text: 'Running 48 checks', role: 3 },
      { text: 'Preview is live', role: 3 }
    ];
    var phase = 0;
    setInterval(function () {
      if (document.hidden) return;
      phase = (phase + 1) % phases.length;
      dashStatus.textContent = phases[phase].text;
      dashSteps.forEach(function (step, i) { step.classList.toggle('is-active', i === phase); });
      dashRoles.forEach(function (role, i) { role.classList.toggle('is-active', i === phases[phase].role); });
    }, 2800);
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Back to top ---------- */
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');
  var successName = document.getElementById('successName');
  var sendAnother = document.getElementById('sendAnother');

  var fields = {
    name: { el: document.getElementById('fName'), error: document.getElementById('fNameError') },
    email: { el: document.getElementById('fEmail'), error: document.getElementById('fEmailError') },
    type: { el: document.getElementById('fType'), error: document.getElementById('fTypeError') },
    message: { el: document.getElementById('fMsg'), error: document.getElementById('fMsgError') }
  };
  var honeypot = document.getElementById('fWebsite');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateField(key) {
    var f = fields[key];
    if (!f.el) return true;
    var value = f.el.value.trim();
    var message = '';
    if (key === 'name' && value.length < 2) message = 'Please tell us your name (at least 2 characters).';
    if (key === 'email' && !EMAIL_RE.test(value)) message = 'Please enter a valid email address.';
    if (key === 'type' && !value) message = 'Please choose what you need.';
    if (key === 'message' && value.length < 10) message = 'Give us a little more detail (at least 10 characters).';

    if (message) {
      f.el.setAttribute('aria-invalid', 'true');
      if (f.error) { f.error.textContent = message; f.error.hidden = false; }
      return false;
    }
    f.el.removeAttribute('aria-invalid');
    if (f.error) { f.error.textContent = ''; f.error.hidden = true; }
    return true;
  }

  Object.keys(fields).forEach(function (key) {
    var f = fields[key];
    if (!f.el) return;
    f.el.addEventListener('blur', function () { validateField(key); });
    f.el.addEventListener('input', function () {
      if (f.el.getAttribute('aria-invalid') === 'true') validateField(key);
    });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      /* Honeypot filled = bot. Pretend success, send nothing. */
      if (honeypot && honeypot.value) { showSuccess('friend'); return; }

      var keys = Object.keys(fields);
      var firstInvalid = null;
      keys.forEach(function (key) {
        if (!validateField(key) && !firstInvalid) firstInvalid = fields[key].el;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      showSuccess(fields.name.el.value.trim().split(' ')[0] || 'friend');
    });
  }

  function showSuccess(name) {
    if (successName) successName.textContent = name;
    if (form) form.hidden = true;
    if (success) {
      success.hidden = false;
      success.focus();
    }
  }

  if (sendAnother) {
    sendAnother.addEventListener('click', function () {
      if (form) { form.reset(); form.hidden = false; }
      if (success) success.hidden = true;
      var first = document.getElementById('fName');
      if (first) first.focus();
    });
  }

  /* ---------- Core Web Vitals monitoring ----------
     Logs LCP / CLS / INP to the console in development.
     To send to analytics, replace the beacon call with your
     endpoint (e.g. Google Analytics, Plausible, Segment). */
  (function reportWebVitals() {
    if (!('PerformanceObserver' in window)) return;
    function send(metric, value) {
      if (window.console && console.info) {
        console.info('[CWV] ' + metric + ': ' + Math.round(value) + (metric === 'CLS' ? '' : 'ms'));
      }
      // Example beacon (uncomment with a real endpoint):
      // try {
      //   navigator.sendBeacon('/api/analytics', JSON.stringify({ metric: metric, value: value, path: location.pathname }));
      // } catch (e) { /* ignore */ }
    }
    try {
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) { send('LCP', entry.startTime); });
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      var cls = 0;
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (!entry.hadRecentInput) cls += entry.value;
        });
        send('CLS', cls);
      }).observe({ type: 'layout-shift', buffered: true });

      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          send('INP', entry.processingEnd - entry.processingStart);
        });
      }).observe({ type: 'event', buffered: true });
    } catch (e) { /* PerformanceObserver unsupported */ }
  })();
})();
