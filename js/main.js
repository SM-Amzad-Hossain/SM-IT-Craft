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
    const dash = document.querySelector('.dash');
    if (dash && !prefersReduced) {
        dash.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse')
                return;
            const rect = dash.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            dash.style.setProperty('--tilt-x', `${(-py * 5).toFixed(2)}deg`);
            dash.style.setProperty('--tilt-y', `${(px * 6).toFixed(2)}deg`);
        });
        dash.addEventListener('pointerleave', () => {
            dash.style.setProperty('--tilt-x', '0deg');
            dash.style.setProperty('--tilt-y', '0deg');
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
    document.querySelectorAll('.faq-btn').forEach((btn) => {
        const controls = btn.getAttribute('aria-controls');
        const panel = controls ? document.getElementById(controls) : null;
        if (!panel)
            return;
        btn.addEventListener('click', () => {
            const open = btn.getAttribute('aria-expanded') === 'true';
            btn.setAttribute('aria-expanded', String(!open));
            panel.hidden = open;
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
    const dashStatus = document.getElementById('dashStatus');
    const dashSteps = document.querySelectorAll('.dash-step');
    const dashRoles = document.querySelectorAll('.dash-role');
    if (dashStatus && !prefersReduced && dashSteps.length) {
        const phases = [
            { text: 'Planning the screens', role: 0 },
            { text: 'Designing the components', role: 1 },
            { text: 'Building the UI and API', role: 2 },
            { text: 'Running 48 checks', role: 3 },
            { text: 'Preview is live', role: 3 },
        ];
        let phase = 0;
        window.setInterval(() => {
            if (document.hidden)
                return;
            phase = (phase + 1) % phases.length;
            const current = phases[phase];
            dashStatus.textContent = current.text;
            dashSteps.forEach((step, i) => step.classList.toggle('is-active', i === phase));
            dashRoles.forEach((role, i) => role.classList.toggle('is-active', i === current.role));
        }, 2800);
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
    const success = document.getElementById('formSuccess');
    const successName = document.getElementById('successName');
    const sendAnother = document.getElementById('sendAnother');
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
        form.addEventListener('submit', (e) => {
            e.preventDefault();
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
            const firstName = fields.name.el?.value.trim().split(' ')[0] || 'friend';
            showSuccess(firstName);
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
