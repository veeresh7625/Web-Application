/* =============================================
   ANIMATIONS MODULE
   Three independent, non-overlapping effects:
   1. Confetti burst (canvas-based)
   2. Party Popper emoji burst (DOM-based)
   3. Glowing ring burst (DOM-based)
   ============================================= */

// ─── Shared State ────────────────────────────────────────────────────────────
let activeAnimation = null;
let confettiRAF = null;

// ─── Utility ─────────────────────────────────────────────────────────────────
function rand(min, max) { return Math.random() * (max - min) + min; }
function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
function randColor() {
  const palette = [
    '#a78bfa','#818cf8','#f472b6','#fb923c',
    '#fbbf24','#34d399','#60a5fa','#f87171',
    '#e879f9','#a3e635'
  ];
  return palette[randInt(0, palette.length - 1)];
}

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION 1 — CONFETTI BURST (canvas)
// ─────────────────────────────────────────────────────────────────────────────

const CONFETTI_COUNT = 160;

class ConfettiPiece {
  constructor(canvas) {
    this.reset(canvas);
    // Spread initial y across top so burst feels instant
    this.y = rand(-canvas.height * 0.35, -10);
  }

  reset(canvas) {
    this.x = rand(0, canvas.width);
    this.y = rand(-100, -20);
    this.w = rand(6, 14);
    this.h = rand(4, 8);
    this.color = randColor();
    this.alpha = 1;
    this.vx = rand(-4, 4);
    this.vy = rand(3, 8);
    this.gravity = 0.22;
    this.spin = rand(-0.18, 0.18);
    this.angle = rand(0, Math.PI * 2);
    this.oscillate = rand(0.03, 0.08);
    this.oscillateSpeed = rand(0.04, 0.09);
    this.tick = 0;
    this.shape = Math.random() > 0.5 ? 'rect' : 'circle';
  }

  update() {
    this.tick++;
    this.x += this.vx + Math.sin(this.tick * this.oscillateSpeed) * 2;
    this.vy += this.gravity;
    this.y += this.vy;
    this.angle += this.spin;
    if (this.y > window.innerHeight + 20) this.alpha = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    if (this.shape === 'rect') {
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, this.w / 2, this.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function runConfetti(onDone) {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.opacity = '1';

  const pieces = Array.from({ length: CONFETTI_COUNT }, () => new ConfettiPiece(canvas));
  let startTime = null;
  const DURATION = 3200; // ms

  function loop(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let anyVisible = false;
    pieces.forEach(p => {
      p.update();
      if (p.alpha > 0) {
        p.draw(ctx);
        anyVisible = true;
      }
    });

    if (elapsed < DURATION && anyVisible && activeAnimation === 'confetti') {
      confettiRAF = requestAnimationFrame(loop);
    } else {
      clearConfetti();
      if (onDone) onDone();
    }
  }

  confettiRAF = requestAnimationFrame(loop);
}

function clearConfetti() {
  if (confettiRAF) { cancelAnimationFrame(confettiRAF); confettiRAF = null; }
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  canvas.style.opacity = '0';
}

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION 2 — PARTY POPPER BURST (DOM emojis)
// ─────────────────────────────────────────────────────────────────────────────

const PARTY_EMOJIS = ['🎉','🎊','🥳','⭐','💥','🌟','✨','🎈','🎁','🪅','🎆','🎇'];
const PARTY_COUNT  = 28;

function runPartyPopper(onDone) {
  const overlay = document.getElementById('party-popper-overlay');
  overlay.style.opacity = '1';
  overlay.innerHTML = '';

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;

  for (let i = 0; i < PARTY_COUNT; i++) {
    const el = document.createElement('span');
    el.classList.add('party-star');
    el.textContent = PARTY_EMOJIS[randInt(0, PARTY_EMOJIS.length - 1)];
    el.style.fontSize = rand(1.4, 2.8) + 'rem';
    el.style.left = cx + 'px';
    el.style.top  = cy + 'px';

    const angle   = rand(0, Math.PI * 2);
    const dist    = rand(120, Math.min(cx, cy) * 0.9);
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    const rot = rand(-360, 360);

    el.style.setProperty('--tx', tx + 'px');
    el.style.setProperty('--ty', ty + 'px');
    el.style.setProperty('--rot', rot + 'deg');
    el.style.animationDelay = rand(0, 0.3) + 's';
    el.style.animationDuration = rand(0.8, 1.2) + 's';

    overlay.appendChild(el);
  }

  setTimeout(() => {
    clearPartyPopper();
    if (onDone) onDone();
  }, 2000);
}

function clearPartyPopper() {
  const overlay = document.getElementById('party-popper-overlay');
  overlay.style.opacity = '0';
  setTimeout(() => { overlay.innerHTML = ''; }, 300);
}

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION 3 — GLOWING BURST RINGS (DOM)
// ─────────────────────────────────────────────────────────────────────────────

const RING_COLORS = [
  ['#a78bfa','#818cf8'],
  ['#f472b6','#ec4899'],
  ['#fbbf24','#f59e0b'],
  ['#34d399','#10b981'],
  ['#60a5fa','#3b82f6'],
];

function runGlowBurst(onDone) {
  const overlay = document.getElementById('glow-burst-overlay');
  overlay.style.opacity = '1';
  overlay.innerHTML = '';

  const ringCount = 7;
  for (let i = 0; i < ringCount; i++) {
    const el = document.createElement('div');
    el.classList.add('glow-ring');

    const size  = rand(60, 180) + i * 40;
    const [c1, c2] = RING_COLORS[i % RING_COLORS.length];
    const delay = i * 0.12;

    el.style.width  = size + 'px';
    el.style.height = size + 'px';
    el.style.border = `3px solid ${c1}`;
    el.style.boxShadow = `0 0 ${rand(12, 30)}px ${c1}, 0 0 ${rand(24, 56)}px ${c2}`;
    el.style.animationDelay = delay + 's';
    el.style.animationDuration = rand(0.9, 1.3) + 's';

    overlay.appendChild(el);
  }

  // Central flash
  const flash = document.createElement('div');
  flash.style.cssText = `
    position: absolute; top:50%; left:50%;
    transform: translate(-50%,-50%);
    width: 80px; height: 80px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff 0%, rgba(167,139,250,0.6) 50%, transparent 70%);
    animation: glowFlash 0.6s ease-out forwards;
  `;
  overlay.appendChild(flash);

  // Inject keyframe if not present
  if (!document.getElementById('glow-flash-kf')) {
    const style = document.createElement('style');
    style.id = 'glow-flash-kf';
    style.textContent = `
      @keyframes glowFlash {
        0%   { opacity: 0; transform: translate(-50%,-50%) scale(0.1); }
        40%  { opacity: 1; transform: translate(-50%,-50%) scale(1.4); }
        100% { opacity: 0; transform: translate(-50%,-50%) scale(2.5); }
      }
    `;
    document.head.appendChild(style);
  }

  setTimeout(() => {
    clearGlowBurst();
    if (onDone) onDone();
  }, 2200);
}

function clearGlowBurst() {
  const overlay = document.getElementById('glow-burst-overlay');
  overlay.style.opacity = '0';
  setTimeout(() => { overlay.innerHTML = ''; }, 300);
}

// ─────────────────────────────────────────────────────────────────────────────
// MASTER CONTROLLER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Clears whichever animation is currently running.
 */
function clearCurrentAnimation() {
  if (activeAnimation === 'confetti') clearConfetti();
  if (activeAnimation === 'party')    clearPartyPopper();
  if (activeAnimation === 'glow')     clearGlowBurst();
  activeAnimation = null;
}

/**
 * Randomly pick one of the 3 animations; ensure it clears before next run.
 * Returns the name of the chosen animation.
 */
function triggerRandomAnimation(onComplete) {
  clearCurrentAnimation();

  const animations = ['confetti', 'party', 'glow'];
  const chosen = animations[randInt(0, 2)];
  activeAnimation = chosen;

  if (chosen === 'confetti') runConfetti(done);
  if (chosen === 'party')    runPartyPopper(done);
  if (chosen === 'glow')     runGlowBurst(done);

  function done() {
    activeAnimation = null;
    if (onComplete) onComplete();
  }

  return chosen;
}
