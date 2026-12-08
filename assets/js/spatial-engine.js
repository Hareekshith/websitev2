/**
 * ACM VIT CHENNAI — MOTION ENGINE v3
 * Clean counters with reduced-motion parity.
 * 3D tilt, scroll-linked kinetic divergence, and scroll-reveal opacity hiding removed
 * per taste-skill & Emil Kowalski design engineering rules.
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class MotionOrchestrator {
    constructor() {
      this.counters = Array.from(document.querySelectorAll('[data-target]'));
      this.countersTriggered = new Set();
      this.init();
    }

    init() {
      this.initCounters();
    }

    initCounters() {
      if (!this.counters.length || prefersReducedMotion) return;

      if (!('IntersectionObserver' in window)) {
        this.counters.forEach((counter) => this.animateCounter(counter));
        return;
      }

      const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const counter = entry.target;
            if (!this.countersTriggered.has(counter)) {
              this.countersTriggered.add(counter);
              this.animateCounter(counter);
              obs.unobserve(counter);
            }
          }
        });
      }, { threshold: 0.2 });

      this.counters.forEach((counter) => counterObserver.observe(counter));
    }

    animateCounter(counter) {
      const targetStr = counter.getAttribute('data-target');
      const suffix = counter.getAttribute('data-suffix') || '';
      const target = parseFloat(targetStr);
      if (isNaN(target)) return;

      const isDecimal = targetStr.includes('.');
      const duration = 900;
      const startTime = performance.now();

      const update = (now) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / duration);
        const easeOut = 1 - Math.pow(1 - p, 3);
        const current = target * easeOut;

        if (isDecimal) {
          counter.textContent = current.toFixed(1) + (p >= 1 ? suffix : '');
        } else {
          counter.textContent = Math.floor(current).toLocaleString() + (p >= 1 ? suffix : '');
        }

        if (p < 1) {
          requestAnimationFrame(update);
        } else {
          counter.textContent = (isDecimal ? target.toFixed(1) : target.toLocaleString()) + suffix;
        }
      };

      requestAnimationFrame(update);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { new MotionOrchestrator(); });
  } else {
    new MotionOrchestrator();
  }
})();
