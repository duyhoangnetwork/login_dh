document.addEventListener('DOMContentLoaded', () => {
  // --- Ambient Background Particles ---
  const pCanvas = document.getElementById('particleCanvas');
  if (pCanvas) {
    new ParticleSystem(pCanvas);
  }

  // --- Confetti System Initialization ---
  const cCanvas = document.getElementById('confettiCanvas');
  const confetti = new ConfettiSystem(cCanvas);

  // --- 3D Card Tilt & Mouse Tracking Highlight ---
  initCardTilt();

  // --- Forms Elements ---
  const loginWrapper = document.getElementById('loginWrapper');
  const registerWrapper = document.getElementById('registerWrapper');
  const toSignUpBtn = document.getElementById('toSignUp');
  const toLoginBtn = document.getElementById('toLogin');
  const liquidWrapper = document.getElementById('liquidWrapper');
  const cardInner = document.querySelector('.card-inner');

  // Set card height transitions
  adjustCardHeight();
  window.addEventListener('load', adjustCardHeight);

  // --- Liquid Transition Logic ---
  const transitionForms = (targetForm, triggerElement) => {
    const cardRect = document.getElementById('authCard').getBoundingClientRect();
    const triggerRect = triggerElement.getBoundingClientRect();
    
    // Calculate trigger offset relative to the card
    const x = triggerRect.left + triggerRect.width / 2 - cardRect.left;
    const y = triggerRect.top + triggerRect.height / 2 - cardRect.top;

    // Apply coordinates to CSS Variables
    liquidWrapper.style.setProperty('--blob-x', `${x}px`);
    liquidWrapper.style.setProperty('--blob-y', `${y}px`);

    // Reset styles and activate overlay
    liquidWrapper.classList.remove('dissolving');
    liquidWrapper.classList.add('active');

    // Force reflow
    void liquidWrapper.offsetWidth;

    // Trigger blob expansion
    const blobs = liquidWrapper.querySelectorAll('.liquid-blob');
    blobs.forEach(blob => blob.classList.add('expand'));

    // Swap forms in the middle of expansion (450ms)
    setTimeout(() => {
      if (targetForm === 'register') {
        loginWrapper.classList.remove('active');
        registerWrapper.classList.add('active');
      } else {
        registerWrapper.classList.remove('active');
        loginWrapper.classList.add('active');
      }
      adjustCardHeight();
    }, 450);

    // Dissolve blobs smoothly (750ms)
    setTimeout(() => {
      liquidWrapper.classList.add('dissolving');
    }, 750);

    // Completely reset transition wrapper states (1300ms)
    setTimeout(() => {
      liquidWrapper.classList.remove('active', 'dissolving');
      blobs.forEach(blob => blob.classList.remove('expand'));
    }, 1300);
  };

  if (toSignUpBtn && toLoginBtn) {
    toSignUpBtn.addEventListener('click', (e) => transitionForms('register', e.target));
    toLoginBtn.addEventListener('click', (e) => transitionForms('login', e.target));
  }

  // --- Inputs Focus, Float, and Clear Error Animations ---
  initInputHandlers();

  // --- Toggle Password View/Hide ---
  initPasswordToggles();

  // --- Click Ripple Animation ---
  initRippleAnimation();

  // --- Forms Validation & Morph Submission ---
  initFormSubmissions(confetti);
});

/* =========================================================================
   1. Particle System Class (Ambient Background Particles)
   ========================================================================= */
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: null, y: null, radius: 150 };

    this.init();
    this.animate();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    this.resize();
    const count = Math.min(Math.floor((this.canvas.width * this.canvas.height) / 20000), 70);
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(new AmbientParticle(this.canvas));
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles.forEach(p => {
      p.update(this.mouse);
      p.draw(this.ctx);
    });
    requestAnimationFrame(() => this.animate());
  }
}

class AmbientParticle {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1;
    this.speedX = (Math.random() - 0.5) * 0.3;
    this.speedY = (Math.random() - 0.5) * 0.3;
    this.alpha = Math.random() * 0.4 + 0.1;
  }

  update(mouse) {
    this.x += this.speedX;
    this.y += this.speedY;

    // Wrap around screen boundaries
    if (this.x < 0) this.x = this.canvas.width;
    if (this.x > this.canvas.width) this.x = 0;
    if (this.y < 0) this.y = this.canvas.height;
    if (this.y > this.canvas.height) this.y = 0;

    // Gentle repulsion from user cursor
    if (mouse.x !== null && mouse.y !== null) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < mouse.radius) {
        const force = (mouse.radius - distance) / mouse.radius;
        const dirX = dx / distance;
        const dirY = dy / distance;
        this.x += dirX * force * 1.5;
        this.y += dirY * force * 1.5;
      }
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(139, 92, 246, ${this.alpha})`;
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#8B5CF6';
    ctx.fill();
  }
}

/* =========================================================================
   2. Confetti System (Canvas-based Celebratory Confetti Burst)
   ========================================================================= */
class ConfettiSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.active = false;
    this.colors = ['#3B82F6', '#06B6D4', '#8B5CF6', '#F8FAFC', '#10B981'];

    window.addEventListener('resize', () => {
      if (this.active) {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      }
    });
  }

  burst() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.particles = [];
    this.active = true;

    const count = 100;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.canvas.width / 2 + (Math.random() - 0.5) * 150,
        y: this.canvas.height / 2 + 100, // Spawn coordinates near button location
        size: Math.random() * 8 + 6,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        speedX: (Math.random() - 0.5) * 16,
        speedY: -Math.random() * 12 - 12,
        gravity: 0.3,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1
      });
    }

    this.animate();
  }

  animate() {
    if (!this.active) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    let isAnyAlive = false;

    this.particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.speedY += p.gravity;
      p.rotation += p.rotationSpeed;

      // Slow fade near page edges or ground
      if (p.y > this.canvas.height - 80) {
        p.opacity -= 0.02;
      }

      if (p.opacity > 0 && p.x >= -50 && p.x <= this.canvas.width + 50 && p.y <= this.canvas.height) {
        isAnyAlive = true;
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.opacity;
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        this.ctx.restore();
      }
    });

    if (isAnyAlive) {
      requestAnimationFrame(() => this.animate());
    } else {
      this.active = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

/* =========================================================================
   3. 3D Card Parallax Tilt Effect
   ========================================================================= */
function initCardTilt() {
  const card = document.getElementById('authCard');
  const glow = document.getElementById('cardGlow');

  if (card && glow) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // mouse X relative to card bounds
      const y = e.clientY - rect.top;  // mouse Y relative to card bounds

      // Relocate radial gradient glow highlight
      glow.style.left = `${x - 150}px`;
      glow.style.top = `${y - 150}px`;

      // 3D Tilt rotations
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = -(y - centerY) / 28; // Tilt up/down (max ~8 degrees)
      const rotateY = (x - centerX) / 28;  // Tilt left/right

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      // Re-apply smooth transitions to restore standard posture
      card.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });

    card.addEventListener('mouseenter', () => {
      // Remove temporary transitions for responsive real-time tracking
      card.style.transition = 'none';
    });
  }
}

/* =========================================================================
   4. Form Height Transitions Helper
   ========================================================================= */
function adjustCardHeight() {
  const card = document.getElementById('authCard');
  const activeWrapper = document.querySelector('.form-wrapper.active');
  if (card && activeWrapper) {
    // Force height calculation and assign to inline style
    const targetHeight = activeWrapper.offsetHeight;
    const padding = 96; // 3rem padding top & bottom (3rem = 48px * 2)
    card.style.height = `${targetHeight + padding}px`;
  }
}

// Track viewport size changes to adapt dynamic card heights
window.addEventListener('resize', adjustCardHeight);

/* =========================================================================
   5. Interactive Inputs Handlers (Floating label highlights)
   ========================================================================= */
function initInputHandlers() {
  const inputs = document.querySelectorAll('.input-field-wrapper input');
  
  inputs.forEach(input => {
    const wrapper = input.parentElement;

    // Apply focused style on selection
    input.addEventListener('focus', () => {
      wrapper.classList.add('focused');
    });

    // Remove active outlines on blur
    input.addEventListener('blur', () => {
      wrapper.classList.remove('focused');
    });

    // Clear validation borders when the user writes or edits text
    input.addEventListener('input', () => {
      if (wrapper.classList.contains('error')) {
        wrapper.classList.remove('error');
        const errSpan = wrapper.parentElement.querySelector('.error-msg');
        if (errSpan) {
          errSpan.classList.remove('visible');
          errSpan.innerText = '';
        }
        adjustCardHeight();
      }
    });
  });
}

/* =========================================================================
   6. Toggle Password Visual Fields
   ========================================================================= */
function initPasswordToggles() {
  const toggles = document.querySelectorAll('.pwd-toggle');

  toggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const input = toggle.parentElement.querySelector('input');
      const icon = toggle.querySelector('.eye-icon');
      
      if (input.type === 'password') {
        input.type = 'text';
        icon.style.color = 'var(--primary-color)';
        icon.innerHTML = `
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
      } else {
        input.type = 'password';
        icon.style.color = '';
        icon.innerHTML = `
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        `;
      }
    });
  });
}

/* =========================================================================
   7. Click Ripple Animations
   ========================================================================= */
function initRippleAnimation() {
  const buttons = document.querySelectorAll('.ripple-btn, .social-btn, .submit-btn');

  buttons.forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      this.appendChild(ripple);

      // Clean up DOM nodes after animations expire
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });
}

/* =========================================================================
   8. Validation Animations & Morph submission
   ========================================================================= */
function initFormSubmissions(confetti) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  // --- LOGIN SUBMISSION ---
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('loginEmail');
      const pass = document.getElementById('loginPassword');
      let isValid = true;

      // 1. Email field validation
      if (!validateEmail(email.value)) {
        showInputError(email, 'Please enter a valid email address');
        isValid = false;
      }

      // 2. Password field validation
      if (pass.value.trim() === '') {
        showInputError(pass, 'Password is required');
        isValid = false;
      }

      if (isValid) {
        triggerLoadingAndSuccess(document.getElementById('loginSubmitBtn'), confetti, 'Login Successful');
      }
    });
  }

  // --- REGISTER SUBMISSION ---
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('registerName');
      const email = document.getElementById('registerEmail');
      const pass = document.getElementById('registerPassword');
      const confirmPass = document.getElementById('registerConfirmPassword');
      const terms = document.getElementById('registerTerms');
      let isValid = true;

      // 1. Name validation
      if (name.value.trim() === '') {
        showInputError(name, 'Full name is required');
        isValid = false;
      }

      // 2. Email validation
      if (!validateEmail(email.value)) {
        showInputError(email, 'Please enter a valid email address');
        isValid = false;
      }

      // 3. Password strength validation
      if (pass.value.length < 8) {
        showInputError(pass, 'Password must be at least 8 characters');
        isValid = false;
      }

      // 4. Match Confirm Password
      if (pass.value !== confirmPass.value) {
        showInputError(confirmPass, 'Passwords do not match');
        isValid = false;
      } else if (confirmPass.value.trim() === '') {
        showInputError(confirmPass, 'Confirm password is required');
        isValid = false;
      }

      // 5. Terms check
      const termsWrapper = terms.closest('.form-options');
      const termsErrorSpan = document.getElementById('registerTermsError');
      if (!terms.checked) {
        termsErrorSpan.innerText = 'You must agree to the Terms & Conditions';
        termsErrorSpan.classList.add('visible');
        isValid = false;
        adjustCardHeight();
      } else {
        termsErrorSpan.innerText = '';
        termsErrorSpan.classList.remove('visible');
      }

      if (isValid) {
        triggerLoadingAndSuccess(document.getElementById('registerSubmitBtn'), confetti, 'Account Created!');
      }
    });

    // Clear terms error directly on check
    const termsCheckbox = document.getElementById('registerTerms');
    if (termsCheckbox) {
      termsCheckbox.addEventListener('change', () => {
        const termsErrorSpan = document.getElementById('registerTermsError');
        if (termsCheckbox.checked && termsErrorSpan.classList.contains('visible')) {
          termsErrorSpan.innerText = '';
          termsErrorSpan.classList.remove('visible');
          adjustCardHeight();
        }
      });
    }
  }
}

/* Validation Helpers */
function validateEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase().trim());
}

function showInputError(inputEl, message) {
  const wrapper = inputEl.parentElement;
  const errorMsgSpan = wrapper.parentElement.querySelector('.error-msg');
  
  // Show error states
  wrapper.classList.add('error', 'shake-input');
  if (errorMsgSpan) {
    errorMsgSpan.innerText = message;
    errorMsgSpan.classList.add('visible');
  }

  // Remove shake anim after completion to allow repeated shake triggers
  setTimeout(() => {
    wrapper.classList.remove('shake-input');
  }, 400);

  adjustCardHeight();
}

function triggerLoadingAndSuccess(buttonEl, confetti, successMessage) {
  const textEl = buttonEl.querySelector('.btn-text');

  // Morph to loading state
  buttonEl.classList.add('loading');

  setTimeout(() => {
    // Morph to success state
    buttonEl.classList.remove('loading');
    buttonEl.classList.add('success');
    
    // Temporarily replace success layout label
    const prevText = textEl.innerText;
    textEl.innerText = successMessage;
    
    // Blast Canvas Confetti particles
    confetti.burst();

    // Reset button design back to initial state (after 3 seconds)
    setTimeout(() => {
      buttonEl.classList.remove('success');
      textEl.innerText = prevText;
    }, 3000);

  }, 2000);
}
