(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('mainNav');
  const progressBar = document.getElementById('scrollProgress');
  const backToTopBtn = document.getElementById('backToTop');
  const progressCircle = document.getElementById('backTopCircle');
  const navLinks = document.querySelectorAll('.site-nav .nav-link[href^="#"]');
  const navCollapseEl = document.getElementById('navbarNav');
  const toastEl = document.getElementById('copyToast');
  let toastTimer = null;

  // 0. Preloader fallback (controlled by GSAP coder-boy sequence in section 16 when loaded)
  const preloader = document.getElementById('preloader');
  if (preloader && typeof window.gsap === 'undefined') {
    window.addEventListener('load', () => {
      setTimeout(() => preloader.classList.add('is-done'), prefersReduced ? 0 : 650);
    });
    setTimeout(() => preloader.classList.add('is-done'), 2200);
  }

  // 1. Dark / Light Mode Toggle (persisted in localStorage)
  const modeBtn = document.getElementById('themeModeBtn');
  const modeIcon = document.getElementById('themeModeIcon');
  const extraModeBtns = document.querySelectorAll('[data-theme-toggle]');
  const extraModeIcons = document.querySelectorAll('[data-theme-icon]');
  const applyMode = (mode) => {
    document.documentElement.setAttribute('data-theme-mode', mode);
    const iconCls = mode === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    if (modeIcon) modeIcon.className = iconCls;
    extraModeIcons.forEach((icon) => { icon.className = iconCls; });
    try { localStorage.setItem('amit-portfolio-mode', mode); } catch {}
  };

  let savedMode = 'dark';
  try { savedMode = localStorage.getItem('amit-portfolio-mode') || 'dark'; } catch {}
  applyMode(savedMode);

  const handleModeToggle = () => {
    const current = document.documentElement.getAttribute('data-theme-mode') || 'dark';
    applyMode(current === 'dark' ? 'light' : 'dark');
  };

  if (modeBtn) modeBtn.addEventListener('click', handleModeToggle);
  extraModeBtns.forEach((btn) => btn.addEventListener('click', handleModeToggle));

  // 2. Custom Lerped Cursor (Desktop Pointer Only)
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  if (cursorDot && cursorRing && !prefersReduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
      cursorDot.style.left = `${mx}px`;
      cursorDot.style.top = `${my}px`;
    });

    const animateRing = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    document.querySelectorAll('a, button, .glass-card, input, textarea').forEach((el) => {
      el.addEventListener('pointerenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => cursorRing.classList.remove('is-hover'));
    });
  }

  // 3. Interactive Hero Neural Particle Canvas
  const canvas = document.getElementById('heroCanvas');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, particles = [];
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      const count = Math.min(64, Math.max(24, Math.floor((w * h) / 18000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 1
      }));
    };

    window.addEventListener('resize', resize);
    resize();

    const heroSec = document.getElementById('hero');
    if (heroSec) {
      heroSec.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
      });
      heroSec.addEventListener('pointerleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-cyan').trim() || '#38BDF8';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        const dxm = mouse.x - p.x;
        const dym = mouse.y - p.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 140 && distM > 1) {
          p.x -= (dxm / distM) * 0.65;
          p.y -= (dym / distM) * 0.65;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.55;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 125) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = accent;
            ctx.globalAlpha = (1 - d / 125) * 0.22;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // 4. Live Accent Color Switcher
  const themes = {
    cyan: { cyan: '#38BDF8', indigo: '#6366F1', bright: 'rgba(56, 189, 248, 0.4)' },
    violet: { cyan: '#C084FC', indigo: '#EC4899', bright: 'rgba(192, 132, 252, 0.42)' },
    emerald: { cyan: '#34D399', indigo: '#06B6D4', bright: 'rgba(52, 211, 153, 0.42)' }
  };
  document.querySelectorAll('.theme-dot[data-theme]').forEach((dot) => {
    dot.addEventListener('click', () => {
      const t = themes[dot.dataset.theme];
      if (!t) return;
      document.documentElement.style.setProperty('--accent-cyan', t.cyan);
      document.documentElement.style.setProperty('--accent-indigo', t.indigo);
      document.documentElement.style.setProperty('--border-bright', t.bright);
      document.querySelectorAll('.theme-dot').forEach((d) => d.classList.toggle('is-active', d === dot));
    });
  });

  // 5. Card sheen on pointermove
  if (!prefersReduced) {
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--card-x', `${e.clientX - r.left}px`);
        card.style.setProperty('--card-y', `${e.clientY - r.top}px`);
      });
    });
  }

  // 6. Scroll progress, sticky nav, and SVG ring back-to-top
  let circumference = 0;
  if (progressCircle) {
    const r = parseFloat(progressCircle.getAttribute('r')) || 22;
    circumference = 2 * Math.PI * r;
    progressCircle.style.strokeDasharray = `${circumference}`;
    progressCircle.style.strokeDashoffset = `${circumference}`;
  }

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0;

    if (progressBar) progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    if (nav) nav.classList.toggle('is-scrolled', y > 28);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > 450);
    if (progressCircle && circumference) {
      progressCircle.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  // 7. Hero spotlight & 3D tilt
  const heroSection = document.getElementById('hero');
  if (heroSection && !prefersReduced) {
    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      heroSection.style.setProperty('--mx', `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      heroSection.style.setProperty('--my', `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    });
  }

  const tiltCard = document.getElementById('heroTiltCard');
  if (tiltCard && !prefersReduced) {
    tiltCard.addEventListener('pointermove', (e) => {
      const r = tiltCard.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tiltCard.style.transform = `rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg)`;
    });
    tiltCard.addEventListener('pointerleave', () => {
      tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  // 8. Magnetic buttons
  if (!prefersReduced) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.24;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  // 9. Typing cycler & Text Scramble
  const typedEl = document.getElementById('typedWord');
  if (typedEl) {
    const words = (typedEl.dataset.words || 'Pixel-Accurate UI|Webflow & WordPress|Shopify Themes|High-Speed Frontends').split('|');
    if (prefersReduced) {
      typedEl.textContent = words[0];
    } else {
      let wordIdx = 0, charIdx = words[0].length, deleting = true;
      const stepType = () => {
        const current = words[wordIdx];
        if (deleting) {
          charIdx--;
          typedEl.textContent = current.slice(0, charIdx);
          if (charIdx <= 0) {
            deleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            setTimeout(stepType, 260);
            return;
          }
          setTimeout(stepType, 34);
        } else {
          charIdx++;
          typedEl.textContent = current.slice(0, charIdx);
          if (charIdx >= current.length) {
            deleting = true;
            setTimeout(stepType, 1750);
            return;
          }
          setTimeout(stepType, 58);
        }
      };
      setTimeout(stepType, 1750);
    }
  }

  if (!prefersReduced) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/';
    document.querySelectorAll('[data-scramble]').forEach((el) => {
      const original = el.textContent;
      el.addEventListener('pointerenter', () => {
        let iter = 0;
        clearInterval(el._scramTimer);
        el._scramTimer = setInterval(() => {
          el.textContent = original
            .split('')
            .map((ch, idx) => (ch === ' ' || idx < iter ? original[idx] : chars[Math.floor(Math.random() * chars.length)]))
            .join('');
          iter += 0.5;
          if (iter >= original.length) {
            clearInterval(el._scramTimer);
            el.textContent = original;
          }
        }, 28);
      });
    });
  }

  // 10. Scroll-reveal & Scroll-spy
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window && !prefersReduced) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay = `${entry.target.dataset.delay || '0'}ms`;
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const spyObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((s) => spyObs.observe(s));
  }

  // Mobile Slide-In Sidebar Drawer
  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const mobileNavClose = document.getElementById('mobileNavClose');
  const navDrawerBackdrop = document.getElementById('navDrawerBackdrop');

  const closeNavDrawer = () => {
    if (!navCollapseEl) return;
    navCollapseEl.classList.remove('is-open');
    if (navDrawerBackdrop) navDrawerBackdrop.classList.remove('is-open');
    document.body.classList.remove('nav-drawer-open');
    if (mobileNavToggle) mobileNavToggle.setAttribute('aria-expanded', 'false');
  };

  const openNavDrawer = () => {
    if (!navCollapseEl) return;
    navCollapseEl.classList.add('is-open');
    if (navDrawerBackdrop) navDrawerBackdrop.classList.add('is-open');
    document.body.classList.add('nav-drawer-open');
    if (mobileNavToggle) mobileNavToggle.setAttribute('aria-expanded', 'true');
  };

  if (mobileNavToggle) {
    mobileNavToggle.addEventListener('click', () => {
      if (navCollapseEl && navCollapseEl.classList.contains('is-open')) {
        closeNavDrawer();
      } else {
        openNavDrawer();
      }
    });
  }
  if (mobileNavClose) mobileNavClose.addEventListener('click', closeNavDrawer);
  if (navDrawerBackdrop) navDrawerBackdrop.addEventListener('click', closeNavDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navCollapseEl && navCollapseEl.classList.contains('is-open')) {
      closeNavDrawer();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 992) closeNavDrawer();
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeNavDrawer);
  });
  if (navCollapseEl) {
    navCollapseEl.querySelectorAll('.nav-drawer-actions a[href^="#"]').forEach((cta) => {
      cta.addEventListener('click', closeNavDrawer);
    });
  }

  // 11. Animated counters
  const counterEls = document.querySelectorAll('[data-count]');
  if (counterEls.length && !prefersReduced && 'IntersectionObserver' in window) {
    const runCounter = (el) => {
      const target = Number(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const duration = 1000;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => countObs.observe(el));
  }

  // 12. Project filter with live counts & Quick View modal (with screenshot)
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const projectCols = document.querySelectorAll('.project-col[data-category]');

  filterBtns.forEach((btn) => {
    const cat = btn.dataset.filter;
    const countSpan = btn.querySelector('.count');
    if (countSpan) {
      const n = cat === 'all'
        ? projectCols.length
        : Array.from(projectCols).filter((c) => c.dataset.category === cat).length;
      countSpan.textContent = String(n);
    }

    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projectCols.forEach((col) => {
        col.classList.toggle('d-none', !(cat === 'all' || col.dataset.category === cat));
      });
    });
  });

  const modalEl = document.getElementById('projectModal');
  if (modalEl && window.bootstrap) {
    const modalTitle = document.getElementById('projectModalTitle');
    const modalCat = document.getElementById('projectModalCategory');
    const modalDesc = document.getElementById('projectModalDesc');
    const modalImg = document.getElementById('projectModalImg');
    const modalStack = document.getElementById('projectModalStack');
    const modalLink = document.getElementById('projectModalLink');

    document.querySelectorAll('[data-project-preview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalTitle.textContent = btn.dataset.title || '';
        modalCat.textContent = btn.dataset.categoryLabel || '';
        modalDesc.textContent = btn.dataset.desc || '';
        if (modalImg && btn.dataset.img) {
          modalImg.src = btn.dataset.img;
          modalImg.alt = btn.dataset.title || 'Project preview';
        }
        if (modalLink) {
          const cardLiveAnchor = btn.closest('.pj-overlay')?.querySelector('a[href^="http"]');
          const liveUrl = btn.dataset.liveUrl || (cardLiveAnchor ? cardLiveAnchor.getAttribute('href') : '');
          if (liveUrl) {
            modalLink.href = liveUrl;
            modalLink.classList.remove('d-none');
            const label = btn.dataset.liveLabel || 'Visit Live Site';
            modalLink.innerHTML = `${label} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>`;
          } else {
            modalLink.href = '#';
            modalLink.classList.add('d-none');
          }
        }
        modalStack.innerHTML = '';
        (btn.dataset.stack || '').split(',').forEach((tech) => {
          const span = document.createElement('span');
          span.className = 'tech-chip';
          span.textContent = tech.trim();
          modalStack.appendChild(span);
        });
        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      });
    });
  }

  // 13. Live iamitech Toolkit (Text Setup Demo)
  const tkInput = document.getElementById('tkInput');
  const tkOutput = document.getElementById('tkOutput');
  const tkCount = document.getElementById('tkCount');
  const tkOpts = { strip: true, collapse: true, trim: true };
  let tkMode = 'orig';

  const toTitleCase = (s) => s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
  const toSentenceCase = (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());

  const runToolkit = () => {
    if (!tkInput || !tkOutput) return;
    let txt = tkInput.value;
    if (tkOpts.strip) txt = txt.replace(/<[^>]*>/g, '');
    if (tkOpts.collapse) txt = txt.replace(/[ \t]{2,}/g, ' ');
    if (tkOpts.trim) txt = txt.split('\n').map((l) => l.trim()).join('\n');

    if (tkMode === 'upper') txt = txt.toUpperCase();
    else if (tkMode === 'lower') txt = txt.toLowerCase();
    else if (tkMode === 'sentence') txt = toSentenceCase(txt);
    else if (tkMode === 'title') txt = toTitleCase(txt);

    tkOutput.textContent = txt || 'Cleaned output appears here...';
    if (tkCount) {
      const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      tkCount.textContent = `${words} words · ${txt.length} chars`;
    }
  };

  if (tkInput) {
    tkInput.addEventListener('input', runToolkit);
    document.querySelectorAll('.tk-opt[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.opt;
        tkOpts[key] = !tkOpts[key];
        btn.classList.toggle('is-on', tkOpts[key]);
        runToolkit();
      });
    });
    document.querySelectorAll('.tk-case[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tkMode = btn.dataset.mode;
        document.querySelectorAll('.tk-case').forEach((b) => b.classList.toggle('is-on', b === btn));
        runToolkit();
      });
    });
    const exBtn = document.getElementById('tkExampleBtn');
    if (exBtn) {
      exBtn.addEventListener('click', () => {
        tkInput.value = '<h1>  WELCOME   TO   AMITS DESIGN  </h1>\n<p>  clean   html5,  scss &amp;  pixel-accurate   ui!  </p>';
        runToolkit();
      });
    }
    const cpBtn = document.getElementById('tkCopyBtn');
    if (cpBtn) {
      cpBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(tkOutput.textContent);
          showToast('Copied cleaned text!');
        } catch {
          showToast('Select and copy from output box');
        }
      });
    }
    runToolkit();
  }

  // 14. Testimonials Carousel
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  const dotsWrap = document.getElementById('testimonialDots');
  if (track && dotsWrap) {
    const slides = track.querySelectorAll('.testimonial-slide');
    let idx = 0;

    const goTo = (next) => {
      idx = (next + slides.length) % slides.length;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dotsWrap.querySelectorAll('button').forEach((d, i) => {
        d.classList.toggle('active', i === idx);
        d.setAttribute('aria-selected', String(i === idx));
      });
    };

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(idx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(idx + 1));

    let autoTimer = !prefersReduced ? setInterval(() => goTo(idx + 1), 6500) : null;
    const carouselBox = document.getElementById('testimonialCarousel');
    if (carouselBox && autoTimer) {
      carouselBox.addEventListener('mouseenter', () => clearInterval(autoTimer));
      carouselBox.addEventListener('mouseleave', () => {
        autoTimer = setInterval(() => goTo(idx + 1), 6500);
      });
    }
  }

  // 15. Toast & Contact Form
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(`Copy manually: ${val}`);
      }
    });
  });

  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  // Change this endpoint for GitHub Pages static hosting (e.g. FormSubmit or Web3Forms AJAX URL)
  const CONTACT_ENDPOINT = 'contact.php';
  const showThankYouPopup = (senderName) => {
    const tyModalEl = document.getElementById('thankYouModal');
    const tyTextEl = document.getElementById('thankYouModalText');
    if (tyTextEl && senderName) {
      tyTextEl.textContent = `Thanks, ${senderName}! We received your message and will reply shortly.`;
    }
    if (tyModalEl && window.bootstrap && bootstrap.Modal) {
      bootstrap.Modal.getOrCreateInstance(tyModalEl).show();
    }
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = form.querySelector('#visitorName').value.trim();
      const email = form.querySelector('#visitorEmail').value.trim();
      const subject = form.querySelector('#visitorSubject').value.trim();
      const message = form.querySelector('#visitorMessage').value.trim();
      const submitBtn = form.querySelector('button[type="submit"]');

      if (!name || !email || !message) {
        if (feedback) {
          feedback.className = 'alert alert-warning mt-3 mb-0 py-2 px-3 small';
          feedback.textContent = 'Please fill in your name, email, and project details.';
        }
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        if (feedback) {
          feedback.className = 'alert alert-warning mt-3 mb-0 py-2 px-3 small';
          feedback.textContent = 'Please enter a valid email address.';
        }
        return;
      }

      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
      }
      if (feedback) {
        feedback.className = 'alert alert-info mt-3 mb-0 py-2 px-3 small';
        feedback.textContent = 'Sending your message...';
      }

      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            subject,
            _subject: subject ? `[iamitstudio] ${subject}` : `[iamitstudio] Project Inquiry from ${name}`,
            _replyto: email,
            message,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false || data.success === 'false' || data.success === false) {
          throw new Error(data.message || 'Unable to send message right now.');
        }

        if (feedback) {
          feedback.className = '';
          feedback.textContent = '';
        }
        showThankYouPopup(name);
        form.reset();
      } catch (err) {
        if (feedback) {
          feedback.className = 'alert alert-danger mt-3 mb-0 py-2 px-3 small';
          feedback.textContent = err.message || 'Could not send message. Please email amitsuthar101@gmail.com directly.';
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  // 16. Interactive Footer AI Coding Boy & Live Bikaner IST Clock
  const avatarCard = document.getElementById('footerAvatarCard');
  const avatarSpeechText = document.getElementById('avatarSpeechText');
  if (avatarCard) {
    if (avatarSpeechText) {
      const devStatuses = [
        'Compiling clean SCSS...',
        'PageSpeed: 99/100 ready!',
        'Pixel-perfect Figma check',
        'Coffee level: 88% full',
        'Open for Webflow & WP',
        'Zero console errors!'
      ];
      let statusIdx = 0;

      const cycleAvatarStatus = () => {
        statusIdx = (statusIdx + 1) % devStatuses.length;
        avatarSpeechText.textContent = devStatuses[statusIdx];
        avatarCard.classList.remove('is-boosted');
        void avatarCard.offsetWidth;
        avatarCard.classList.add('is-boosted');
      };

      if (!prefersReduced) {
        setInterval(cycleAvatarStatus, 4500);
      }

      avatarCard.addEventListener('click', cycleAvatarStatus);
      avatarCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cycleAvatarStatus();
        }
      });
    }

    if (window.matchMedia('(pointer: fine)').matches && !prefersReduced) {
      avatarCard.addEventListener('mousemove', (e) => {
        const rect = avatarCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        avatarCard.style.transform = `perspective(700px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
      });
      avatarCard.addEventListener('mouseleave', () => {
        avatarCard.style.transform = '';
      });
    }

    // Smooth Eye Tracking following the mouse cursor
    const eyes = Array.from(avatarCard.querySelectorAll('.dev-eye'));
    const devHead = avatarCard.querySelector('.dev-head');
    if (eyes.length === 2 && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
      const basePos = eyes.map((el) => ({
        cx: parseFloat(el.getAttribute('cx')) || 0,
        cy: parseFloat(el.getAttribute('cy')) || 0,
      }));
      let targetX = 0;
      let targetY = 0;
      let currX = 0;
      let currY = 0;
      let rafId = null;

      const animateEyes = () => {
        currX += (targetX - currX) * 0.16;
        currY += (targetY - currY) * 0.16;

        eyes.forEach((eye, i) => {
          eye.setAttribute('cx', (basePos[i].cx + currX * 4.2).toFixed(2));
          eye.setAttribute('cy', (basePos[i].cy + currY * 2.5).toFixed(2));
        });

        if (devHead) {
          devHead.style.transform = `translate(${(currX * 2).toFixed(2)}px, ${(currY * 1.4).toFixed(2)}px)`;
          devHead.style.transformOrigin = '180px 112px';
        }

        if (Math.abs(targetX - currX) > 0.005 || Math.abs(targetY - currY) > 0.005) {
          rafId = requestAnimationFrame(animateEyes);
        } else {
          rafId = null;
        }
      };

      const onPointerMove = (e) => {
        const rect = avatarCard.getBoundingClientRect();
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.45;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const dist = Math.hypot(dx, dy) || 1;
        const strength = Math.min(dist / 240, 1);

        targetX = (dx / dist) * strength;
        targetY = (dy / dist) * strength;

        if (!rafId) {
          rafId = requestAnimationFrame(animateEyes);
        }
      };

      window.addEventListener('mousemove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
        if (!rafId) {
          rafId = requestAnimationFrame(animateEyes);
        }
      });
    }
  }

  const localTimeEl = document.getElementById('footerLocalTime');
  if (localTimeEl) {
    const updateIST = () => {
      try {
        const nowStr = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }).format(new Date());
        localTimeEl.textContent = `${nowStr.toUpperCase()} IST`;
      } catch {
        localTimeEl.textContent = 'IST (UTC+5:30)';
      }
    };
    updateIST();
    setInterval(updateIST, 30000);
  }

  // 16. GSAP + ScrollTrigger — Fausto Melchiorre-inspired Kinetic Motion
  if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Ensure .reveal elements show cleanly when controlled by GSAP
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));

    // 16a. Top Scroll Progress Bar
    const existingBar = document.querySelector('.fm-scroll-progress');
    if (existingBar) existingBar.remove();
    const fmProgress = document.createElement('div');
    fmProgress.className = 'fm-scroll-progress';
    fmProgress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fmProgress);
    gsap.to(fmProgress, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.2
      }
    });

    // 16b. Interactive Halftone Particle Wave inside Hero (cursor-reactive)
    const heroEl = document.getElementById('hero');
    if (heroEl && !document.querySelector('.fm-halftone-canvas')) {
      const htCanvas = document.createElement('canvas');
      htCanvas.className = 'fm-halftone-canvas';
      htCanvas.setAttribute('aria-hidden', 'true');
      heroEl.prepend(htCanvas);
      const ctx = htCanvas.getContext('2d');
      let htW = 0;
      let htH = 0;
      let mx = -9999;
      let my = -9999;
      let tick = 0;

      const resizeHt = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        htW = heroEl.clientWidth;
        htH = heroEl.clientHeight;
        htCanvas.width = Math.max(1, Math.floor(htW * dpr));
        htCanvas.height = Math.max(1, Math.floor(htH * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeHt();
      window.addEventListener('resize', resizeHt);

      heroEl.addEventListener('pointermove', (e) => {
        const r = heroEl.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
      });
      heroEl.addEventListener('pointerleave', () => {
        mx = -9999;
        my = -9999;
      });

      const gap = 32;
      const drawHalftone = () => {
        tick += 0.04;
        ctx.clearRect(0, 0, htW, htH);
        const isLight = document.documentElement.getAttribute('data-theme-mode') === 'light';
        const baseColor = isLight ? '8, 145, 178' : '34, 211, 238';
        const accentColor = isLight ? '217, 119, 6' : '255, 181, 71';

        for (let y = gap * 0.5; y < htH; y += gap) {
          for (let x = gap * 0.5; x < htW; x += gap) {
            const dx = x - mx;
            const dy = y - my;
            const dist = Math.hypot(dx, dy);
            const wave = Math.sin(x * 0.02 + tick) * Math.cos(y * 0.02 - tick * 0.8);
            const influence = Math.max(0, 1 - dist / 220);
            const radius = Math.max(1.2, 1.75 + wave * 0.95 + influence * 5.2);
            const alpha = Math.min(0.95, 0.22 + Math.max(0, wave) * 0.24 + influence * 0.65);

            const push = influence * 7;
            ctx.beginPath();
            ctx.arc(x + (dx / (dist || 1)) * push, y + (dy / (dist || 1)) * push, radius, 0, Math.PI * 2);
            ctx.fillStyle = influence > 0.28
              ? `rgba(${accentColor}, ${alpha.toFixed(3)})`
              : `rgba(${baseColor}, ${alpha.toFixed(3)})`;
            ctx.fill();
          }
        }
        requestAnimationFrame(drawHalftone);
      };
      requestAnimationFrame(drawHalftone);
    }

    // 16c. Per-Character Masked Kinetic Hero Headline Split (preserves gradient-text)
    const splitChars = (el) => {
      if (!el || el.dataset.fmSplit) return [];
      el.dataset.fmSplit = '1';
      const chars = [];
      const walk = (node, container) => {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              container.appendChild(document.createTextNode(' '));
              return;
            }
            const wordSpan = document.createElement('span');
            wordSpan.className = 'fm-word';
            Array.from(part).forEach((ch) => {
              const mask = document.createElement('span');
              mask.className = 'fm-char-mask';
              const inner = document.createElement('span');
              inner.className = 'fm-char';
              inner.textContent = ch;
              mask.appendChild(inner);
              wordSpan.appendChild(mask);
              chars.push(inner);
            });
            container.appendChild(wordSpan);
          });
        } else if (node.nodeType === 1) {
          const clone = document.createElement(node.tagName);
          Array.from(node.attributes).forEach((attr) => clone.setAttribute(attr.name, attr.value));
          Array.from(node.childNodes).forEach((child) => walk(child, clone));
          container.appendChild(clone);
        }
      };
      const frag = document.createDocumentFragment();
      Array.from(el.childNodes).forEach((child) => walk(child, frag));
      el.innerHTML = '';
      el.appendChild(frag);
      return chars;
    };

    const heroTitle = document.querySelector('#hero .hero-title');
    const heroChars = splitChars(heroTitle);

    // Prepare hero timeline PAUSED so it fires RIGHT AFTER preloader lifts
    const heroTl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
    heroTl.from('#hero .status-pill', { y: 24, opacity: 0, duration: 0.55, clearProps: 'transform,opacity' });
    if (heroChars.length) {
      heroTl.from(heroChars, {
        yPercent: 120,
        rotation: 6,
        opacity: 0,
        duration: 0.8,
        stagger: { amount: 0.6, from: 'start' },
        clearProps: 'transform,opacity'
      }, '-=0.35');
    }
    heroTl.from('#hero .hero-kicker, #hero .hero-lead, #hero .btn-glow', {
      y: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    }, '-=0.45');
    heroTl.from('#hero #heroTiltCard, #hero .orbit-sticker, #hero .float-pill', {
      y: 48,
      scale: 0.92,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    }, '-=0.7');

    // 16c-pre. GSAP Coder Boy on Laptop Preloader -> lifts curtain into Hero reveal
    let heroStarted = false;
    const playHero = () => {
      if (heroStarted) return;
      heroStarted = true;
      heroTl.play(0);
    };

    const pl = document.getElementById('preloader');
    if (pl && pl.classList.contains('ldr-pro') && !pl.classList.contains('is-done')) {
      const pctEl = document.getElementById('ldrPct');
      const statusEl = document.getElementById('ldrStatus');
      const fillEl = document.getElementById('ldrFill');
      const letters = pl.querySelectorAll('#ldrBrand span');

      // Typing hands + subtle focused head bob + coffee steam + screen glow
      const typingL = gsap.to('#ldrHandL', { y: -3.5, x: 1.5, duration: 0.14, repeat: -1, yoyo: true, ease: 'power1.inOut' });
      const typingR = gsap.to('#ldrHandR', { y: 3, x: -1.5, duration: 0.12, delay: 0.07, repeat: -1, yoyo: true, ease: 'power1.inOut' });
      const headBob = gsap.to('#ldrHead', { y: 2.5, rotation: 1.8, transformOrigin: '144px 96px', duration: 0.85, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      const glowPulse = gsap.to('#ldrGlow, #ldrLightCone', { opacity: 0.72, duration: 0.65, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      const steam1 = gsap.to('#ldrSteam1', { y: -9, opacity: 0, duration: 1.35, repeat: -1, ease: 'power1.out' });
      const steam2 = gsap.to('#ldrSteam2', { y: -11, opacity: 0, duration: 1.55, delay: 0.45, repeat: -1, ease: 'power1.out' });
      const floats = gsap.to('#ldrFloat1, #ldrFloat2, #ldrFloat3', {
        y: -7,
        duration: 1.15,
        stagger: { each: 0.25, repeat: -1, yoyo: true },
        ease: 'sine.inOut'
      });

      const counter = { val: 0 };
      const phrases = ['Booting workspace...', 'Crafting UI...', 'Compiling GSAP...', 'Launching iamitstudio'];

      const ldrTl = gsap.timeline();
      ldrTl
        .from('#ldrCoderSvg', { y: 24, opacity: 0, scale: 0.94, duration: 0.55, ease: 'power3.out' })
        .from(letters, { yPercent: 115, opacity: 0, duration: 0.52, stagger: 0.032, ease: 'power4.out' }, '-=0.35')
        .to(counter, {
          val: 100,
          duration: 1.65,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = Math.round(counter.val);
            if (pctEl) pctEl.textContent = `${p}%`;
            if (fillEl) fillEl.style.transform = `scaleX(${p / 100})`;
            if (statusEl) {
              const idx = p < 28 ? 0 : p < 62 ? 1 : p < 92 ? 2 : 3;
              statusEl.textContent = phrases[idx];
            }
          }
        }, '-=0.25')
        .to('.ldr-stage', { y: -28, opacity: 0, duration: 0.4, ease: 'power3.in' }, '+=0.12')
        .to(pl, {
          yPercent: -100,
          duration: 0.78,
          ease: 'power4.inOut',
          onStart: () => setTimeout(playHero, 260),
          onComplete: () => {
            typingL.kill();
            typingR.kill();
            headBob.kill();
            glowPulse.kill();
            steam1.kill();
            steam2.kill();
            floats.kill();
            pl.classList.add('is-done');
            playHero();
          }
        }, '-=0.14');
    } else {
      playHero();
    }

    // 16d. Hero Scroll-Scrub Parallax Depth (strong, unmistakable)
    if (heroEl) {
      gsap.to('#hero .hero-title', {
        y: -72,
        ease: 'none',
        scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 0.35 }
      });
      gsap.to('#hero #heroTiltCard', {
        y: -96,
        rotation: -3,
        ease: 'none',
        scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 0.45 }
      });
      gsap.to('#hero .orbit-sticker', {
        y: -120,
        rotation: 160,
        ease: 'none',
        scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 0.55 }
      });
    }

    // 16e. Editorial Scroll-Scrub Word Opacity Reveal on Section Subtitles
    const splitWords = (el) => {
      if (!el || el.dataset.fmWords) return [];
      el.dataset.fmWords = '1';
      const words = [];
      const text = el.textContent.trim();
      if (!text) return [];
      el.innerHTML = '';
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          el.appendChild(document.createTextNode(' '));
        } else {
          const span = document.createElement('span');
          span.className = 'fm-scrub-word';
          span.textContent = part;
          el.appendChild(span);
          words.push(span);
        }
      });
      return words;
    };

    document.querySelectorAll('.section-pad .section-subtitle').forEach((sub) => {
      const words = splitWords(sub);
      if (!words.length) return;
      gsap.fromTo(
        words,
        { opacity: 0.14, y: 10 },
        {
          opacity: 1,
          y: 0,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: {
            trigger: sub,
            start: 'top 92%',
            end: 'top 48%',
            scrub: 0.35
          }
        }
      );
    });

    // Section headers continuous scroll-scrub glide
    document.querySelectorAll('.section-pad').forEach((sec) => {
      const eyebrow = sec.querySelector('.section-eyebrow');
      const title = sec.querySelector('.section-title');
      if (eyebrow) {
        gsap.fromTo(
          eyebrow,
          { x: -32, opacity: 0.4 },
          {
            x: 18,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: sec, start: 'top 95%', end: 'bottom 20%', scrub: 0.45 }
          }
        );
      }
      if (title) {
        gsap.fromTo(
          title,
          { y: 38, opacity: 0.35 },
          {
            y: -18,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: sec, start: 'top 92%', end: 'center 25%', scrub: 0.45 }
          }
        );
      }
    });

    // 16f. Continuous Scroll-Scrub Parallax on EVERY Section Card
    const scrubGroup = (selector, configFn) => {
      document.querySelectorAll(selector).forEach((el, idx) => {
        const cfg = configFn(idx, el);
        el.classList.add('fm-animating');
        gsap.fromTo(el, cfg.from, Object.assign({}, cfg.to, {
          ease: 'none',
          scrollTrigger: {
            trigger: cfg.trigger || el,
            start: cfg.start || 'top 98%',
            end: cfg.end || 'bottom 8%',
            scrub: cfg.scrub !== undefined ? cfg.scrub : 0.5
          }
        }));
      });
    };

    // #about — crisp aligned entrance (no crooked rotation)
    const abAnims = document.querySelectorAll('#about .ab-anim');
    if (abAnims.length) {
      gsap.fromTo(
        abAnims,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 78%',
            once: true
          }
        }
      );
    }

    // #services — One Worth Service-style staggered rise + SVG stroke-draw
    const owsSteps = document.querySelectorAll('#services .ows-st');
    if (owsSteps.length) {
      gsap.fromTo(
        owsSteps,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: '#owsSteps',
            start: 'top 86%',
            once: true
          }
        }
      );

      // Stroke-draw every wireframe diagram & icon path as the section enters
      document.querySelectorAll('#services .ows-st').forEach((cell, idx) => {
        const paths = cell.querySelectorAll('[pathLength]');
        if (!paths.length) return;
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 1.25,
          stagger: 0.04,
          delay: (idx % 4) * 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cell,
            start: 'top 90%',
            once: true
          }
        });
      });

      // Subtle continuous scroll-scrub depth on diagram tiles
      document.querySelectorAll('#services .ows-pd').forEach((svg, i) => {
        gsap.fromTo(
          svg,
          { y: i % 2 === 0 ? 14 : -10, scale: 0.96 },
          {
            y: i % 2 === 0 ? -14 : 10,
            scale: 1.02,
            ease: 'none',
            scrollTrigger: {
              trigger: svg.closest('.ows-st') || svg,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65
            }
          }
        );
      });
    }

    // #projects featured web apps — alternating column glide
    scrubGroup('#projects .project-featured-card', (i) => ({
      from: { y: i % 2 === 0 ? 48 : 16, scale: 0.95 },
      to: { y: i % 2 === 0 ? -26 : -44, scale: 1 },
      scrub: 0.55
    }));

    // #projects agency site cards — subtle diagonal parallax drift
    scrubGroup('#projects .project-card', (i) => ({
      from: { y: i % 2 === 0 ? 52 : 24, x: i % 2 === 0 ? -14 : 14, scale: 0.96 },
      to: { y: i % 2 === 0 ? -24 : -38, x: 0, scale: 1 },
      scrub: 0.55
    }));

    // Internal screenshot parallax inside every project card image
    document.querySelectorAll('#projects .project-card img, #projects .project-featured-card img').forEach((img) => {
      gsap.fromTo(
        img,
        { scale: 1.12, yPercent: -6 },
        {
          scale: 1.02,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('article') || img,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    });

    // #testimonials carousel — smooth scale + drift scrub
    const testiWrap = document.getElementById('testimonialCarousel');
    if (testiWrap) {
      gsap.fromTo(
        testiWrap,
        { y: 48, scale: 0.93, opacity: 0.45 },
        {
          y: -24,
          scale: 1.01,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#testimonials',
            start: 'top 92%',
            end: 'bottom 20%',
            scrub: 0.55
          }
        }
      );
    }

    // #contact glass cards — counter-glide in from left/right on scroll
    scrubGroup('#contact .glass-card', (i) => ({
      from: { x: i % 2 === 0 ? -28 : 28, y: 36, scale: 0.96 },
      to: { x: 0, y: -16, scale: 1 },
      scrub: 0.5
    }));

    // Footer animated avatar / CTA card — smooth scrubbed rise
    const footerEl = document.querySelector('footer');
    if (footerEl) {
      const footerCta = footerEl.querySelector('.avatar-card, .footer-cta, .row');
      if (footerCta) {
        gsap.fromTo(
          footerCta,
          { y: 42, scale: 0.96 },
          {
            y: -12,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footerEl,
              start: 'top 98%',
              end: 'top 42%',
              scrub: 0.5
            }
          }
        );
      }
    }

    // 16g. Changers Studio-style Pinned Horizontal Scroll Featured Work
    const fwSection = document.getElementById('featuredWork');
    const fwTrack = document.getElementById('csFwTrack');
    const fwCount = document.getElementById('csFwCount');
    if (fwSection && fwTrack) {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 961px)', () => {
        const slides = gsap.utils.toArray('#csFwTrack .cs-fw-slide');
        const total = slides.length;
        if (total < 2) return;

        const scrollTween = gsap.to(fwTrack, {
          x: () => -(fwTrack.scrollWidth - window.innerWidth),
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: fwSection,
            pin: true,
            scrub: 1.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
            end: () => `+=${Math.max(0, fwTrack.scrollWidth - window.innerWidth)}`,
            onUpdate: (self) => {
              const idx = Math.min(total - 1, Math.round(self.progress * (total - 1)));
              if (fwCount) {
                fwCount.textContent = `(${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')})`;
              }
              const bg = slides[idx] && slides[idx].getAttribute('data-bg');
              if (bg) fwSection.setAttribute('data-active-bg', bg);
            }
          }
        });

        // Subtle inner parallax on each slide's visual as it crosses horizontally
        slides.forEach((slide) => {
          const vis = slide.querySelector('.cs-fw-visual');
          if (vis) {
            gsap.fromTo(
              vis,
              { scale: 0.94, y: 14, force3D: true },
              {
                scale: 1,
                y: 0,
                force3D: true,
                ease: 'none',
                scrollTrigger: {
                  trigger: slide,
                  containerAnimation: scrollTween,
                  start: 'left 92%',
                  end: 'center center',
                  scrub: 0.9
                }
              }
            );
          }
        });
      });
    }

    // 16h. Enhanced GSAP Elastic Magnetic Buttons
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.25, ease: 'power2.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.25, ease: 'power2.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.26);
        yTo((e.clientY - r.top - r.height / 2) * 0.3);
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.38)' });
      });
    });

    // 16i. Next-Level Interactive Background: Flowing Aurora + Geometric Constellation + Wireframe Polygons + Click Ripples
    const fxCanvas = document.getElementById('gsFxCanvas');
    if (fxCanvas) {
      const fctx = fxCanvas.getContext('2d');
      let W = 0;
      let H = 0;
      let dpr = 1;
      const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35, tx: window.innerWidth * 0.5, ty: window.innerHeight * 0.35, active: false };
      let time = 0;
      let scrollY = window.scrollY || 0;
      const ripples = [];
      const nodes = [];
      const polys = [];

      const makePoly = (idx) => ({
        x: Math.random() * (W || 1280),
        y: Math.random() * (H || 800),
        r: 18 + Math.random() * 28,
        sides: idx % 3 === 0 ? 6 : idx % 3 === 1 ? 3 : 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.008,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.22,
        depth: 0.4 + Math.random() * 0.9
      });

      const resizeFx = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        W = window.innerWidth;
        H = window.innerHeight;
        fxCanvas.width = Math.max(1, Math.floor(W * dpr));
        fxCanvas.height = Math.max(1, Math.floor(H * dpr));
        fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetNodes = Math.min(82, Math.max(38, Math.floor((W * H) / 21000)));
        nodes.length = 0;
        for (let i = 0; i < targetNodes; i++) {
          nodes.push({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.38,
            r: 1.4 + Math.random() * 2.1,
            hue: i % 3 === 0 ? 'cyan' : i % 3 === 1 ? 'indigo' : 'pink'
          });
        }

        polys.length = 0;
        for (let i = 0; i < 9; i++) polys.push(makePoly(i));
      };

      resizeFx();
      window.addEventListener('resize', resizeFx);
      window.addEventListener('scroll', () => { scrollY = window.scrollY || 0; }, { passive: true });
      window.addEventListener('pointermove', (e) => {
        pointer.tx = e.clientX;
        pointer.ty = e.clientY;
        pointer.active = true;
      }, { passive: true });
      window.addEventListener('pointerleave', () => { pointer.active = false; });
      window.addEventListener('pointerdown', (e) => {
        ripples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.72 });
        if (ripples.length > 5) ripples.shift();
      }, { passive: true });

      const drawPolygon = (x, y, radius, sides, rotation) => {
        fctx.beginPath();
        for (let i = 0; i < sides; i++) {
          const a = rotation + (i * Math.PI * 2) / sides;
          const px = x + Math.cos(a) * radius;
          const py = y + Math.sin(a) * radius;
          if (i === 0) fctx.moveTo(px, py);
          else fctx.lineTo(px, py);
        }
        fctx.closePath();
      };

      const renderFx = () => {
        time += 0.012;
        pointer.x += (pointer.tx - pointer.x) * 0.085;
        pointer.y += (pointer.ty - pointer.y) * 0.085;
        fctx.clearRect(0, 0, W, H);

        const isLight = document.documentElement.getAttribute('data-theme-mode') === 'light';
        const cCyan = isLight ? '8, 145, 178' : '34, 211, 238';
        const cIndigo = isLight ? '11, 114, 133' : '11, 114, 133';
        const cPink = isLight ? '217, 119, 6' : '255, 181, 71';
        const cAmber = isLight ? '217, 119, 6' : '252, 163, 17';

        // Layer 1: Smooth Mouse-Reactive Aurora Spotlight & Flowing Ribbons
        const aura1 = fctx.createRadialGradient(pointer.x, pointer.y, 12, pointer.x, pointer.y, Math.max(W, H) * 0.36);
        aura1.addColorStop(0, `rgba(${cCyan}, ${isLight ? 0.14 : 0.18})`);
        aura1.addColorStop(0.45, `rgba(${cIndigo}, ${isLight ? 0.07 : 0.09})`);
        aura1.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = aura1;
        fctx.fillRect(0, 0, W, H);

        const driftX = W * 0.5 + Math.cos(time * 0.7) * (W * 0.24) - (pointer.x - W * 0.5) * 0.18;
        const driftY = H * 0.45 + Math.sin(time * 0.55) * (H * 0.22) - (pointer.y - H * 0.5) * 0.14;
        const aura2 = fctx.createRadialGradient(driftX, driftY, 10, driftX, driftY, Math.max(W, H) * 0.38);
        aura2.addColorStop(0, `rgba(${cPink}, ${isLight ? 0.1 : 0.13})`);
        aura2.addColorStop(0.55, `rgba(${cIndigo}, ${isLight ? 0.04 : 0.06})`);
        aura2.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = aura2;
        fctx.fillRect(0, 0, W, H);

        // Layer 2: Soft Silk Aurora Wave Lines bending toward pointer
        for (let w = 0; w < 2; w++) {
          fctx.beginPath();
          const baseY = H * (w === 0 ? 0.34 : 0.68) + Math.sin(scrollY * 0.001 + w) * 40;
          for (let x = 0; x <= W; x += 28) {
            const distP = Math.hypot(x - pointer.x, baseY - pointer.y);
            const pull = Math.max(0, 1 - distP / 340) * (pointer.y - baseY) * 0.28;
            const y = baseY + Math.sin(x * 0.0045 + time * (1.2 + w * 0.4) + w * 2) * 34 + pull;
            if (x === 0) fctx.moveTo(x, y);
            else fctx.lineTo(x, y);
          }
          fctx.strokeStyle = `rgba(${w === 0 ? cCyan : cPink}, ${isLight ? 0.14 : 0.16})`;
          fctx.lineWidth = 1.25;
          fctx.stroke();
        }

        // Layer 3: Floating Wireframe Geometric Polygons (depth parallax + cursor tilt)
        polys.forEach((p, idx) => {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.x < -60) p.x = W + 60;
          if (p.x > W + 60) p.x = -60;
          if (p.y < -60) p.y = H + 60;
          if (p.y > H + 60) p.y = -60;

          const px = p.x + (pointer.x - W * 0.5) * 0.03 * p.depth;
          const py = p.y + (pointer.y - H * 0.5) * 0.03 * p.depth;
          const dMouse = Math.hypot(px - pointer.x, py - pointer.y);
          const boost = Math.max(0, 1 - dMouse / 260);
          drawPolygon(px, py, p.r + boost * 10, p.sides, p.rot + boost * 0.45);
          fctx.strokeStyle = `rgba(${idx % 3 === 0 ? cCyan : idx % 3 === 1 ? cIndigo : cAmber}, ${(isLight ? 0.15 : 0.18) + boost * 0.34})`;
          fctx.lineWidth = 1 + boost * 0.8;
          fctx.stroke();
        });

        // Layer 4: Connected Constellation Mesh + Pointer Energy Web
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > W) n.vx *= -1;
          if (n.y < 0 || n.y > H) n.vy *= -1;

          // Gentle magnetic repulsion from cursor
          const dxm = n.x - pointer.x;
          const dym = n.y - pointer.y;
          const dm = Math.hypot(dxm, dym);
          if (pointer.active && dm < 145 && dm > 1) {
            const force = (1 - dm / 145) * 0.9;
            n.x += (dxm / dm) * force;
            n.y += (dym / dm) * force;
          }

          // Connect nearby nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < 130) {
              const alpha = (1 - dist / 130) * (isLight ? 0.16 : 0.22);
              fctx.beginPath();
              fctx.moveTo(n.x, n.y);
              fctx.lineTo(m.x, m.y);
              fctx.strokeStyle = `rgba(${cIndigo}, ${alpha.toFixed(3)})`;
              fctx.lineWidth = 0.85;
              fctx.stroke();
            }
          }

          // Snap luminous link to pointer
          if (pointer.active && dm < 200) {
            const pAlpha = (1 - dm / 200) * (isLight ? 0.32 : 0.48);
            fctx.beginPath();
            fctx.moveTo(n.x, n.y);
            fctx.lineTo(pointer.x, pointer.y);
            fctx.strokeStyle = `rgba(${n.hue === 'pink' ? cPink : cCyan}, ${pAlpha.toFixed(3)})`;
            fctx.lineWidth = 1.1;
            fctx.stroke();
          }

          // Draw node glow dot
          const col = n.hue === 'cyan' ? cCyan : n.hue === 'pink' ? cPink : cIndigo;
          fctx.beginPath();
          fctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          fctx.fillStyle = `rgba(${col}, ${isLight ? 0.48 : 0.68})`;
          fctx.fill();
        }

        // Layer 5: Click Sonar Shockwave Ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 5.2;
          rp.alpha *= 0.94;
          fctx.beginPath();
          fctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          fctx.strokeStyle = `rgba(${cCyan}, ${rp.alpha.toFixed(3)})`;
          fctx.lineWidth = 1.6;
          fctx.stroke();
          if (rp.alpha < 0.03) ripples.splice(i, 1);
        }

        requestAnimationFrame(renderFx);
      };

      requestAnimationFrame(renderFx);
    }

    // 16j. Hero Animated Boy Working on Dual-Monitor PC
    if (document.getElementById('hbBoy')) {
      gsap.to('#hbHandL', { y: -3.2, x: 1.5, duration: 0.14, repeat: -1, yoyo: true, ease: 'power1.inOut' });
      gsap.to('#hbHandR', { y: 2.8, x: -1.5, duration: 0.12, delay: 0.06, repeat: -1, yoyo: true, ease: 'power1.inOut' });
      gsap.to('#hbHead', { y: 2.2, rotation: 1.6, transformOrigin: '190px 156px', duration: 0.95, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('#hbAmbientGlow', { opacity: 0.72, duration: 0.85, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('#hbCursor', { opacity: 0, duration: 0.45, repeat: -1, yoyo: true, ease: 'steps(1)' });
      gsap.to('#hbSteam1', { y: -10, opacity: 0, duration: 1.4, repeat: -1, ease: 'power1.out' });
      gsap.to('#hbSteam2', { y: -12, opacity: 0, duration: 1.6, delay: 0.5, repeat: -1, ease: 'power1.out' });
      gsap.to('#hbBadge1, #hbBadge2, #hbBadge3', {
        y: -7,
        duration: 1.3,
        stagger: { each: 0.28, repeat: -1, yoyo: true },
        ease: 'sine.inOut'
      });
      gsap.fromTo(
        '#hbCodeLines .hb-line',
        { opacity: 0.35, scaleX: 0.72, transformOrigin: 'left center' },
        { opacity: 1, scaleX: 1, duration: 0.75, stagger: { each: 0.12, repeat: -1, yoyo: true }, ease: 'sine.inOut' }
      );
    }

    console.info('[GSAP FX] Active — Fausto-style kinetic motion ready.');
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
})();

