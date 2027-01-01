/* ==========================================================================
   Harjeet Singh Yadav — Portfolio Interactions
   Vanilla JS: Theme Toggle, Scrollspy, Mobile Menu, Copy Email, Scroll Reveal
   ========================================================================== */

(() => {
    'use strict';

    const root = document.documentElement;
    const liveStatus = document.getElementById('live-status');

    function announce(message) {
        if (!liveStatus) return;
        liveStatus.textContent = '';
        requestAnimationFrame(() => {
            liveStatus.textContent = message;
        });
    }

    /* ----------------------------------------------------------------------
       1. Light / Dark Theme Toggle (persisted in localStorage, light default)
       ---------------------------------------------------------------------- */
    const themeToggle = document.getElementById('theme-toggle');

    function getCurrentTheme() {
        const attr = root.getAttribute('data-theme');
        return attr === 'dark' ? 'dark' : 'light';
    }

    function applyTheme(theme, persist) {
        const isDark = theme === 'dark';
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');

        if (themeToggle) {
            themeToggle.setAttribute('aria-pressed', String(isDark));
            themeToggle.setAttribute(
                'aria-label',
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
            );
            themeToggle.setAttribute(
                'title',
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
            );
        }

        if (persist) {
            try {
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
            } catch (_) {
                /* ignore storage errors in restricted contexts */
            }
        }
    }

    // Sync button attributes with initial theme applied in <head>
    applyTheme(getCurrentTheme(), false);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme, true);
            announce(`Switched to ${nextTheme} theme.`);
        });
    }

    /* ----------------------------------------------------------------------
       2. Responsive Mobile Navigation Menu
       ---------------------------------------------------------------------- */
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = mobileMenu ? Array.from(mobileMenu.querySelectorAll('.mobile-nav-link')) : [];

    function setMenuOpen(open) {
        if (!navToggle || !mobileMenu) return;
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        mobileMenu.hidden = !open;
    }

    if (navToggle && mobileMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!isOpen);
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
                setMenuOpen(false);
                navToggle.focus();
            }
        });

        document.addEventListener('click', (event) => {
            if (
                navToggle.getAttribute('aria-expanded') === 'true' &&
                header &&
                !header.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        });

        const desktopMq = window.matchMedia('(min-width: 821px)');
        const handleDesktopChange = (e) => {
            if (e.matches) setMenuOpen(false);
        };
        if (desktopMq.addEventListener) {
            desktopMq.addEventListener('change', handleDesktopChange);
        }
    }

    /* ----------------------------------------------------------------------
       3. Scrollspy Active Navigation Indicator
       ---------------------------------------------------------------------- */
    const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    const sectionIds = ['experience', 'projects', 'skills', 'education', 'achievements', 'contact'];
    const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    function setActiveNav(activeId) {
        navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            const isMatch = activeId && href === `#${activeId}`;
            link.classList.toggle('is-active', Boolean(isMatch));
            if (isMatch) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    if (sections.length > 0) {
        let ticking = false;

        function updateScrollspy() {
            ticking = false;
            const headerOffset = (header ? header.offsetHeight : 68) + 48;
            const scrollY = window.scrollY;
            const viewportBottom = scrollY + window.innerHeight;
            const docHeight = document.documentElement.scrollHeight;

            // Highlight final section when scrolled to bottom of page
            if (docHeight - viewportBottom <= 40) {
                setActiveNav(sections[sections.length - 1].id);
                return;
            }

            let currentId = '';
            for (const section of sections) {
                const top = section.offsetTop - headerOffset;
                if (scrollY >= top) {
                    currentId = section.id;
                }
            }
            setActiveNav(currentId);
        }

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    ticking = true;
                    requestAnimationFrame(updateScrollspy);
                }
            },
            { passive: true }
        );

        updateScrollspy();
    }

    /* ----------------------------------------------------------------------
       4. One-Click Copy Email with Subtle Confirmation
       ---------------------------------------------------------------------- */
    const copyButtons = Array.from(document.querySelectorAll('[data-copy-email]'));

    async function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return;
            } catch (_) {
                /* fall through to legacy textarea copy */
            }
        }
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } finally {
            document.body.removeChild(textarea);
        }
        if (!ok) {
            throw new Error('Copy command failed');
        }
    }

    copyButtons.forEach((button) => {
        const email = button.getAttribute('data-copy-email');
        const labelEl = button.querySelector('.copy-label');
        const defaultLabel = labelEl ? labelEl.textContent : 'Copy';
        let resetTimer = null;

        button.addEventListener('click', async () => {
            if (!email) return;
            try {
                await copyToClipboard(email);
                button.classList.add('is-copied');
                if (labelEl) labelEl.textContent = 'Copied';
                announce(`Copied ${email} to clipboard.`);

                clearTimeout(resetTimer);
                resetTimer = setTimeout(() => {
                    button.classList.remove('is-copied');
                    if (labelEl) labelEl.textContent = defaultLabel;
                }, 2000);
            } catch (_) {
                announce(`Could not copy automatically. Email address is ${email}.`);
            }
        });
    });

    /* ----------------------------------------------------------------------
       5. Subtle Reveal-on-Scroll (Progressive Enhancement)
       ---------------------------------------------------------------------- */
    const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (revealTargets.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

        // Pre-mark elements already visible in or above the viewport before hiding below-fold items
        revealTargets.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < viewportHeight * 0.96) {
                el.classList.add('is-visible');
            }
        });

        root.classList.add('js-reveal');

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            {
                rootMargin: '0px 0px -8% 0px',
                threshold: 0.05
            }
        );

        revealTargets.forEach((el) => {
            if (!el.classList.contains('is-visible')) {
                observer.observe(el);
            }
        });
    }
})();
