document.addEventListener('DOMContentLoaded', () => {
    // --- Config & State ---
    const CONFIG = {
        idleTimeout: 30000,
        scrollTrigger: 50, // %
    };

    let state = {
        hasSeenWelcome: sessionStorage.getItem('hasSeenWelcome') === 'true',
        hasSeenScroll: false,
        isDarkMode: localStorage.getItem('theme') === 'dark',
        idleTimer: null,
        isPopupActive: false
    };

    // --- DOM Elements ---
    const body = document.body;
    const toggle = document.querySelector('.theme-toggle');

    // Navbar Scroll Logic
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Progress Bar
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    body.appendChild(progressBar);

    // Theme Manager
    function updateToggleButton() {
        if (toggle) toggle.innerHTML = state.isDarkMode ? '☀️' : '🌙';
    }

    function setTheme(isDark) {
        state.isDarkMode = isDark;
        body.setAttribute('data-theme', isDark ? 'dark' : 'light');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateToggleButton();
    }

    function toggleTheme() {
        setTheme(!state.isDarkMode);
    }

    if (toggle) {
        toggle.onclick = toggleTheme;
        updateToggleButton();
    }

    // Initialize Theme
    if (state.isDarkMode) {
        setTheme(true);
    } else {
        const hour = new Date().getHours();
        if (hour >= 19 || hour <= 6) setTheme(true);
    }

    // Scroll Handler
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;

        // Update progress bar
        progressBar.style.width = scrollPercent + '%';

        // Scroll Trigger (50%)
        if (scrollPercent > CONFIG.scrollTrigger && !state.hasSeenScroll) {
            state.hasSeenScroll = true;
            // console.log('User passed 50% scroll depth');
        }
    });

    // Idle Detection
    function resetIdleTimer() {
        clearTimeout(state.idleTimer);
        state.idleTimer = setTimeout(() => {
            triggerPopup('idle-popup');
        }, CONFIG.idleTimeout);
    }

    // Link idle reset to events
    ['mousemove', 'keydown', 'scroll', 'click'].forEach(evt => {
        window.addEventListener(evt, resetIdleTimer);
    });
    resetIdleTimer();

    // Popup Logic
    function triggerPopup(id) {
        if (state.isPopupActive) return; // Prevent overlap
        if (sessionStorage.getItem(`seen_${id}`)) return;

        const popup = document.getElementById(id);
        if (popup) {
            popup.classList.add('active');
            sessionStorage.setItem(`seen_${id}`, 'true');
            state.isPopupActive = true;
        }
    }

    window.closePopup = function (id) {
        const popup = document.getElementById(id);
        if (popup) {
            popup.classList.remove('active');
            state.isPopupActive = false;
        }
    };

    // Triggers
    if (!state.hasSeenWelcome) {
        setTimeout(() => {
            triggerPopup('welcome-popup');
            sessionStorage.setItem('hasSeenWelcome', 'true');
        }, 5000);
    }

    document.addEventListener('mouseleave', (e) => {
        if (e.clientY < 0) {
            triggerPopup('exit-popup');
        }
    });

    // --- UI/UX Upgrades ---

    // 1. Parallax Hero (Subtle)
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const sc = window.scrollY;
            if (sc < window.innerHeight) {
                // Move text slightly slower than scroll
                const title = hero.querySelector('.hero-title');
                if (title) title.style.transform = `translateY(${sc * 0.2}px)`;
            }
        });
    }

    // 2. 3D Tilt Effect for Cards
    const cards = document.querySelectorAll('.blog-card, .testimonial-card');
    cards.forEach(card => {
        card.classList.add('tilt-card');

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -5; // Max 5deg
            const rotateY = ((x - centerX) / centerX) * 5;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
        });
    });

    // 3. Toast Notification System
    function showToast(message, type = 'success') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = type === 'success' ? `✅ ${message}` : `⚠️ ${message}`;

        container.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Remove after 3s
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }

    // --- Form Handling (Updated with Toasts) ---
    const forms = document.querySelectorAll('.lead-form');
    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // ... (Variable gathering same as before) ...
            const emailInput = form.querySelector('input[name="email"]') || form.querySelector('input[type="email"]');
            const nameInput = form.querySelector('input[name="name"]');
            const phoneInput = form.querySelector('input[name="phone"]');

            const email = emailInput ? emailInput.value : '';
            const name = nameInput ? nameInput.value : '';
            const phone = phoneInput ? phoneInput.value : '';
            const context = form.dataset.context || 'general';

            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.innerText;
            btn.innerText = "Processing...";
            btn.disabled = true;

            try {
                const res = await fetch('/api/submit_lead.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, name, phone, context })
                });
                const data = await res.json();

                if (data.success) {
                    btn.innerText = "Request Sent";
                    showToast("Request received. We will be in touch.", "success");

                    const feedback = document.getElementById('form-feedback'); // Legacy hook
                    if (feedback) feedback.style.opacity = 1;

                    const popup = form.closest('.popup-overlay');
                    if (popup) setTimeout(() => closePopup(popup.id), 2000);

                    form.reset();
                } else {
                    showToast(data.message, "error");
                    btn.innerText = originalText;
                }
            } catch (err) {
                showToast("Network error. Please try again.", "error");
                btn.innerText = originalText;
            } finally {
                btn.disabled = false;
            }
        });
    });

    // --- Footer Dynamic Date ---
    const footerYear = document.querySelector('.footer p');
    if (footerYear) {
        footerYear.innerHTML = `&copy; ${new Date().getFullYear()} AURA Consultancy. All rights reserved.`;
    }

    // --- Lazy Loading (Programmatic) ---
    const images = document.querySelectorAll('img');
    images.forEach(img => img.setAttribute('loading', 'lazy'));

    // --- Scroll Animations (Intersection Observer) ---
    // (Existing observer code remains below...)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Removed unobserve to allow re-trigger on scroll back? No, keep it clean.
                scrollObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll, .slide-in').forEach(el => {
        scrollObserver.observe(el);
    });
    // --- Luxury UX Logic ---
    // Trigger hero animation immediately since preloader is removed
    // const hero = document.querySelector('.hero');
    // if (hero) setTimeout(() => hero.classList.add('loaded'), 100);

    // Custom Cursor logic removed
});
