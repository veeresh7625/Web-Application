/* =============================================
   GREETING APP — MAIN APPLICATION LOGIC
   ============================================= */

(function () {
    'use strict';

    // ─── DOM References ──────────────────────────────────────────────────────
    const nameInput = document.getElementById('name-input');
    const greetBtn = document.getElementById('greet-btn');
    const greetingOutput = document.getElementById('greeting-output');
    const greetingName = document.getElementById('greeting-name');
    const badge = document.getElementById('animation-badge');
    const card = document.getElementById('main-card');

    // ─── Badge Configuration ─────────────────────────────────────────────────
    const BADGE_CONFIG = {
        confetti: { label: '🎊 Confetti', cls: 'badge-confetti' },
        party: { label: '🎉 Party Popper', cls: 'badge-party' },
        glow: { label: '✨ Glow Burst', cls: 'badge-glow' },
    };

    let badgeTimeout = null;

    function showBadge(animName) {
        const cfg = BADGE_CONFIG[animName];
        if (!cfg) return;

        // Clear previous badge classes
        badge.className = 'animation-badge';

        // Force reflow to restart animation
        void badge.offsetWidth;

        badge.textContent = cfg.label;
        badge.classList.add(cfg.cls, 'show');

        if (badgeTimeout) clearTimeout(badgeTimeout);
        badgeTimeout = setTimeout(() => {
            badge.classList.remove('show');
        }, 2800);
    }

    // ─── Greeting Display ─────────────────────────────────────────────────────
    let greetVisible = false;

    function showGreeting(name) {
        greetingName.textContent = name;

        if (!greetVisible) {
            // First appearance — animate in
            greetingOutput.classList.add('visible');
            greetVisible = true;
        } else {
            // Update with a quick pop
            greetingName.style.transition = 'none';
            greetingName.style.transform = 'scale(0.7)';
            greetingName.style.opacity = '0';
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    greetingName.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s';
                    greetingName.style.transform = 'scale(1)';
                    greetingName.style.opacity = '1';
                });
            });
        }
    }

    // ─── Shake animation for empty input ──────────────────────────────────────
    function shakeCard() {
        card.classList.remove('shake');
        void card.offsetWidth; // reflow
        card.classList.add('shake');
        nameInput.style.borderColor = 'rgba(248,113,113,0.7)';
        nameInput.style.boxShadow = '0 0 0 3px rgba(248,113,113,0.18)';
        setTimeout(() => {
            card.classList.remove('shake');
            nameInput.style.borderColor = '';
            nameInput.style.boxShadow = '';
        }, 500);
    }

    // ─── Main Greet Handler ───────────────────────────────────────────────────
    function handleGreet() {
        const raw = nameInput.value.trim();

        if (!raw) {
            shakeCard();
            nameInput.focus();
            return;
        }

        // Capitalize first letter of each word
        const name = raw.replace(/\b\w/g, c => c.toUpperCase());

        // Show greeting
        showGreeting(name);

        // Fire a random animation
        const chosen = triggerRandomAnimation(() => {
            // Optional: subtle bounce on card after animation ends
            card.style.transform = 'translateY(-12px)';
            setTimeout(() => { card.style.transform = ''; }, 200);
        });

        showBadge(chosen);

        // Button pulse feedback
        greetBtn.style.transform = 'scale(0.94)';
        setTimeout(() => { greetBtn.style.transform = ''; }, 160);
    }

    // ─── Event Listeners ─────────────────────────────────────────────────────
    greetBtn.addEventListener('click', handleGreet);

    nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleGreet();
    });

    // Clear red-error styling on typing
    nameInput.addEventListener('input', () => {
        nameInput.style.borderColor = '';
        nameInput.style.boxShadow = '';
    });

    // Focus input on load with a slight delay for polish
    setTimeout(() => { nameInput.focus(); }, 400);

    // Resize canvas if window changes
    window.addEventListener('resize', () => {
        const canvas = document.getElementById('confetti-canvas');
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    });

})();
