"use strict";
(() => {
    'use strict';
    document.documentElement.classList.add('js');
    document.body.classList.add('js');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.getElementById('siteHeader');
    const toTop = document.getElementById('toTop');
    let rafId = 0;
    function updateScrollUI() {
        rafId = 0;
        const y = window.scrollY;
        if (header)
            header.classList.toggle('scrolled', y > 24);
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, y / maxScroll));
        document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
    }
    function onScroll() {
        if (!rafId)
            rafId = window.requestAnimationFrame(updateScrollUI);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollUI();
    const navList = document.querySelector('.nav-list');
    const navIndicator = document.getElementById('navIndicator');
    const navLinks = document.querySelectorAll('.nav-link');
    let activeLink = null;
    function moveIndicator(target) {
        if (!navIndicator || !navList || window.innerWidth <= 900) {
            if (navIndicator)
                navIndicator.classList.remove('is-visible');
            return;
        }
        if (!target) {
            navIndicator.classList.remove('is-visible');
            return;
        }
        const listRect = navList.getBoundingClientRect();
        const linkRect = target.getBoundingClientRect();
        const x = linkRect.left - listRect.left;
        navIndicator.style.setProperty('--ind-x', `${x.toFixed(1)}px`);
        navIndicator.style.setProperty('--ind-w', `${linkRect.width.toFixed(1)}px`);
        navIndicator.classList.add('is-visible');
    }
    if (navList && navIndicator && navLinks.length) {
        navLinks.forEach((link) => {
            link.addEventListener('mouseenter', () => moveIndicator(link));
            link.addEventListener('focus', () => moveIndicator(link));
        });
        navList.addEventListener('mouseleave', () => moveIndicator(activeLink));
        window.addEventListener('resize', () => moveIndicator(activeLink), { passive: true });
    }
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('siteNav');
    function setMenu(open) {
        document.body.classList.toggle('nav-open', open);
        if (menuToggle) {
            menuToggle.setAttribute('aria-expanded', String(open));
            menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        }
    }
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            setMenu(!document.body.classList.contains('nav-open'));
        });
        nav.addEventListener('click', (e) => {
            const target = e.target;
            if (target?.closest('a'))
                setMenu(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
                setMenu(false);
                menuToggle.focus();
            }
        });
    }
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !prefersReduced) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach((el) => io.observe(el));
    }
    else {
        revealEls.forEach((el) => el.classList.add('in'));
    }
    const sections = document.querySelectorAll('main section[id]');
    if ('IntersectionObserver' in window && navLinks.length && sections.length) {
        const linkById = {};
        navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#'))
                linkById[href.slice(1)] = link;
        });
        const navIO = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const match = linkById[entry.target.id];
                if (entry.isIntersecting && match) {
                    navLinks.forEach((l) => l.removeAttribute('aria-current'));
                    match.setAttribute('aria-current', 'true');
                    activeLink = match;
                    moveIndicator(activeLink);
                }
            });
        }, { rootMargin: '-40% 0px -55% 0px' });
        sections.forEach((s) => navIO.observe(s));
    }
    const showcaseFrame = document.getElementById('showcaseFrame');
    if (showcaseFrame && !prefersReduced) {
        showcaseFrame.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse')
                return;
            const rect = showcaseFrame.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            showcaseFrame.style.setProperty('--tilt-x', `${(-py * 3.5).toFixed(2)}deg`);
            showcaseFrame.style.setProperty('--tilt-y', `${(px * 4.5).toFixed(2)}deg`);
        });
        showcaseFrame.addEventListener('pointerleave', () => {
            showcaseFrame.style.setProperty('--tilt-x', '0deg');
            showcaseFrame.style.setProperty('--tilt-y', '0deg');
        });
    }
    const heroSection = document.querySelector('.hero');
    const heroGlow = document.getElementById('heroGlow');
    if (heroSection && heroGlow && !prefersReduced) {
        heroSection.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse')
                return;
            const rect = heroSection.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            heroGlow.style.setProperty('--gx', `${x.toFixed(1)}%`);
            heroGlow.style.setProperty('--gy', `${y.toFixed(1)}%`);
        });
    }
    const spotlightCards = document.querySelectorAll('.spotlight-card');
    if (spotlightCards.length && !prefersReduced) {
        spotlightCards.forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse')
                    return;
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
                card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(0)}px`);
            });
        });
    }
    const statValues = document.querySelectorAll('.studio-stats strong');
    if (statValues.length && 'IntersectionObserver' in window && !prefersReduced) {
        const statIO = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting)
                    return;
                const el = entry.target;
                const raw = el.textContent?.trim() ?? '';
                const target = Number.parseInt(raw, 10);
                if (Number.isNaN(target))
                    return;
                const pad = raw.length;
                const start = target > 1000 ? target - 20 : 0;
                const duration = 900;
                const startTime = performance.now();
                function tick(now) {
                    const t = Math.min(1, (now - startTime) / duration);
                    const eased = 1 - Math.pow(1 - t, 3);
                    const current = Math.round(start + (target - start) * eased);
                    el.textContent = String(current).padStart(pad, '0');
                    if (t < 1)
                        window.requestAnimationFrame(tick);
                }
                window.requestAnimationFrame(tick);
                statIO.unobserve(el);
            });
        }, { threshold: 0.5 });
        statValues.forEach((el) => statIO.observe(el));
    }
    const faqButtons = document.querySelectorAll('.faq-btn');
    faqButtons.forEach((btn) => {
        const controls = btn.getAttribute('aria-controls');
        const panel = controls ? document.getElementById(controls) : null;
        if (!panel)
            return;
        btn.addEventListener('click', () => {
            const open = btn.getAttribute('aria-expanded') === 'true';
            faqButtons.forEach((other) => {
                const otherId = other.getAttribute('aria-controls');
                const otherPanel = otherId ? document.getElementById(otherId) : null;
                other.setAttribute('aria-expanded', 'false');
                if (otherPanel)
                    otherPanel.hidden = true;
            });
            if (!open) {
                btn.setAttribute('aria-expanded', 'true');
                panel.hidden = false;
            }
        });
    });
    const copyBtn = document.getElementById('copyBtn');
    const copyLabel = document.getElementById('copyLabel');
    const npmCmd = document.getElementById('npmCmd');
    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
        }
        catch {
        }
        document.body.removeChild(ta);
    }
    if (copyBtn && npmCmd) {
        copyBtn.addEventListener('click', () => {
            const text = npmCmd.textContent?.trim() ?? '';
            const done = () => {
                if (copyLabel)
                    copyLabel.textContent = 'Copied';
                window.setTimeout(() => {
                    if (copyLabel)
                        copyLabel.textContent = 'Copy';
                }, 2000);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard
                    .writeText(text)
                    .then(done)
                    .catch(() => {
                    fallbackCopy(text);
                    done();
                });
            }
            else {
                fallbackCopy(text);
                done();
            }
        });
    }
    const greeting = document.getElementById('greeting');
    if (greeting) {
        const hour = new Date().getHours();
        greeting.textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    }
    const techStrip = document.getElementById('techStrip');
    const techToggle = document.getElementById('techToggle');
    if (techStrip && techToggle) {
        techToggle.addEventListener('click', () => {
            const paused = techStrip.classList.toggle('is-paused');
            techToggle.setAttribute('aria-pressed', String(paused));
            techToggle.setAttribute('aria-label', paused ? 'Resume technology logo scrolling' : 'Pause technology logo scrolling');
            techToggle.title = paused ? 'Resume logo scrolling' : 'Pause logo scrolling';
        });
    }
    const consentPopup = document.getElementById('consentPopup');
    const consentNo = document.getElementById('consentNo');
    const consentYes = document.getElementById('consentYes');
    const CONSENT_KEY = 'sm_it_craft_consent';
    function closeConsent(choice) {
        try {
            window.localStorage.setItem(CONSENT_KEY, choice);
        }
        catch {
        }
        if (!consentPopup)
            return;
        consentPopup.classList.remove('is-visible');
        window.setTimeout(() => {
            consentPopup.hidden = true;
        }, 360);
    }
    if (consentPopup) {
        let saved = null;
        try {
            saved = window.localStorage.getItem(CONSENT_KEY);
        }
        catch {
            saved = null;
        }
        if (!saved) {
            window.setTimeout(() => {
                consentPopup.hidden = false;
                window.requestAnimationFrame(() => consentPopup.classList.add('is-visible'));
            }, 700);
        }
        consentNo?.addEventListener('click', () => closeConsent('declined'));
        consentYes?.addEventListener('click', () => closeConsent('accepted'));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !consentPopup.hidden)
                closeConsent('declined');
        });
    }
    const ascentSection = document.getElementById('process');
    const ascentSteps = document.querySelectorAll('.ascent-step');
    const ascentStops = document.querySelectorAll('.ascent-stop');
    const ascentGuides = document.querySelectorAll('.ascent-guides');
    const ascentRouteRect = document.getElementById('ascentRouteRect');
    const ascentRoutePath = document.querySelector('.ascent-route');
    const ascentClimber = document.getElementById('ascentClimber');
    const ASCENT_COORDS = [
        { x: 150, frac: 0, left: 12.5, top: 76.55 },
        { x: 450, frac: 0.333, left: 37.5, top: 57.24 },
        { x: 750, frac: 0.666, left: 62.5, top: 35.86 },
        { x: 1050, frac: 1, left: 87.5, top: 15.52 },
    ];
    let routeLen = 0;
    if (ascentRoutePath && typeof ascentRoutePath.getTotalLength === 'function') {
        routeLen = ascentRoutePath.getTotalLength();
        ascentRoutePath.style.strokeDasharray = `${routeLen}`;
        ascentRoutePath.style.strokeDashoffset = `${routeLen}`;
        ascentRouteRect?.setAttribute('width', '1200');
    }
    function applyAscentProgress(p) {
        const clamped = Math.min(1, Math.max(0, p));
        const idx = clamped < 0.25 ? 0 : clamped < 0.58 ? 1 : clamped < 0.88 ? 2 : 3;
        ascentSteps.forEach((step, i) => {
            const active = i === idx;
            step.classList.toggle('is-active', active);
            step.classList.toggle('is-reached', i <= idx);
            step.querySelector('button')?.setAttribute('aria-pressed', String(active));
        });
        ascentStops.forEach((stop, i) => {
            stop.classList.toggle('is-reached', clamped >= ASCENT_COORDS[i].frac - 0.04);
            stop.classList.toggle('is-active', i === idx);
        });
        ascentGuides.forEach((guide, i) => guide.setAttribute('data-reached', String(clamped >= ASCENT_COORDS[i].frac - 0.04)));
        if (ascentRoutePath && routeLen > 0) {
            ascentRoutePath.style.strokeDashoffset = `${(routeLen * (1 - clamped)).toFixed(1)}`;
            if (ascentClimber && typeof ascentRoutePath.getPointAtLength === 'function') {
                const pt = ascentRoutePath.getPointAtLength(routeLen * clamped);
                ascentClimber.style.left = `${((pt.x / 1200) * 100).toFixed(2)}%`;
                ascentClimber.style.top = `${((pt.y / 290) * 100).toFixed(2)}%`;
            }
        }
    }
    let ascentRaf = 0;
    function updateAscentOnScroll() {
        ascentRaf = 0;
        if (!ascentSection || window.innerWidth <= 900 || prefersReduced)
            return;
        const rect = ascentSection.getBoundingClientRect();
        const scrollable = Math.max(1, ascentSection.offsetHeight - window.innerHeight * 0.88);
        const passed = -rect.top + 88;
        applyAscentProgress(passed / scrollable);
    }
    if (ascentSteps.length) {
        ascentSteps.forEach((step, i) => {
            step.addEventListener('click', () => applyAscentProgress(ASCENT_COORDS[i].frac));
        });
        ascentStops.forEach((stop, i) => {
            stop.addEventListener('click', () => applyAscentProgress(ASCENT_COORDS[i].frac));
        });
        if (!prefersReduced) {
            window.addEventListener('scroll', () => {
                if (!ascentRaf)
                    ascentRaf = window.requestAnimationFrame(updateAscentOnScroll);
            }, { passive: true });
            window.addEventListener('resize', updateAscentOnScroll, { passive: true });
        }
        applyAscentProgress(0);
        updateAscentOnScroll();
    }
    const siteFooter = document.getElementById('siteFooter');
    if (siteFooter && !prefersReduced) {
        siteFooter.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse')
                return;
            const rect = siteFooter.getBoundingClientRect();
            siteFooter.style.setProperty('--dots-x', `${(e.clientX - rect.left).toFixed(1)}px`);
            siteFooter.style.setProperty('--dots-y', `${(e.clientY - rect.top).toFixed(1)}px`);
            siteFooter.classList.add('is-hover');
        });
        siteFooter.addEventListener('pointerleave', () => siteFooter.classList.remove('is-hover'));
    }
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyEmailStatus = document.getElementById('copyEmailStatus');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
            const email = 'amzad2ev@gmail.com';
            const done = () => {
                copyEmailBtn.classList.add('is-copied');
                if (copyEmailStatus)
                    copyEmailStatus.textContent = 'Email copied';
                window.setTimeout(() => {
                    copyEmailBtn.classList.remove('is-copied');
                    if (copyEmailStatus)
                        copyEmailStatus.textContent = '';
                }, 1800);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(done).catch(() => { fallbackCopy(email); done(); });
            }
            else {
                fallbackCopy(email);
                done();
            }
        });
    }
    const cookieChoiceBtn = document.getElementById('cookieChoiceBtn');
    if (cookieChoiceBtn && consentPopup) {
        cookieChoiceBtn.addEventListener('click', () => {
            consentPopup.hidden = false;
            window.requestAnimationFrame(() => consentPopup.classList.add('is-visible'));
        });
    }
    const yearEl = document.getElementById('year');
    if (yearEl)
        yearEl.textContent = String(new Date().getFullYear());
    if (toTop) {
        toTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        });
    }
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formError = document.getElementById('formError');
    const success = document.getElementById('formSuccess');
    const successName = document.getElementById('successName');
    const sendAnother = document.getElementById('sendAnother');
    const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
    const WEB3FORMS_KEY = '6e0791c1-42f3-4d2f-bf81-e19cb2674155';
    const fields = {
        name: {
            el: document.getElementById('fName'),
            error: document.getElementById('fNameError'),
        },
        email: {
            el: document.getElementById('fEmail'),
            error: document.getElementById('fEmailError'),
        },
        type: {
            el: document.getElementById('fType'),
            error: document.getElementById('fTypeError'),
        },
        message: {
            el: document.getElementById('fMsg'),
            error: document.getElementById('fMsgError'),
        },
    };
    const honeypot = document.getElementById('fWebsite');
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function validateField(key) {
        const f = fields[key];
        if (!f.el)
            return true;
        const value = f.el.value.trim();
        let message = '';
        if (key === 'name' && value.length < 2)
            message = 'Please tell us your name (at least 2 characters).';
        if (key === 'email' && !EMAIL_RE.test(value))
            message = 'Please enter a valid email address.';
        if (key === 'type' && !value)
            message = 'Please choose what you need.';
        if (key === 'message' && value.length < 10)
            message = 'Give us a little more detail (at least 10 characters).';
        if (message) {
            f.el.setAttribute('aria-invalid', 'true');
            if (f.error) {
                f.error.textContent = message;
                f.error.hidden = false;
            }
            return false;
        }
        f.el.removeAttribute('aria-invalid');
        if (f.error) {
            f.error.textContent = '';
            f.error.hidden = true;
        }
        return true;
    }
    Object.keys(fields).forEach((key) => {
        const f = fields[key];
        if (!f.el)
            return;
        f.el.addEventListener('blur', () => validateField(key));
        f.el.addEventListener('input', () => {
            if (f.el?.getAttribute('aria-invalid') === 'true')
                validateField(key);
        });
    });
    function showSuccess(name) {
        if (successName)
            successName.textContent = name;
        if (form)
            form.hidden = true;
        if (success) {
            success.hidden = false;
            success.focus();
        }
    }
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (formError) {
                formError.textContent = '';
                formError.hidden = true;
            }
            if (honeypot && honeypot.value) {
                showSuccess('friend');
                return;
            }
            const keys = Object.keys(fields);
            let firstInvalid = null;
            keys.forEach((key) => {
                if (!validateField(key) && !firstInvalid)
                    firstInvalid = fields[key].el;
            });
            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }
            const name = fields.name.el?.value.trim() || '';
            const firstName = name.split(' ')[0] || 'friend';
            const originalBtnHtml = submitBtn?.innerHTML ?? '';
            const formData = new FormData(form);
            formData.set('access_key', WEB3FORMS_KEY);
            formData.delete('website');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending…';
            }
            try {
                const response = await fetch(WEB3FORMS_URL, {
                    method: 'POST',
                    body: formData,
                });
                const data = (await response.json());
                if (response.ok && data.success) {
                    form.reset();
                    showSuccess(firstName);
                }
                else {
                    if (formError) {
                        formError.textContent = data.message || 'Could not send message. Please try again.';
                        formError.hidden = false;
                    }
                }
            }
            catch {
                if (formError) {
                    formError.textContent = 'Something went wrong. Please check your connection and try again.';
                    formError.hidden = false;
                }
            }
            finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                }
            }
        });
    }
    if (sendAnother) {
        sendAnother.addEventListener('click', () => {
            if (form) {
                form.reset();
                form.hidden = false;
            }
            if (success)
                success.hidden = true;
            document.getElementById('fName')?.focus();
        });
    }
    if ('PerformanceObserver' in window) {
        const send = (metric, value) => {
            if (window.console && console.info) {
                console.info(`[CWV] ${metric}: ${Math.round(value)}${metric === 'CLS' ? '' : 'ms'}`);
            }
        };
        try {
            new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => send('LCP', entry.startTime));
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            let cls = 0;
            new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    const shift = entry;
                    if (!shift.hadRecentInput)
                        cls += shift.value;
                });
                send('CLS', cls);
            }).observe({ type: 'layout-shift', buffered: true });
            new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    const ev = entry;
                    send('INP', ev.processingEnd - ev.processingStart);
                });
            }).observe({ type: 'event', buffered: true });
        }
        catch {
        }
    }
})();
