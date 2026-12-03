(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Storage = window.PalaceStorage;
  const COOKIE_KEY = 'palace_cookie_consent_v1';

  /* ========================================================================
     1. Liquid Iridescent Hero Backdrop (Sage Green -> Molten Amber -> Oxblood)
     ======================================================================== */
  const canvas = document.getElementById('iridescent-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let time = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const blobs = [
      { color: 'rgba(160, 224, 171, 0.58)', bx: 0.24, by: 0.34, rx: 0.42, ry: 0.38, sx: 0.35, sy: 0.27, phase: 0.2 },
      { color: 'rgba(255, 172, 46, 0.62)',  bx: 0.54, by: 0.48, rx: 0.44, ry: 0.42, sx: 0.28, sy: 0.33, phase: 1.9 },
      { color: 'rgba(165, 45, 37, 0.72)',   bx: 0.76, by: 0.62, rx: 0.46, ry: 0.44, sx: 0.22, sy: 0.29, phase: 3.4 },
      { color: 'rgba(255, 172, 46, 0.34)',  bx: 0.36, by: 0.72, rx: 0.36, ry: 0.34, sx: 0.31, sy: 0.21, phase: 4.8 },
      { color: 'rgba(160, 224, 171, 0.30)', bx: 0.68, by: 0.24, rx: 0.34, ry: 0.32, sx: 0.25, sy: 0.36, phase: 5.5 }
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      pointer.x += (pointer.tx - pointer.x) * 0.03;
      pointer.y += (pointer.ty - pointer.y) * 0.03;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'screen';
      const baseDim = Math.max(width, height);

      for (const b of blobs) {
        const offsetX = Math.sin(time * b.sx + b.phase) * 0.14 + (pointer.x - 0.5) * 0.12;
        const offsetY = Math.cos(time * b.sy + b.phase) * 0.14 + (pointer.y - 0.5) * 0.12;

        const cx = (b.bx + offsetX) * width;
        const cy = (b.by + offsetY) * height;
        const radius = baseDim * ((b.rx + b.ry) * 0.5);

        const grad = ctx.createRadialGradient(cx, cy, radius * 0.04, cx, cy, radius);
        grad.addColorStop(0, b.color);
        grad.addColorStop(0.55, b.color.replace(/[\d.]+\)$/, '0.24)'));
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (!prefersReducedMotion) {
      window.addEventListener(
        'pointermove',
        (e) => {
          pointer.tx = e.clientX / Math.max(1, window.innerWidth);
          pointer.ty = e.clientY / Math.max(1, window.innerHeight);
        },
        { passive: true }
      );

      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += dt * 0.65;
        drawFrame();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } else {
      drawFrame();
    }
  }

  /* ========================================================================
     2. Editorial Custom Cursor (Desktop fine pointer)
     ======================================================================== */
  const cursorEl = document.getElementById('editorialCursor');
  const cursorLabel = document.getElementById('cursorLabel');
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (cursorEl && hasFinePointer && !prefersReducedMotion) {
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let tx = cx;
    let ty = cy;

    window.addEventListener(
      'pointermove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursorEl.classList.add('is-active');
      },
      { passive: true }
    );

    const updateCursor = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursorEl.style.left = `${cx}px`;
      cursorEl.style.top = `${cy}px`;
      requestAnimationFrame(updateCursor);
    };
    requestAnimationFrame(updateCursor);

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor]');
      if (target) {
        cursorLabel.textContent = target.getAttribute('data-cursor') || '';
        cursorEl.classList.add('is-expanded');
      } else {
        cursorEl.classList.remove('is-expanded');
      }
    });
  }

  /* ========================================================================
     3. Dynamic Header Contrast (Obsidian vs Paper sections)
     ======================================================================== */
  const topNav = document.getElementById('topNav');
  const themedSections = Array.from(document.querySelectorAll('[data-theme]'));

  const updateNavTheme = () => {
    if (!topNav || themedSections.length === 0) return;
    const probeY = 33;
    let activeTheme = 'dark';
    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        activeTheme = sec.getAttribute('data-theme') || 'light';
        break;
      }
    }
    topNav.classList.toggle('is-over-dark', activeTheme === 'dark');
    topNav.classList.toggle('is-over-light', activeTheme === 'light');
    topNav.classList.toggle('is-scrolled', window.scrollY > 40);

    const mobileQuickbook = document.getElementById('mobileQuickbook');
    const cookieEl = document.getElementById('cookieBanner');
    if (mobileQuickbook) {
      const cookieVisible = cookieEl && !cookieEl.classList.contains('is-hidden');
      const pastHero = window.scrollY > window.innerHeight * 0.65;
      mobileQuickbook.classList.toggle('is-visible', pastHero && !cookieVisible);
    }
  };

  window.addEventListener('scroll', updateNavTheme, { passive: true });
  window.addEventListener('resize', updateNavTheme, { passive: true });
  updateNavTheme();

  /* ========================================================================
     4. Mobile Menu Drawer
     ======================================================================== */
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.mobile-drawer__link');
  let currentLang = 'es';

  const setMenuOpen = (open) => {
    if (!mobileToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.textContent = open
      ? currentLang === 'en' ? 'CLOSE' : 'CERRAR'
      : 'MENU';
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setMenuOpen(!isOpen);
    });
  }

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  /* ========================================================================
     5. GSAP + ScrollTrigger Cinematic Choreography
     ======================================================================== */
  let gsapInitialized = false;

  const initGSAPAnimations = () => {
    if (gsapInitialized || prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }
    gsapInitialized = true;
    gsap.registerPlugin(ScrollTrigger);

    // 1) Hero entrance timeline
    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    heroTl
      .from('.hero-line-inner', {
        yPercent: 112,
        opacity: 0,
        duration: 1.35,
        stagger: 0.14
      })
      .from(
        ['.scroll-badge', '.hero__action'],
        {
          y: 22,
          opacity: 0,
          duration: 1.0,
          stagger: 0.12
        },
        '-=0.75'
      );

    // 2) Top progress hairline scrubbed across full page
    const progressBar = document.getElementById('scrollProgress');
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25
        }
      });
    }

    // 3) Hero parallax + 3D Scene scroll sync
    gsap.to('#heroTitleWrap', {
      yPercent: 28,
      scale: 0.94,
      opacity: 0.2,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });

    if (window.Palace3D) {
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          window.Palace3D.setScrollState({ scrollProgress: self.progress });
        }
      });

      const heroState = { val: 1 };
      gsap.to(heroState, {
        val: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: '35% top',
          end: 'bottom top',
          scrub: true,
          onUpdate: () => {
            window.Palace3D.setScrollState({ heroOpacity: heroState.val });
          }
        }
      });

      const servicesState = { val: 0 };
      gsap.to(servicesState, {
        val: 0.85,
        ease: 'none',
        scrollTrigger: {
          trigger: '#servicios',
          start: 'top 80%',
          end: 'top 25%',
          scrub: true,
          onUpdate: () => {
            window.Palace3D.setScrollState({ servicesWeight: servicesState.val });
          }
        }
      });
      gsap.to(servicesState, {
        val: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#servicios',
          start: 'bottom 75%',
          end: 'bottom 20%',
          scrub: true,
          onUpdate: () => {
            window.Palace3D.setScrollState({ servicesWeight: servicesState.val });
          }
        }
      });

      const toolsState = { val: 0 };
      gsap.to(toolsState, {
        val: 0.92,
        ease: 'none',
        scrollTrigger: {
          trigger: '#herramientas',
          start: 'top 80%',
          end: 'top 30%',
          scrub: true,
          onUpdate: () => {
            window.Palace3D.setScrollState({ toolsWeight: toolsState.val });
          }
        }
      });
      gsap.to(toolsState, {
        val: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#herramientas',
          start: 'bottom 55%',
          end: 'bottom 10%',
          scrub: true,
          onUpdate: () => {
            window.Palace3D.setScrollState({ toolsWeight: toolsState.val });
          }
        }
      });
    }

    // 3b) Kinetic Dual Marquee accelerated by Scroll Velocity
    const trackTop = document.getElementById('marqueeTrackTop');
    const trackBottom = document.getElementById('marqueeTrackBottom');
    if (trackTop && trackBottom) {
      const topAnim = gsap.to(trackTop, {
        xPercent: -50,
        repeat: -1,
        duration: 24,
        ease: 'none'
      });
      const bottomAnim = gsap.fromTo(
        trackBottom,
        { xPercent: -50 },
        {
          xPercent: 0,
          repeat: -1,
          duration: 28,
          ease: 'none'
        }
      );

      ScrollTrigger.create({
        onUpdate: (self) => {
          const vel = Math.min(4.5, Math.abs(self.getVelocity()) / 450);
          gsap.to([topAnim, bottomAnim], {
            timeScale: 1 + vel,
            duration: 0.35,
            overwrite: true,
            onComplete: () => {
              gsap.to([topAnim, bottomAnim], { timeScale: 1, duration: 0.9, ease: 'power2.out' });
            }
          });
        }
      });
    }

    // 3c) Subtle scroll-velocity skew on gallery frames & graphite cards
    const skewTargets = gsap.utils.toArray('.editorial-figure, .graphite-card');
    if (skewTargets.length > 0) {
      const skewSetter = gsap.quickTo(skewTargets, 'skewY', { duration: 0.55, ease: 'power3.out' });
      ScrollTrigger.create({
        onUpdate: (self) => {
          const rawSkew = self.getVelocity() / -420;
          const clamped = Math.max(-2.6, Math.min(2.6, rawSkew));
          skewSetter(clamped);
          clearTimeout(window.__palaceSkewTimer);
          window.__palaceSkewTimer = setTimeout(() => skewSetter(0), 90);
        }
      });
    }

    // 3d) Magnetic Ghost Pill buttons on desktop pointer
    if (hasFinePointer) {
      document.querySelectorAll('.magnetic-pill').forEach((btn) => {
        const moveX = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
        const moveY = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });

        btn.addEventListener('pointermove', (e) => {
          const rect = btn.getBoundingClientRect();
          const relX = (e.clientX - rect.left - rect.width / 2) * 0.28;
          const relY = (e.clientY - rect.top - rect.height / 2) * 0.28;
          moveX(relX);
          moveY(relY);
        });
        btn.addEventListener('pointerleave', () => {
          moveX(0);
          moveY(0);
        });
      });
    }

    // 3e) Graphite cards stagger entrance
    gsap.from('.graphite-card', {
      y: 36,
      opacity: 0,
      duration: 1.0,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.craft-cards',
        start: 'top 84%',
        once: true
      }
    });

    // 4) Smooth image expansion + opposing inner image parallax
    gsap.utils.toArray('.parallax-frame').forEach((frame) => {
      const img = frame.querySelector('.parallax-img');

      gsap.fromTo(
        frame,
        {
          clipPath: 'inset(7% 7% 7% 7%)',
          scale: 0.91
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top 92%',
            end: 'center 52%',
            scrub: 1.05
          }
        }
      );

      if (img) {
        gsap.fromTo(
          img,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }

      ScrollTrigger.create({
        trigger: frame,
        start: 'top 62%',
        end: 'bottom 38%',
        onEnter: () => frame.classList.add('is-color-active'),
        onLeave: () => frame.classList.remove('is-color-active'),
        onEnterBack: () => frame.classList.add('is-color-active'),
        onLeaveBack: () => frame.classList.remove('is-color-active')
      });
    });

    // 5) Editorial caption & aside gentle parallax
    gsap.utils.toArray('.parallax-caption, .gsap-parallax-aside').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 24 },
        {
          y: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            end: 'bottom 15%',
            scrub: 0.9
          }
        }
      );
    });

    // 6) Kinetic section headings & fade blocks
    gsap.utils.toArray('.gsap-parallax-text').forEach((heading) => {
      gsap.from(heading, {
        y: 44,
        opacity: 0,
        duration: 1.25,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 86%',
          once: true
        }
      });
    });

    gsap.utils.toArray('.gsap-fade').forEach((block) => {
      gsap.from(block, {
        y: 28,
        opacity: 0,
        duration: 1.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: block,
          start: 'top 88%',
          once: true
        }
      });
    });

    // 7) Animated 4.9 score count-up
    const scoreEl = document.getElementById('reviewsScore');
    if (scoreEl) {
      const targetScore = parseFloat(scoreEl.textContent) || 4.9;
      const counter = { val: 0 };
      ScrollTrigger.create({
        trigger: scoreEl,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          const finalVal = parseFloat(scoreEl.textContent) || targetScore;
          gsap.to(counter, {
            val: finalVal,
            duration: 1.4,
            ease: 'power3.out',
            onUpdate: () => {
              scoreEl.textContent = counter.val.toFixed(1);
            }
          });
        }
      });
    }
  };

  let hasAnimatedServices = false;
  const animateServiceRows = () => {
    if (hasAnimatedServices || prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }
    hasAnimatedServices = true;
    gsap.utils.toArray('.service-row').forEach((row, index) => {
      gsap.from(row, {
        y: 26,
        opacity: 0,
        duration: 0.95,
        delay: index * 0.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true
        }
      });
    });
    ScrollTrigger.refresh();
  };

  /* Interactive 3D Tool Cards (clipper / scissors / razor) */
  const toolCards = document.querySelectorAll('[data-focus-tool]');
  toolCards.forEach((card) => {
    card.addEventListener('click', () => {
      const toolKey = card.getAttribute('data-focus-tool');
      toolCards.forEach((c) => c.classList.toggle('is-active', c === card));
      if (window.Palace3D && toolKey) {
        window.Palace3D.setScrollState({ focusedTool: toolKey, toolsWeight: 0.95 });
      }
    });
  });

  /* ========================================================================
     6. Dynamic Content Rendering (Admin Panel / Supabase / LocalStorage)
     ======================================================================== */
  let activeContent = window.PALACE_CONFIG ? window.PALACE_CONFIG.defaultContent : null;

  const getByPath = (obj, path) => {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  };

  const renderServicesList = (content, lang) => {
    const listEl = document.getElementById('servicesList');
    if (!listEl || !content || !Array.isArray(content.services)) return;

    listEl.innerHTML = '';
    const bookLabel = lang === 'en' ? 'Book' : 'Reservar';
    const waNumber = content.business.whatsappNumber;
    const shopName = content.business.name;

    content.services.forEach((svc, idx) => {
      const li = document.createElement('li');
      li.className = 'service-row';

      const info = document.createElement('div');
      info.className = 'service-row__info';

      const num = document.createElement('span');
      num.className = 'service-row__num';
      num.textContent = String(idx + 1).padStart(2, '0');

      const textWrap = document.createElement('div');
      const title = document.createElement('h3');
      title.className = 'service-row__title';
      title.textContent = svc.title;

      const desc = document.createElement('p');
      desc.className = 'service-row__desc';
      desc.textContent = svc.description;

      textWrap.append(title, desc);
      info.append(num, textWrap);

      const action = document.createElement('div');
      action.className = 'service-row__action';

      const note = document.createElement('span');
      note.className = 'service-row__note';
      note.textContent = svc.price || (lang === 'en' ? 'Check rate' : 'Consultar tarifa');

      const cta = document.createElement('a');
      cta.className = 'ghost-pill ghost-pill--dark';
      cta.target = '_blank';
      cta.rel = 'noopener noreferrer';
      cta.setAttribute('data-cursor', 'WHATSAPP');
      cta.textContent = bookLabel;
      const msg =
        lang === 'en'
          ? `Hi ${shopName}, I'd like to book: ${svc.title}.`
          : `Hola ${shopName}, quiero agendar: ${svc.title}.`;
      cta.href = Storage ? Storage.buildWhatsAppUrl(waNumber, msg) : '#';

      action.append(note, cta);
      li.append(info, action);
      listEl.appendChild(li);
    });

    animateServiceRows();
  };

  const applyDynamicContent = (content) => {
    if (!content) return;
    activeContent = content;

    if (currentLang === 'es') {
      document.querySelectorAll('[data-bind]').forEach((el) => {
        const value = getByPath(content, el.getAttribute('data-bind'));
        if (value !== undefined && value !== '') {
          el.textContent = value;
        }
      });
    }

    const biz = content.business;
    if (Storage && biz) {
      document.querySelectorAll('[data-wa-link]').forEach((el) => {
        const kind = el.getAttribute('data-wa-link');
        if (kind === 'availability') {
          el.href = Storage.buildWhatsAppUrl(
            biz.whatsappNumber,
            currentLang === 'en'
              ? `Hi ${biz.name}, do you have availability today?`
              : `Hola ${biz.name}, ¿tienen disponibilidad hoy?`
          );
        } else if (kind === 'plain') {
          el.href = `https://wa.me/${String(biz.whatsappNumber || '').replace(/\D/g, '')}`;
        } else {
          el.href = Storage.buildWhatsAppUrl(
            biz.whatsappNumber,
            currentLang === 'en'
              ? `Hi ${biz.name}, I'd like to book an appointment.`
              : `Hola ${biz.name}, quisiera agendar un turno.`
          );
        }
      });

      document.querySelectorAll('[data-bind-wa-label]').forEach((el) => {
        el.textContent = `WhatsApp ${biz.phoneDisplay}`;
      });

      document.querySelectorAll('[data-bind-phone]').forEach((el) => {
        el.textContent = biz.phoneDisplay;
        el.href = `tel:${String(biz.phoneDisplay || '').replace(/\s+/g, '')}`;
      });

      document.querySelectorAll('[data-bind-ig]').forEach((el) => {
        el.href = biz.instagramUrl;
        const mode = el.getAttribute('data-bind-ig');
        el.textContent = mode === 'footer' ? `Instagram ${biz.instagramHandle}` : biz.instagramHandle;
      });

      document.querySelectorAll('[data-bind-map]').forEach((el) => {
        el.href = biz.mapUrl;
      });
    }

    renderServicesList(content, currentLang);
  };

  /* ========================================================================
     7. Cookie Banner & Legal Modal (Términos, Privacidad, Cookies)
     ======================================================================== */
  const cookieBanner = document.getElementById('cookieBanner');
  const cookieAcceptBtn = document.getElementById('cookieAcceptBtn');
  const cookieRejectBtn = document.getElementById('cookieRejectBtn');
  const reopenCookiesBtn = document.getElementById('reopenCookiesBtn');

  const hideCookieBanner = (choice) => {
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify({ choice, date: new Date().toISOString() }));
    } catch {
      // Ignore storage error
    }
    if (cookieBanner) {
      cookieBanner.classList.add('is-hidden');
    }
    updateNavTheme();
  };

  const checkCookieBanner = () => {
    if (!cookieBanner) return;
    let saved = null;
    try {
      saved = localStorage.getItem(COOKIE_KEY);
    } catch {
      saved = null;
    }
    if (!saved) {
      cookieBanner.classList.remove('is-hidden');
    }
  };

  if (cookieAcceptBtn) cookieAcceptBtn.addEventListener('click', () => hideCookieBanner('accepted'));
  if (cookieRejectBtn) cookieRejectBtn.addEventListener('click', () => hideCookieBanner('essential_only'));
  if (reopenCookiesBtn) {
    reopenCookiesBtn.addEventListener('click', () => {
      if (cookieBanner) cookieBanner.classList.remove('is-hidden');
    });
  }

  const legalDocs = {
    es: {
      terms: {
        title: 'Términos y Condiciones',
        html: `
          <p>Bienvenido al sitio web oficial de <strong>The Palace Barber Shop</strong>, ubicado en Cl. 52 #12-50, Villa Colombia, Comuna 8, Cali, Valle del Cauca, Colombia.</p>
          <h3>1. Reservas y turnos</h3>
          <p>Las solicitudes de cita enviadas mediante los enlaces de WhatsApp (+57 301 7419663) están sujetas a la disponibilidad real de nuestros barberos en el momento de la confirmación. El horario regular de apertura es desde las 9:30 a. m.</p>
          <h3>2. Puntualidad y cancelaciones</h3>
          <p>Te recomendamos llegar al menos 5 minutos antes de tu turno confirmado. Si no puedes asistir, por favor avísanos por WhatsApp con anticipación para liberar el espacio a otro cliente.</p>
          <h3>3. Tarifas y medios de pago</h3>
          <p>Los valores de corte, barba y combos pueden variar según la complejidad del servicio o promociones vigentes. El pago se realiza directamente en el local una vez finalizado o acordado el servicio.</p>
          <h3>4. Propiedad intelectual</h3>
          <p>Las fotografías, textos, marca gráfica y código de este sitio pertenecen a The Palace Barber Shop o cuentan con autorización de uso. Queda prohibida su reproducción comercial sin autorización previa.</p>
        `
      },
      privacy: {
        title: 'Política de Privacidad',
        html: `
          <p>En cumplimiento de la <strong>Ley 1581 de 2012</strong> (Régimen General de Protección de Datos Personales en Colombia), <strong>The Palace Barber Shop</strong> informa cómo tratamos tu información:</p>
          <h3>1. Datos que recopilamos</h3>
          <p>Este sitio web informativo no solicita formularios de registro ni almacena datos bancarios. Al hacer clic en los enlaces hacia WhatsApp o Instagram, la comunicación ocurre directamente a través de dichas plataformas y solo usamos tu nombre y número para coordinar tu cita.</p>
          <h3>2. Finalidad del tratamiento</h3>
          <p>Tus datos de contacto se utilizan exclusivamente para responder consultas, confirmar turnos y prestarte el servicio de barbería solicitado. No vendemos, alquilamos ni cedemos bases de datos a terceros.</p>
          <h3>3. Derechos del titular (Habeas Data)</h3>
          <p>En cualquier momento puedes solicitar conocer, actualizar o eliminar tu información de contacto escribiéndonos directamente al WhatsApp +57 301 7419663 o visitándonos en Cl. 52 #12-50, Cali.</p>
        `
      },
      cookies: {
        title: 'Política de Cookies',
        html: `
          <p>Este sitio web busca ofrecer una experiencia rápida y limpia sin rastreadores publicitarios invasivos.</p>
          <h3>1. ¿Qué tecnologías locales utilizamos?</h3>
          <p>Utilizamos almacenamiento local del navegador (<code>localStorage</code>) exclusivamente para recordar tu preferencia en el aviso de cookies y, si se habilita la edición local en el panel, conservar las vistas previas de configuración.</p>
          <h3>2. Cookies de terceros</h3>
          <p>Las tipografías se cargan desde Google Fonts y los enlaces externos te dirigen a WhatsApp, Instagram o mapas bajo sus propias políticas de privacidad y cookies.</p>
          <h3>3. Cómo gestionar tus preferencias</h3>
          <p>Puedes aceptar, limitar a almacenamiento esencial o reabrir tus preferencias en cualquier momento desde el enlace “Preferencias de cookies” en el pie de página.</p>
        `
      }
    },
    en: {
      terms: {
        title: 'Terms & Conditions',
        html: `
          <p>Welcome to the official website of <strong>The Palace Barber Shop</strong>, located at Cl. 52 #12-50, Villa Colombia, Comuna 8, Cali, Valle del Cauca, Colombia.</p>
          <h3>1. Appointments & Scheduling</h3>
          <p>Appointment requests sent via our WhatsApp links (+57 301 7419663) are subject to real-time barber availability upon confirmation. Regular opening hours start at 9:30 a. m.</p>
          <h3>2. Punctuality & Cancellations</h3>
          <p>Please arrive 5 minutes ahead of your confirmed slot. If you cannot attend, message us on WhatsApp in advance so we can reopen the chair.</p>
          <h3>3. Pricing & Payment</h3>
          <p>Rates for haircuts, beard sculpting, and combos are confirmed directly via WhatsApp or in-shop and are paid on site.</p>
        `
      },
      privacy: {
        title: 'Privacy Policy',
        html: `
          <p>In accordance with Colombian Law 1581 of 2012, <strong>The Palace Barber Shop</strong> respects your personal data.</p>
          <h3>1. Information Handling</h3>
          <p>This website does not collect payment details or run registration forms. When you message us on WhatsApp, your contact details are used solely to coordinate your appointment and are never sold or shared with third parties.</p>
          <h3>2. Your Rights</h3>
          <p>You may request removal or updates to your contact details at any time by messaging +57 301 7419663.</p>
        `
      },
      cookies: {
        title: 'Cookie Policy',
        html: `
          <p>We keep tracking to a strict minimum without intrusive advertising cookies.</p>
          <h3>1. Local Storage</h3>
          <p>We use browser <code>localStorage</code> solely to remember your cookie banner choice and essential site preferences.</p>
          <h3>2. Managing Preferences</h3>
          <p>You can reopen your cookie choice anytime using “Cookie preferences” in the footer.</p>
        `
      }
    }
  };

  const legalModal = document.getElementById('legalModal');
  const legalModalBackdrop = document.getElementById('legalModalBackdrop');
  const legalCloseBtn = document.getElementById('legalCloseBtn');
  const legalModalTitle = document.getElementById('legalModalTitle');
  const legalModalBody = document.getElementById('legalModalBody');
  const legalTabs = document.querySelectorAll('[data-legal-tab]');
  let activeLegalTab = 'terms';

  const renderLegalTab = (tabKey) => {
    activeLegalTab = tabKey;
    const doc = (legalDocs[currentLang] || legalDocs.es)[tabKey];
    if (!doc) return;
    legalModalTitle.textContent = doc.title;
    legalModalBody.innerHTML = doc.html;
    legalTabs.forEach((t) => {
      t.classList.toggle('is-active', t.getAttribute('data-legal-tab') === tabKey);
    });
  };

  const openLegalModal = (tabKey = 'terms') => {
    if (!legalModal) return;
    renderLegalTab(tabKey);
    legalModal.classList.add('is-open');
    legalModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLegalModal = () => {
    if (!legalModal) return;
    legalModal.classList.remove('is-open');
    legalModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-legal]');
    if (trigger) {
      openLegalModal(trigger.getAttribute('data-open-legal'));
    }
  });

  legalTabs.forEach((tab) => {
    tab.addEventListener('click', () => renderLegalTab(tab.getAttribute('data-legal-tab')));
  });

  if (legalCloseBtn) legalCloseBtn.addEventListener('click', closeLegalModal);
  if (legalModalBackdrop) legalModalBackdrop.addEventListener('click', closeLegalModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && legalModal && legalModal.classList.contains('is-open')) {
      closeLegalModal();
    }
  });

  /* ========================================================================
     8. Bilingual Switcher (ES / EN)
     ======================================================================== */
  const translations = {
    es: {
      'nav.space': 'ESPACIO',
      'nav.craft': 'OFICIO',
      'nav.services': 'SERVICIOS',
      'nav.reviews': 'RESEÑAS',
      'nav.contact': 'UBICACIÓN',
      'hero.cta': 'Agendar cita',
      'manifesto.eyebrow': 'CALI, COLOMBIA · DESDE LAS 9:30 A. M.',
      'manifesto.headline':
        'Precisión en cada trazo. Un espacio en Villa Colombia donde el corte clásico y el fade moderno conviven sin prisa.',
      'manifesto.body':
        'En la Calle 52 #12-50 trabajamos el detalle a navaja y máquina con atención directa, ambiente tranquilo y la confianza de más de cien clientes en Cali.',
      'manifesto.cta': 'Ver servicios',
      'gallery.item1.tag': '01 · EL SALÓN',
      'gallery.item1.title': 'Estaciones amplias, iluminación de estudio y sillones clásicos en Villa Colombia',
      'gallery.item2.tag': '02 · LA FACHADA',
      'gallery.item2.title': 'Calle 52 #12-50, Comuna 8 — puerta abierta al barrio',
      'gallery.aside.title': 'Técnica limpia, trato cercano.',
      'gallery.aside.body':
        'Cada silla está pensada para que entres sin afán. Degradados pulidos, perfilado de barba con navaja y productos profesionales para mantener el estilo todo el día.',
      'gallery.item3.tag': '03 · HERRAMIENTAS',
      'gallery.item3.title': 'Acabado profesional en cada sesión',
      'tools.eyebrow': 'INTERACTIVO 3D · TOCA PARA EXPLORAR',
      'tools.title': 'Arsenal de precisión',
      'tools.subtitle':
        'Selecciona una herramienta para enfocar su modelo 3D en movimiento y conocer cómo trabajamos cada detalle.',
      'tools.t1.title': 'Máquina de precisión',
      'tools.t1.desc': 'Cuchilla graduable y motor constante para degradados limpios sin líneas marcadas.',
      'tools.t2.title': 'Tijeras de barbero',
      'tools.t2.desc': 'Corte a pulso en zona superior para respetar la forma natural y el peinado del cabello.',
      'tools.t3.title': 'Navaja clásica',
      'tools.t3.desc': 'Perfilado milimétrico en patillas, frente y barba con acabado suave en la piel.',
      'services.title': 'Servicios<br />de la casa',
      'services.subtitle':
        'Selecciona el servicio que buscas para consultar disponibilidad y tarifa directamente por WhatsApp.',
      'reviews.eyebrow': 'REPUTACIÓN EN GOOGLE MAPS',
      'reviews.count': 'Basado en 126 opiniones verificadas en Cali',
      'reviews.quote': '“Excelente atención, puntualidad y cortes limpios que hacen volver.”',
      'reviews.sub':
        'Mira nuestros últimos cortes en Instagram o agenda tu turno directo por WhatsApp para evitar esperas en horas pico.',
      'location.eyebrow': 'VISÍTANOS EN CALI',
      'location.title': 'Calle 52 #12-50<br />Villa Colombia',
      'location.desc':
        'A pocos pasos del Parque Villacolombia, en la Comuna 8. Escríbenos antes de pasar para confirmar turno disponible.',
      'location.whatsappCta': 'Escribir por WhatsApp',
      'location.mapLink': 'Abrir mapa e indicaciones →',
      'location.hoursLabel': 'HORARIO',
      'location.hoursValue': 'Abre desde las 9:30 a. m.',
      'location.hoursNote': 'Confirmar disponibilidad nocturna por WhatsApp',
      'location.phoneLabel': 'TELÉFONO / WHATSAPP',
      'location.zoneLabel': 'REFERENCIA',
      'map.satellite': 'Satélite',
      'map.streets': 'Calles',
      'map.dark': 'Oscuro',
      'map.recenter': 'Centrar pin',
      'footer.contactTitle': 'Contacto',
      'footer.hours': 'Apertura 9:30 a. m.',
      'footer.legalTitle': 'Legal y sitio',
      'footer.terms': 'Términos y condiciones',
      'footer.privacy': 'Política de privacidad',
      'footer.cookies': 'Política de cookies',
      'footer.legal': '© 2026 The Palace Barber Shop — Cali, Colombia.',
      'footer.admin': 'Panel del propietario',
      'footer.cookiePrefs': 'Preferencias de cookies',
      'cookies.bannerText':
        'Utilizamos cookies técnicas y almacenamiento local para recordar tu idioma y ofrecerte una experiencia fluida. Consulta nuestros <button type="button" class="cookie-banner__inline-link" data-open-legal="cookies">términos y cookies</button>.',
      'cookies.reject': 'Solo esenciales',
      'cookies.accept': 'Aceptar',
      'legal.close': 'Cerrar'
    },
    en: {
      'nav.space': 'SPACE',
      'nav.craft': 'CRAFT',
      'nav.services': 'SERVICES',
      'nav.reviews': 'REVIEWS',
      'nav.contact': 'LOCATION',
      'hero.cta': 'Book appointment',
      'manifesto.eyebrow': 'CALI, COLOMBIA · OPEN FROM 9:30 A. M.',
      'manifesto.headline':
        'Precision in every line. A barbershop in Villa Colombia where classic cuts and modern fades meet without rush.',
      'manifesto.body':
        'On Calle 52 #12-50 we work every detail with razor and clippers, direct personal care, and the trust of over a hundred local clients in Cali.',
      'manifesto.cta': 'View services',
      'gallery.item1.tag': '01 · THE SHOP',
      'gallery.item1.title': 'Spacious stations, studio lighting and classic chairs in Villa Colombia',
      'gallery.item2.tag': '02 · STOREFRONT',
      'gallery.item2.title': 'Calle 52 #12-50, Comuna 8 — neighborhood landmark',
      'gallery.aside.title': 'Clean technique, personal care.',
      'gallery.aside.body':
        'Every chair is set up for an unhurried session. Sharp fades, straight-razor beard shaping, and professional styling products built to last all day.',
      'gallery.item3.tag': '03 · TOOLS',
      'gallery.item3.title': 'Professional finish on every visit',
      'tools.eyebrow': 'INTERACTIVE 3D · TAP TO EXPLORE',
      'tools.title': 'Precision arsenal',
      'tools.subtitle':
        'Select a tool below to bring its animated 3D model into focus and see how every detail is crafted.',
      'tools.t1.title': 'Precision clipper',
      'tools.t1.desc': 'Adjustable taper lever and steady motor for seamless fades without harsh lines.',
      'tools.t2.title': 'Barber shears',
      'tools.t2.desc': 'Freehand scissor work on top to honor natural hair growth and flow.',
      'tools.t3.title': 'Straight razor',
      'tools.t3.desc': 'Millimeter-sharp lining around temples, hairline, and beard with smooth skin care.',
      'services.title': 'House<br />services',
      'services.subtitle':
        'Choose a service below to check open slots and pricing directly on WhatsApp.',
      'reviews.eyebrow': 'GOOGLE MAPS RATING',
      'reviews.count': 'Based on 126 verified reviews in Cali',
      'reviews.quote': '“Great service, punctuality and sharp cuts that keep you coming back.”',
      'reviews.sub':
        'See our latest cuts on Instagram or message us directly on WhatsApp to save your chair during peak hours.',
      'location.eyebrow': 'VISIT US IN CALI',
      'location.title': 'Calle 52 #12-50<br />Villa Colombia',
      'location.desc':
        'Steps away from Parque Villacolombia in Comuna 8. Send a quick message before stopping by to confirm availability.',
      'location.whatsappCta': 'Message on WhatsApp',
      'location.mapLink': 'Open map &amp; directions →',
      'location.hoursLabel': 'HOURS',
      'location.hoursValue': 'Opens at 9:30 a. m.',
      'location.hoursNote': 'Confirm evening availability via WhatsApp',
      'location.phoneLabel': 'PHONE / WHATSAPP',
      'location.zoneLabel': 'LANDMARK',
      'map.satellite': 'Satellite',
      'map.streets': 'Streets',
      'map.dark': 'Dark',
      'map.recenter': 'Recenter pin',
      'footer.contactTitle': 'Contact',
      'footer.hours': 'Opens 9:30 a. m.',
      'footer.legalTitle': 'Legal & site',
      'footer.terms': 'Terms & conditions',
      'footer.privacy': 'Privacy policy',
      'footer.cookies': 'Cookie policy',
      'footer.legal': '© 2026 The Palace Barber Shop — Cali, Colombia.',
      'footer.admin': 'Owner panel',
      'footer.cookiePrefs': 'Cookie preferences',
      'cookies.bannerText':
        'We use essential technical cookies and local storage to remember your language and keep the experience smooth. Read our <button type="button" class="cookie-banner__inline-link" data-open-legal="cookies">terms &amp; cookies</button>.',
      'cookies.reject': 'Essential only',
      'cookies.accept': 'Accept',
      'legal.close': 'Close'
    }
  };

  const localeBtns = document.querySelectorAll('.locale-btn');

  const applyLanguage = (lang) => {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = translations[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });
    localeBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === lang);
    });
    if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      mobileToggle.textContent = lang === 'en' ? 'CLOSE' : 'CERRAR';
    }
    if (legalModal && legalModal.classList.contains('is-open')) {
      renderLegalTab(activeLegalTab);
    }
    if (activeContent) {
      applyDynamicContent(activeContent);
    }
  };

  localeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      if (lang && lang !== currentLang) {
        applyLanguage(lang);
      }
    });
  });

  /* ========================================================================
     9. Dynamic Interactive Map (Satellite + Streets + Dark Editorial)
     ======================================================================== */
  let mapInstance = null;
  let mapMarker = null;

  const updateMapPopup = (content) => {
    if (!mapMarker) return;
    const biz = (content && content.business) || {};
    const lat = Number(biz.lat) || 3.447786;
    const lng = Number(biz.lng) || -76.499222;
    const shopName = biz.name || 'The Palace Barber Shop';
    const shopAddress = biz.address || 'Cl. 52 #12-50, Villa Colombia';
    const mapsLink = biz.mapUrl || `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    const popupContent = document.createElement('div');
    const titleEl = document.createElement('p');
    titleEl.className = 'map-popup__title';
    titleEl.textContent = shopName;
    const addrEl = document.createElement('p');
    addrEl.className = 'map-popup__addr';
    addrEl.textContent = shopAddress;
    const linkEl = document.createElement('a');
    linkEl.className = 'map-popup__link';
    linkEl.href = mapsLink;
    linkEl.target = '_blank';
    linkEl.rel = 'noopener noreferrer';
    linkEl.textContent = currentLang === 'en' ? 'Get directions →' : 'Cómo llegar →';
    popupContent.append(titleEl, addrEl, linkEl);

    mapMarker.bindPopup(popupContent);
  };

  const initInteractiveMap = (content) => {
    const mapContainer = document.getElementById('palaceMap');
    if (!mapContainer || typeof L === 'undefined') return;
    if (mapInstance) {
      updateMapPopup(content);
      return;
    }

    const biz = (content && content.business) || {};
    const lat = Number(biz.lat) || 3.447786;
    const lng = Number(biz.lng) || -76.499222;

    mapInstance = L.map(mapContainer, {
      center: [lat, lng],
      zoom: 17,
      scrollWheelZoom: false
    });

    // Enable wheel zoom only after user clicks the map, preventing scroll traps
    mapInstance.on('click', () => mapInstance.scrollWheelZoom.enable());
    mapContainer.addEventListener('mouseleave', () => mapInstance.scrollWheelZoom.disable());

    const layers = {
      satellite: L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19,
          attribution: '&copy; Esri'
        }),
        L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19
        })
      ]),
      streets: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }),
      dark: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      })
    };

    let activeLayer = layers.satellite;
    activeLayer.addTo(mapInstance);

    const pulseIcon = L.divIcon({
      className: 'palace-pin-wrapper',
      html: '<div class="palace-pin"><span class="palace-pin__pulse"></span><span class="palace-pin__dot"></span></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14]
    });

    mapMarker = L.marker([lat, lng], { icon: pulseIcon }).addTo(mapInstance);
    updateMapPopup(content);
    mapMarker.openPopup();

    const modeButtons = document.querySelectorAll('[data-map-layer]');
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-map-layer');
        if (!layers[key] || layers[key] === activeLayer) return;
        mapInstance.removeLayer(activeLayer);
        activeLayer = layers[key];
        activeLayer.addTo(mapInstance);
        modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    const recenterBtn = document.getElementById('mapRecenterBtn');
    if (recenterBtn) {
      recenterBtn.addEventListener('click', () => {
        mapInstance.flyTo([lat, lng], 17, { duration: 1.1 });
        if (mapMarker) mapMarker.openPopup();
      });
    }
  };

  /* Boot */
  checkCookieBanner();
  initGSAPAnimations();
  initInteractiveMap(activeContent);

  if (Storage) {
    Storage.loadSiteContent().then((content) => {
      applyDynamicContent(content);
      initInteractiveMap(content);
    });
  }
})();
