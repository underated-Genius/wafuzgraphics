/* =============================================
   WAFUZGRAPHICS — Main JavaScript
   Handles: Loader, Cursor, Canvas, Parallax,
   Tilt, Testimonials, Modal, Skills, Reveals
   ============================================= */

/* ==============================
   1. LOADER
   ============================== */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    initRevealAnimations();
  }, 2000);
});
document.body.style.overflow = 'hidden';


/* ==============================
   2. CUSTOM CURSOR
   ============================== */
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  follower.style.left = followerX + 'px';
  follower.style.top = followerY + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

// Cursor hover states
const hoverTargets = document.querySelectorAll('a, button, .port-item, .pillar-card, .filter-btn, .testi-card');
hoverTargets.forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('hovering');
    follower.classList.add('hovering');
  });
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('hovering');
    follower.classList.remove('hovering');
  });
});


/* ==============================
   3. SCROLL PROGRESS BAR
   ============================== */
const scrollProgress = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = (window.scrollY / docH) * 100;
  scrollProgress.style.width = pct + '%';
});


/* ==============================
   4. NAV SCROLL & MOBILE MENU
   ============================== */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);

  // Scroll to top button
  const scrollTopBtn = document.getElementById('scrollTop');
  scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
});

navToggle.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

document.getElementById('scrollTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ==============================
   5. HERO CANVAS (3D Particles)
   ============================== */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', () => { resize(); buildParticles(); });
  resize();

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 20;
      this.size = Math.random() * 2.5 + 0.4;
      this.speedY = -(Math.random() * 0.5 + 0.15);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.6 + 0.1;
      this.color = Math.random() > 0.6 ? '#0057FF' : Math.random() > 0.5 ? '#7C3AED' : '#ffffff';
    }
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.opacity -= 0.0008;
      if (this.y < -10 || this.opacity <= 0) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.opacity);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = this.size > 1.5 ? 8 : 0;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Orbital rings
  const rings = [
    { cx: 0.78, cy: 0.42, rx: 180, ry: 60, tilt: -20, speed: 0.0004, color: 'rgba(0,87,255,0.12)' },
    { cx: 0.75, cy: 0.45, rx: 280, ry: 90, tilt: -15, speed: 0.00025, color: 'rgba(124,58,237,0.08)' },
    { cx: 0.80, cy: 0.40, rx: 130, ry: 45, tilt: -25, speed: 0.0007, color: 'rgba(0,87,255,0.07)' },
  ];
  let rTime = 0;

  function buildParticles() {
    particles = Array.from({ length: 120 }, () => new Particle());
  }
  buildParticles();

  function drawRings() {
    rings.forEach(r => {
      ctx.save();
      ctx.translate(r.cx * W, r.cy * H);
      ctx.rotate(r.tilt * Math.PI / 180);
      ctx.beginPath();
      ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Orbiting dot
      const angle = rTime * r.speed * 1000;
      const dotX = Math.cos(angle) * r.rx;
      const dotY = Math.sin(angle) * r.ry;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
      ctx.fillStyle = r.color.replace('0.0', '0.7').replace('0.12', '0.7').replace('0.08', '0.6').replace('0.07','0.5');
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#0057FF';
      ctx.fill();
      ctx.restore();
    });
    rTime++;
  }

  // Connection lines between close particles
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          const alpha = (1 - dist / 80) * 0.06;
          ctx.strokeStyle = `rgba(0,87,255,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  // Gradient overlay
  function drawGradients() {
    // Bottom fade
    const botGrad = ctx.createLinearGradient(0, H * 0.6, 0, H);
    botGrad.addColorStop(0, 'rgba(6,6,8,0)');
    botGrad.addColorStop(1, 'rgba(6,6,8,1)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, 0, W, H);

    // Radial blue glow top-right
    const radGrad = ctx.createRadialGradient(W * 0.78, H * 0.4, 0, W * 0.78, H * 0.4, W * 0.35);
    radGrad.addColorStop(0, 'rgba(0,87,255,0.08)');
    radGrad.addColorStop(1, 'rgba(0,87,255,0)');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, W, H);

    // Radial purple glow
    const purpGrad = ctx.createRadialGradient(W * 0.85, H * 0.6, 0, W * 0.85, H * 0.6, W * 0.25);
    purpGrad.addColorStop(0, 'rgba(124,58,237,0.06)');
    purpGrad.addColorStop(1, 'rgba(124,58,237,0)');
    ctx.fillStyle = purpGrad;
    ctx.fillRect(0, 0, W, H);
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawGradients();
    drawRings();
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
})();


/* ==============================
   6. REVEAL ANIMATIONS (Intersection Observer)
   ============================== */
function initRevealAnimations() {
  const reveals = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  reveals.forEach(el => observer.observe(el));
}


/* ==============================
   7. 3D TILT ON PORTFOLIO CARDS
   ============================== */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const tiltX = (y - cy) / cy * -8;
    const tiltY = (x - cx) / cx * 8;
    card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    card.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s';
  });
});


/* ==============================
   8. MAGNETIC BUTTONS
   ============================== */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
    btn.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
  });
  btn.addEventListener('mouseenter', () => {
    btn.style.transition = 'transform 0.1s';
  });
});


/* ==============================
   9. PORTFOLIO FILTER
   ============================== */
const filterBtns = document.querySelectorAll('.filter-btn');
const portItems = document.querySelectorAll('.port-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    portItems.forEach((item, i) => {
      const cat = item.dataset.cat;
      const show = filter === 'all' || cat === filter;
      item.style.opacity = '0';
      item.style.transform = 'scale(0.95)';
      setTimeout(() => {
        item.classList.toggle('hidden', !show);
        if (show) {
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        }
      }, 200);
    });
  });
});

portItems.forEach(item => {
  item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
});


/* ==============================
   10. PROJECT MODAL
   ============================== */
const projectData = [
  {
    cat: 'Brand Identity',
    title: 'NexaCore — Tech Brand System',
    problem: 'NexaCore needed a visual identity that conveyed authority and innovation in the competitive East African tech space.',
    solution: 'A bold geometric mark paired with a modular typography system. Electric blue and deep navy communicate precision and trust.',
    impact: 'Brand recognition improved by 200%. Secured 3 major enterprise contracts within 60 days of rebrand launch.',
    tools: ['Illustrator', 'Photoshop', 'Figma', 'After Effects'],
  },
  {
    cat: 'Campaign Design',
    title: 'Vitality — Health Brand Launch',
    problem: 'A new health brand entering a saturated market needed to cut through with bold, credible visuals.',
    solution: 'A campaign built on high-contrast editorial photography, strong green/black palette, and decisive typography.',
    impact: 'Social engagement tripled in the first month. Campaign reach exceeded 1.2M impressions organically.',
    tools: ['Photoshop', 'Illustrator', 'Lightroom'],
  },
  {
    cat: 'UI Design',
    title: 'Apex — FinTech App Graphics',
    problem: 'Apex needed UI-ready graphics that felt both premium and accessible for their mobile-first financial platform.',
    solution: 'A clean, dark-mode visual system with intuitive icon sets, data visualization graphics, and onboarding screens.',
    impact: 'App store rating improved from 3.2 to 4.7 after UI refresh. User retention increased by 35%.',
    tools: ['Figma', 'Illustrator', 'Photoshop'],
  },
  {
    cat: 'Logo System',
    title: 'Obsidian — Luxury Brand Identity',
    problem: 'Obsidian Collective needed a brand that communicated exclusive, premium positioning to high-net-worth clients.',
    solution: 'A refined monogram system using geometric composition, gold accents, and clean serif typography.',
    impact: 'Brand repositioned to luxury tier. Average client spend increased by 80% post-rebrand.',
    tools: ['Illustrator', 'Photoshop'],
  },
  {
    cat: 'Social Media',
    title: 'Kali — Social Campaign Series',
    problem: 'Kali needed a consistent, visually striking social media presence that stood out in a high-volume feed.',
    solution: '40-post content system with bold color blocking, motion-inspired static visuals, and modular grid structure.',
    impact: 'Follower growth of 12,000 in 90 days. Post saves increased by 340% compared to previous content.',
    tools: ['Photoshop', 'Illustrator', 'Figma'],
  },
  {
    cat: 'Print & Digital',
    title: 'Meridian — Editorial Type System',
    problem: 'Meridian Magazine needed a modern editorial identity that worked across both digital and print formats.',
    solution: 'A typographic system built on strong hierarchy, generous white space, and bold display fonts paired with refined body text.',
    impact: 'Featured in Creative Review\'s "Best New Identities of the Year." Readership grew 45% post-launch.',
    tools: ['Illustrator', 'InDesign', 'Photoshop'],
  },
];

const modalOverlay = document.getElementById('modalOverlay');
const modalContent = document.getElementById('modalContent');
const modalClose = document.getElementById('modalClose');

document.querySelectorAll('.port-view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const idx = parseInt(btn.dataset.project);
    const p = projectData[idx];
    modalContent.innerHTML = `
      <span class="modal-tag">${p.cat}</span>
      <h2>${p.title}</h2>
      <div class="modal-section">
        <h4>The Problem</h4>
        <p>${p.problem}</p>
      </div>
      <div class="modal-section">
        <h4>The Solution</h4>
        <p>${p.solution}</p>
      </div>
      <div class="modal-section">
        <h4>The Impact</h4>
        <p>${p.impact}</p>
      </div>
      <div class="modal-section">
        <h4>Tools Used</h4>
        <div class="modal-tools">${p.tools.map(t => `<span>${t}</span>`).join('')}</div>
      </div>
    `;
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}


/* ==============================
   11. TESTIMONIALS CAROUSEL
   ============================== */
const track = document.getElementById('testiTrack');
const cards = track.querySelectorAll('.testi-card');
const dotsContainer = document.getElementById('testiDots');
let currentSlide = 0;
let autoSlideInterval;

// Create dots
cards.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Slide ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});

function goToSlide(idx) {
  currentSlide = (idx + cards.length) % cards.length;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
  document.querySelectorAll('.testi-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
  });
}

document.getElementById('testiNext').addEventListener('click', () => {
  goToSlide(currentSlide + 1);
  resetAutoSlide();
});
document.getElementById('testiPrev').addEventListener('click', () => {
  goToSlide(currentSlide - 1);
  resetAutoSlide();
});

function startAutoSlide() {
  autoSlideInterval = setInterval(() => goToSlide(currentSlide + 1), 5000);
}
function resetAutoSlide() {
  clearInterval(autoSlideInterval);
  startAutoSlide();
}
startAutoSlide();


/* ==============================
   12. SKILL RINGS ANIMATION
   ============================== */
function animateSkillRings() {
  // Inject SVG defs gradient
  const svgDefs = `<svg style="width:0;height:0;position:absolute"><defs>
    <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0057FF"/>
      <stop offset="100%" stop-color="#7C3AED"/>
    </linearGradient>
  </defs></svg>`;
  document.body.insertAdjacentHTML('afterbegin', svgDefs);

  const rings = document.querySelectorAll('.ring-fill');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const ring = entry.target;
        const pct = parseInt(ring.dataset.pct) || 80;
        const circumference = 2 * Math.PI * 50; // r=50
        const offset = circumference - (pct / 100) * circumference;
        setTimeout(() => {
          ring.style.strokeDashoffset = offset;
        }, 200);
        observer.unobserve(ring);
      }
    });
  }, { threshold: 0.3 });

  rings.forEach(ring => {
    ring.style.strokeDasharray = 2 * Math.PI * 50;
    ring.style.strokeDashoffset = 2 * Math.PI * 50;
    ring.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.22,1,0.36,1)';
    ring.setAttribute('stroke', 'url(#ringGrad)');
    observer.observe(ring);
  });
}

window.addEventListener('load', animateSkillRings);


/* ==============================
   13. PARALLAX (subtle hero)
   ============================== */
const heroContent = document.querySelector('.hero-content');
window.addEventListener('scroll', () => {
  if (heroContent) {
    const y = window.scrollY;
    heroContent.style.transform = `translateY(${y * 0.25}px)`;
    heroContent.style.opacity = 1 - (y / (window.innerHeight * 0.7));
  }
});


/* ==============================
   14. CONTACT FORM
   ============================== */
function handleSubmit(e) {
  e.preventDefault();
  const btn = document.querySelector('.form-submit');
  const success = document.getElementById('formSuccess');
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Sending...';

  setTimeout(() => {
    btn.style.display = 'none';
    success.classList.add('visible');
    document.getElementById('contactForm').reset();
    setTimeout(() => {
      btn.style.display = 'flex';
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Start a Project';
      success.classList.remove('visible');
    }, 5000);
  }, 1500);
}


/* ==============================
   15. SMOOTH ANCHOR SCROLL
   ============================== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    }
  });
});


/* ==============================
   16. HOVER SOUND EFFECT (subtle)
      Visual pulse on hover instead
   ============================== */
document.querySelectorAll('.btn, .nav-cta').forEach(btn => {
  btn.addEventListener('mouseenter', () => {
    btn.style.transition = 'all 0.3s cubic-bezier(0.22,1,0.36,1)';
  });
});


/* ==============================
   17. DYNAMIC YEAR IN FOOTER
   ============================== */
const yearEls = document.querySelectorAll('.footer-bottom span:first-child');
yearEls.forEach(el => {
  el.textContent = el.textContent.replace('2024', new Date().getFullYear());
});
