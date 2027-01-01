/* Runtime smoke test: loads index.html + main.js in jsdom and
   exercises menu, accordion, copy, and form validation. */
const fs = require('fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync('/home/user/SM-IT-Craft/index.html', 'utf8');
const js = fs.readFileSync('/home/user/SM-IT-Craft/js/main.js', 'utf8');

const dom = new JSDOM(html, {
  url: 'http://localhost:8000/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;

// jsdom lacks IntersectionObserver + PerformanceObserver; stub them.
window.IntersectionObserver = class {
  constructor(cb) { this.cb = cb; }
  observe(el) { this.cb([{ isIntersecting: true, target: el }]); }
  unobserve() {}
  disconnect() {}
};
window.PerformanceObserver = class {
  constructor(cb) { this.cb = cb; }
  observe() {}
};
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {} }));
window.scrollTo = () => {};

// Inject main.js (defer scripts are not auto-run by jsdom without resources loading)
const script = document.createElement('script');
script.textContent = js;
document.body.appendChild(script);

let pass = 0, fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}

console.log('\n[Runtime]');
check('js class added to <html>', document.documentElement.classList.contains('js'));
check('greeting set', document.getElementById('greeting').textContent.length > 0);
check('year set', /^\d{4}$/.test(document.getElementById('year').textContent));
check('reveal elements activated', document.querySelectorAll('.reveal.in').length > 0);

// Menu toggle
const toggle = document.getElementById('menuToggle');
toggle.click();
check('menu opens (aria-expanded=true)', toggle.getAttribute('aria-expanded') === 'true');
check('body.nav-open set', document.body.classList.contains('nav-open'));
toggle.click();
check('menu closes', toggle.getAttribute('aria-expanded') === 'false' && !document.body.classList.contains('nav-open'));

// FAQ accordion
const faqBtn = document.querySelector('.faq-btn');
const faqPanel = document.getElementById(faqBtn.getAttribute('aria-controls'));
check('faq panel starts hidden', faqPanel.hidden === true);
faqBtn.click();
check('faq opens on click', faqBtn.getAttribute('aria-expanded') === 'true' && faqPanel.hidden === false);
faqBtn.click();
check('faq closes on second click', faqBtn.getAttribute('aria-expanded') === 'false' && faqPanel.hidden === true);

// Copy button (clipboard API absent in jsdom -> fallback path)
const copyBtn = document.getElementById('copyBtn');
copyBtn.click();
check('copy button feedback', document.getElementById('copyLabel').textContent === 'Copied');

// Form: invalid submit shows errors and focuses first field
const form = document.getElementById('contactForm');
form.dispatchEvent(new window.Event('submit', { cancelable: true }));
check('invalid submit keeps form visible', form.hidden === false);
check('name error shown', document.getElementById('fNameError').hidden === false);
check('email error shown', document.getElementById('fEmailError').hidden === false);
check('type error shown', document.getElementById('fTypeError').hidden === false);
check('message error shown', document.getElementById('fMsgError').hidden === false);
check('aria-invalid set', document.getElementById('fName').getAttribute('aria-invalid') === 'true');

// Form: valid submit shows success
document.getElementById('fName').value = 'Amzad Hossain';
document.getElementById('fEmail').value = 'amzad@example.com';
document.getElementById('fType').value = 'website';
document.getElementById('fMsg').value = 'We need a new marketing site for our studio.';
form.dispatchEvent(new window.Event('submit', { cancelable: true }));
const success = document.getElementById('formSuccess');
check('valid submit hides form', form.hidden === true);
check('success panel shown', success.hidden === false);
check('success greets by first name', document.getElementById('successName').textContent === 'Amzad');

// Send another resets
document.getElementById('sendAnother').click();
check('send another restores form', form.hidden === false && success.hidden === true);
check('form fields cleared', document.getElementById('fName').value === '');

// Honeypot: bot fill pretends success without errors
document.getElementById('fWebsite').value = 'http://spam.example';
form.dispatchEvent(new window.Event('submit', { cancelable: true }));
check('honeypot triggers fake success', success.hidden === false && form.hidden === true);

console.log(`\nPassed: ${pass}  Failed: ${fail}`);
process.exit(fail ? 1 : 0);
