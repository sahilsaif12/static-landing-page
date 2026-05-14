/**
 * Meera Industries – script.js
 * Features:
 *   1. Promo bar dismiss
 *   2. Sticky header (show on scroll-down past hero, hide on scroll-up)
 *   3. Mobile nav toggle
 *   4. Image carousel with arrow / thumbnail navigation
 *   5. Zoom-preview on hover (tracks cursor position)
 *   6. Product catalogue filter
 *   7. Contact form validation
 */

(function () {
  'use strict';

  /* ============================================================
     1. PROMO BAR
     ============================================================ */
  const promoBar     = document.getElementById('promoBar');
  const promoCloses  = document.querySelectorAll('.promo-close');

  promoCloses.forEach(btn => {
    btn.addEventListener('click', () => {
      promoBar.classList.add('hidden');
      document.documentElement.style.setProperty('--promo-height', '0px');
      /* Immediately show the sticky header and lock it visible permanently */
      promoDismissed = true;
      const header = document.getElementById('stickyHeader');
      if (header) header.classList.add('visible');
    });
  });


  /* ============================================================
     2. STICKY HEADER – show when scrolled past hero first fold,
        hide when scrolling back up toward the top.
     ============================================================ */
  const stickyHeader = document.getElementById('stickyHeader');
  const heroSection  = document.getElementById('hero');

  let lastScrollY    = window.scrollY;
  let heroBottom     = 0;
  let ticking        = false;
  let promoDismissed = false;

  function getHeroBottom() {
    heroBottom = heroSection ? heroSection.offsetTop + heroSection.offsetHeight * 0.65 : 400;
  }
  getHeroBottom();
  window.addEventListener('resize', getHeroBottom, { passive: true });

  function onScroll() {
    const currentY = window.scrollY;

    /* Once promo bar is dismissed, header is always visible regardless of scroll */
    if (promoDismissed) {
      stickyHeader.classList.add('visible');
    } else if (currentY > heroBottom) {
      stickyHeader.classList.add('visible');
    } else {
      stickyHeader.classList.remove('visible');
    }

    lastScrollY = currentY <= 0 ? 0 : currentY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });


  /* ============================================================
     3. MOBILE NAV
     ============================================================ */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  function toggleMobileNav(open) {
    hamburger.classList.toggle('open', open);
    mobileNav.classList.toggle('open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('open');
    toggleMobileNav(!isOpen);
  });

  /* Close nav when a link is tapped */
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => toggleMobileNav(false));
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
      toggleMobileNav(false);
      hamburger.focus();
    }
  });


  /* ============================================================
     4. IMAGE CAROUSEL
     ============================================================ */
  const carousel    = document.getElementById('heroCarousel');
  const track       = document.getElementById('carouselTrack');
  const slides      = Array.from(track ? track.querySelectorAll('.carousel__slide') : []);
  const thumbs      = Array.from(carousel ? carousel.querySelectorAll('.carousel__thumb') : []);
  const prevBtn     = document.getElementById('carouselPrev');
  const nextBtn     = document.getElementById('carouselNext');

  let currentSlide  = 0;
  let autoPlayTimer = null;
  const AUTOPLAY_MS = 4500;

  if (slides.length === 0) return; /* Guard: carousel not present */

  function goToSlide(index, userInitiated) {
    /* Wrap around */
    currentSlide = ((index % slides.length) + slides.length) % slides.length;

    /* Slide the track */
    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    /* Update thumbnail active state */
    thumbs.forEach((t, i) => {
      const isActive = i === currentSlide;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });

    /* Pause & restart autoplay on user interaction */
    if (userInitiated) {
      clearAutoPlay();
      startAutoPlay();
    }
  }

  /* Arrows */
  prevBtn && prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1, true));
  nextBtn && nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1, true));

  /* Thumbnails */
  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => goToSlide(i, true));
  });

  /* Keyboard navigation when carousel is focused */
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goToSlide(currentSlide - 1, true); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goToSlide(currentSlide + 1, true); }
  });

  /* Swipe / touch support */
  let touchStartX = 0;
  let touchEndX   = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    const delta = touchStartX - touchEndX;
    if (Math.abs(delta) > 40) {
      goToSlide(delta > 0 ? currentSlide + 1 : currentSlide - 1, true);
    }
  }, { passive: true });

  /* Auto-play */
  function startAutoPlay() {
    autoPlayTimer = setInterval(() => goToSlide(currentSlide + 1, false), AUTOPLAY_MS);
  }

  function clearAutoPlay() {
    clearInterval(autoPlayTimer);
  }

  /* Pause when user hovers over the carousel */
  carousel.addEventListener('mouseenter', clearAutoPlay);
  carousel.addEventListener('mouseleave', startAutoPlay);

  /* Pause when tab is hidden */
  document.addEventListener('visibilitychange', () => {
    document.hidden ? clearAutoPlay() : startAutoPlay();
  });

  startAutoPlay();


  /* ============================================================
     5. ZOOM PREVIEW – follows cursor within each slide image
     ============================================================ */
  slides.forEach(slide => {
    const imgWrap     = slide.querySelector('.carousel__img-wrap');
    const zoomPreview = slide.querySelector('.zoom-preview');
    const zoomImg     = zoomPreview ? zoomPreview.querySelector('img') : null;

    if (!imgWrap || !zoomPreview || !zoomImg) return;

    imgWrap.addEventListener('mousemove', e => {
      const rect   = imgWrap.getBoundingClientRect();
      const xPct   = ((e.clientX - rect.left) / rect.width)  * 100;
      const yPct   = ((e.clientY - rect.top)  / rect.height) * 100;

      /* Move the zoom window toward the cursor but keep it inside the container */
      const previewW = 140;
      const previewH = 140;
      const margin   = 16;

      let left = e.clientX - rect.left + 20;
      let top  = e.clientY - rect.top  - previewH / 2;

      /* Clamp so preview stays within the stage */
      left = Math.min(Math.max(left, margin), rect.width  - previewW - margin);
      top  = Math.min(Math.max(top,  margin), rect.height - previewH - margin);

      zoomPreview.style.left   = left  + 'px';
      zoomPreview.style.top    = top   + 'px';
      zoomPreview.style.bottom = 'auto';
      zoomPreview.style.right  = 'auto';

      /* The zoomed image origin tracks the cursor */
      zoomImg.style.transformOrigin = xPct + '% ' + yPct + '%';
    });

    imgWrap.addEventListener('mouseleave', () => {
      /* Reset position for next hover */
      zoomPreview.style.left  = 'auto';
      zoomPreview.style.top   = 'auto';
      zoomPreview.style.right  = '16px';
      zoomPreview.style.bottom = '16px';
      zoomImg.style.transformOrigin = '50% 50%';
    });
  });


  /* ============================================================
     6. PRODUCT CATALOGUE FILTER
     ============================================================ */
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const countEl     = document.querySelector('.catalogue-count');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      /* Toggle active button */
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      /* Show/hide cards */
      let visible = 0;
      productCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
        if (match) visible++;
      });

      /* Update count text */
      if (countEl) {
        countEl.textContent = `Showing 1 to ${visible} of 25 results`;
      }
    });
  });


  /* ============================================================
     7. CONTACT FORM – basic client-side validation
     ============================================================ */
  const contactForm = document.querySelector('.contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      let valid = true;

      /* Clear previous errors */
      contactForm.querySelectorAll('.form-error').forEach(el => el.remove());
      contactForm.querySelectorAll('input').forEach(el => el.style.borderColor = '');

      const required = contactForm.querySelectorAll('input[required]');
      required.forEach(input => {
        if (!input.value.trim()) {
          markError(input, 'This field is required');
          valid = false;
        } else if (input.type === 'email' && !isValidEmail(input.value)) {
          markError(input, 'Please enter a valid email address');
          valid = false;
        }
      });

      if (valid) {
        /* Replace form with success message */
        contactForm.innerHTML = `
          <div class="form-success" role="alert">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" style="margin:0 auto 16px">
              <circle cx="12" cy="12" r="10" stroke="#2b3990" stroke-width="2"/>
              <polyline points="9 12 11 14 15 10" stroke="#2b3990" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <p style="font-family:var(--font-display);font-size:18px;font-weight:600;color:var(--clr-text);margin-bottom:8px">
              Request submitted!
            </p>
            <p style="font-size:14px;color:var(--clr-text-muted)">
              Our team will get back to you within 1 business day.
            </p>
          </div>`;
      }
    });
  }

  function markError(input, message) {
    input.style.borderColor = 'var(--clr-danger)';
    const err = document.createElement('span');
    err.className = 'form-error';
    err.style.cssText = 'font-size:12px;color:var(--clr-danger);margin-top:4px';
    err.textContent = message;
    input.parentNode.appendChild(err);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }


  /* ============================================================
     8. VERSATILE APPLICATIONS – continuous auto-scroll carousel
     ============================================================ */
  const appsCarousel = document.getElementById('appsCarousel');
  const appsTrack    = document.getElementById('appsTrack');
  const appsPrevBtn  = document.getElementById('appsPrev');
  const appsNextBtn  = document.getElementById('appsNext');

  if (appsTrack) {
    const CARD_W        = 280 + 16; /* card width + gap */
    const SPEED         = 0.6;      /* px per frame – slow drift */
    let   appsPos       = 0;
    let   appsPaused    = false;
    let   isTransitioning = false;
    let   dragStart     = null;
    let   dragOrigin    = 0;

    /* Wait for layout so scrollWidth is accurate */
    let halfLen = 0;
    function calcHalfLen() {
      halfLen = appsTrack.scrollWidth / 2;
    }
    calcHalfLen();
    window.addEventListener('resize', calcHalfLen, { passive: true });

    /* Apply transform without animation (auto-scroll & invisible resets) */
    function rawMove(pos) {
      appsTrack.style.transition = 'none';
      appsTrack.style.transform  = `translateX(-${pos}px)`;
    }

    /* Apply transform with smooth CSS transition (arrow clicks) */
    function smoothMove(pos) {
      isTransitioning = true;
      appsPaused      = true;
      appsTrack.style.transition = 'transform 0.55s cubic-bezier(0.4,0,0.2,1)';
      appsTrack.style.transform  = `translateX(-${pos}px)`;
    }

    /* After a smooth move ends, silently snap back into the first clone-set if needed */
    appsTrack.addEventListener('transitionend', () => {
      isTransitioning = false;
      appsPaused      = false;
      if (appsPos >= halfLen) {
        appsPos -= halfLen;
        rawMove(appsPos);
      } else if (appsPos < 0) {
        appsPos += halfLen;
        rawMove(appsPos);
      }
    });

    /* RAF auto-scroll loop */
    function appsScroll() {
      if (!appsPaused && !isTransitioning) {
        appsPos += SPEED;
        if (appsPos >= halfLen) appsPos -= halfLen;
        rawMove(appsPos);
      }
      requestAnimationFrame(appsScroll);
    }
    appsScroll();

    /* Arrow buttons – smooth shift by one card */
    appsNextBtn && appsNextBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      appsPos += CARD_W;
      smoothMove(appsPos);
    });
    appsPrevBtn && appsPrevBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      appsPos -= CARD_W;
      smoothMove(appsPos);
    });

    /* Pause on hover */
    appsCarousel.addEventListener('mouseenter', () => { if (!isTransitioning) appsPaused = true; });
    appsCarousel.addEventListener('mouseleave', () => { if (!isTransitioning) appsPaused = false; });

    /* Touch / drag scroll */
    appsCarousel.addEventListener('pointerdown', e => {
      if (isTransitioning) return;
      dragStart  = e.clientX;
      dragOrigin = appsPos;
      appsCarousel.setPointerCapture(e.pointerId);
      appsPaused = true;
    });
    appsCarousel.addEventListener('pointermove', e => {
      if (dragStart === null) return;
      const delta = dragStart - e.clientX;
      appsPos = dragOrigin + delta;
      if (appsPos < 0) appsPos += halfLen;
      if (appsPos >= halfLen) appsPos -= halfLen;
      rawMove(appsPos);
    });
    appsCarousel.addEventListener('pointerup', () => {
      dragStart  = null;
      appsPaused = false;
    });
  }


  /* ============================================================
     9. FAQ ACCORDION
     ============================================================ */
  const accordionItems  = document.querySelectorAll('.accordion__item');

  accordionItems.forEach(item => {
    const trigger = item.querySelector('.accordion__trigger');
    const icon    = item.querySelector('.accordion__icon svg');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      /* Close all others */
      accordionItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          const otherTrigger = other.querySelector('.accordion__trigger');
          const otherPath   = other.querySelector('.accordion__icon svg path');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherPath)    otherPath.setAttribute('d', 'M6 9l6 6 6-6'); /* chevron down */
          if (otherPath)    otherPath.setAttribute('stroke', '#9ca3af');
        }
      });

      /* Toggle this one */
      item.classList.toggle('open', !isOpen);
      trigger.setAttribute('aria-expanded', String(!isOpen));

      /* Swap chevron direction + color */
      const path = icon ? icon.querySelector('path') : null;
      if (path) {
        if (!isOpen) {
          path.setAttribute('d', 'M18 15l-6-6-6 6'); /* chevron up */
          path.setAttribute('stroke', '#2b3990');
        } else {
          path.setAttribute('d', 'M6 9l6 6 6-6');   /* chevron down */
          path.setAttribute('stroke', '#9ca3af');
        }
      }
    });
  });

  /* Catalogue card form */
  const catalogueForm = document.querySelector('.catalogue-card__form');
  if (catalogueForm) {
    catalogueForm.addEventListener('submit', e => {
      e.preventDefault();
      const input = catalogueForm.querySelector('input[type="email"]');
      if (!input || !isValidEmail(input.value)) {
        input.style.borderColor = 'var(--clr-danger)';
        input.focus();
        return;
      }
      const btn = catalogueForm.querySelector('button');
      if (btn) { btn.textContent = 'Sent!'; btn.disabled = true; }
      input.value = '';
      input.style.borderColor = '';
    });
  }


  /* ============================================================
     10. RESOURCES – PDF download (fetches dummy.pdf, renames per button)
     ============================================================ */
  async function downloadPDF(filename) {
    try {
      const res  = await fetch('dummy.pdf');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = Object.assign(document.createElement('a'), { href: url, download: filename });
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      window.open('dummy.pdf', '_blank');
    }
  }

  const datasheetBtn = document.getElementById('downloadDatasheet');
  if (datasheetBtn) {
    datasheetBtn.addEventListener('click', () => downloadPDF('Meera-Technical-Datasheet.pdf'));
  }

  document.querySelectorAll('.resources-list__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      downloadPDF((btn.dataset.filename || 'document') + '.pdf');
    });
  });


  /* ============================================================
     11. TESTIMONIALS – infinite auto-scroll carousel
     ============================================================ */
  const testiTrack = document.getElementById('testiTrack');
  if (testiTrack) {
    let testiPos      = 0;
    let testiPaused   = false;
    let testiHalfLen  = 0;
    const TESTI_SPEED = 0.45;

    function calcTestiHalfLen() { testiHalfLen = testiTrack.scrollWidth / 2; }
    calcTestiHalfLen();
    window.addEventListener('resize', calcTestiHalfLen, { passive: true });

    (function testiScroll() {
      if (!testiPaused) {
        testiPos += TESTI_SPEED;
        if (testiPos >= testiHalfLen) testiPos -= testiHalfLen;
        testiTrack.style.transform = `translateX(-${testiPos}px)`;
      }
      requestAnimationFrame(testiScroll);
    })();

    const testiCarousel = document.getElementById('testiCarousel');
    if (testiCarousel) {
      testiCarousel.addEventListener('mouseenter', () => { testiPaused = true; });
      testiCarousel.addEventListener('mouseleave', () => { testiPaused = false; });
    }
  }


  /* ============================================================
     11. MANUFACTURING PROCESS – tab & arrow navigation
     ============================================================ */

  const processCard = document.getElementById('processCard');
  if (processCard) {
    const pTabs   = Array.from(processCard.querySelectorAll('.process-tab'));
    const pPanels = Array.from(processCard.querySelectorAll('.process-panel'));
    let   pStep   = 0;

    function goToProcessStep(index) {
      pStep = ((index % pTabs.length) + pTabs.length) % pTabs.length;
      pTabs.forEach((tab, i) => {
        tab.classList.toggle('active', i === pStep);
        tab.setAttribute('aria-selected', String(i === pStep));
      });
      pPanels.forEach((panel, i) => panel.classList.toggle('active', i === pStep));
    }

    pTabs.forEach((tab, i) => tab.addEventListener('click', () => goToProcessStep(i)));

    processCard.addEventListener('click', e => {
      if (e.target.closest('.process-nav--prev')) goToProcessStep(pStep - 1);
      if (e.target.closest('.process-nav--next')) goToProcessStep(pStep + 1);
    });
  }


  /* ============================================================
     NAV DROPDOWN – keyboard & click toggle for accessibility
     ============================================================ */
  document.querySelectorAll('.nav__dropdown').forEach(dropdown => {
    const btn  = dropdown.querySelector('.nav__link--btn');
    const menu = dropdown.querySelector('.dropdown-menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
    });

    /* Close when focus leaves the dropdown */
    dropdown.addEventListener('focusout', e => {
      if (!dropdown.contains(e.relatedTarget)) {
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

})();
