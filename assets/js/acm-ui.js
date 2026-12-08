/**
 * ACM STUDENT CHAPTER - VIT CHENNAI
 * Unified UI Interactions (Emil Kowalski + taste-skill motion layer)
 * - Fixed-header mobile drawer (no scroll-hide)
 * - Lightbox modal (scale 0.95 -> 1, interruptible CSS transition)
 * - Event archive filter compatibility
 */
(function () {
  'use strict';

  /* 1. MOBILE DRAWER NAVIGATION */
  (function initNavDrawer() {
    const header = document.querySelector('header.nav');
    if (!header) return;

    const toggle = header.querySelector('.acm-nav__toggle, .nav__toggle');
    const drawer = header.querySelector('.nav__links');
    if (!toggle || !drawer) return;

    const iconBars = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const iconClose = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

    const setOpen = (open) => {
      header.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = open ? iconClose : iconBars;
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!header.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => {
      if (e.matches && header.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  })();

  /* 2. LIGHTBOX MODAL (Emil Kowalski: scale 0.95 -> 1) */
  (function initLightbox() {
    let lightbox = document.querySelector('.lightbox-modal');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.className = 'lightbox-modal';
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.innerHTML = `
        <div class="lightbox-backdrop"></div>
        <div class="lightbox-dialog">
          <button type="button" class="lightbox-close" aria-label="Close preview">&times;</button>
          <img class="lightbox-content" alt="Enlarged preview" hidden>
          <div class="lightbox-caption"></div>
        </div>
      `;
      document.body.appendChild(lightbox);
    }

    const img = lightbox.querySelector('.lightbox-content');
    const caption = lightbox.querySelector('.lightbox-caption');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const backdrop = lightbox.querySelector('.lightbox-backdrop');

    const open = (src, alt) => {
      if (!src) return;
      img.hidden = false;
      img.src = src;
      img.alt = alt || 'Preview';
      caption.textContent = alt || '';
      caption.style.display = alt ? 'block' : 'none';
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.addEventListener('click', (e) => {
      const galleryItem = e.target.closest('.bc-gallery-item, .gallery-image-wrapper');
      const imgTarget = galleryItem ? galleryItem.querySelector('img') : e.target.closest('.lightbox-trigger');
      if (imgTarget) {
        e.preventDefault();
        open(imgTarget.currentSrc || imgTarget.src, imgTarget.alt || imgTarget.getAttribute('data-caption') || '');
      }
    });

    closeBtn?.addEventListener('click', close);
    backdrop?.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        close();
      }
    });
  })();

  /* 3. LEGACY EVENT CATEGORY FILTERS (for pages using .event-filter-tabs) */
  (function initEventFilters() {
    const container = document.querySelector('.event-filter-tabs');
    if (!container) return;

    const buttons = container.querySelectorAll('.filter-tab-btn');
    const cards = document.querySelectorAll('.gallery-event-card, .event-card-item');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const category = btn.getAttribute('data-category');
        cards.forEach((card) => {
          const cardCat = card.getAttribute('data-category') || 'all';
          const match = category === 'all' || cardCat.includes(category);
          card.hidden = !match;
        });
      });
    });
  })();
})();
