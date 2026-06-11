/**
 * 9 GATES GROUP — script.js
 * Pure Vanilla JavaScript. No frameworks. No dependencies.
 */

(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════
     UTILITY
  ═══════════════════════════════════════════════════════════ */
  const qs  = (sel, ctx) => (ctx || document).querySelector(sel);
  const qsa = (sel, ctx) => [...(ctx || document).querySelectorAll(sel)];


  /* ═══════════════════════════════════════════════════════════
     NAV — scroll state
  ═══════════════════════════════════════════════════════════ */
  const nav = qs('#nav');

  function updateNav() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav(); // run on load


  /* ═══════════════════════════════════════════════════════════
     MOBILE MENU
  ═══════════════════════════════════════════════════════════ */
  const hamburger  = qs('#hamburger');
  const mobileMenu = qs('#mobileMenu');
  const menuClose  = qs('#menuClose');

  function openMenu() {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  menuClose.addEventListener('click', closeMenu);

  // Close on link click
  qsa('[data-close]', mobileMenu).forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  mobileMenu.addEventListener('click', function (e) {
    if (e.target === mobileMenu) closeMenu();
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  });


  /* ═══════════════════════════════════════════════════════════
     SMOOTH SCROLL — anchor links
  ═══════════════════════════════════════════════════════════ */
  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    var href = anchor.getAttribute('href');
    if (href === '#') return;

    var target = qs(href);
    if (!target) return;

    e.preventDefault();

    var navHeight = nav.offsetHeight;
    var targetTop = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  });


  /* ═══════════════════════════════════════════════════════════
     INTERSECTION OBSERVER — fade-in on scroll
  ═══════════════════════════════════════════════════════════ */
  var fadeEls = qsa('.fade-in');

  if ('IntersectionObserver' in window) {
    var fadeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Stagger sibling elements
            var parent = entry.target.parentElement;
            var siblings = qsa('.fade-in', parent);
            var idx = siblings.indexOf(entry.target);

            entry.target.style.transitionDelay = (idx * 0.1) + 's';
            entry.target.classList.add('visible');
            fadeObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    fadeEls.forEach(function (el) { fadeObserver.observe(el); });
  } else {
    // Fallback — show all immediately
    fadeEls.forEach(function (el) { el.classList.add('visible'); });
  }


  /* ═══════════════════════════════════════════════════════════
     PROCESS TIMELINE — animate line when visible
  ═══════════════════════════════════════════════════════════ */
  var processSteps = qs('.process__steps');

  if (processSteps && 'IntersectionObserver' in window) {
    var lineObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate');
            lineObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    lineObserver.observe(processSteps);
  }


  /* ═══════════════════════════════════════════════════════════
     HERO IMAGE — subtle zoom-in on load
  ═══════════════════════════════════════════════════════════ */
  var heroImg = qs('.hero__img');

  if (heroImg) {
    if (heroImg.complete && heroImg.naturalWidth > 0) {
      // Image already cached
      requestAnimationFrame(function () {
        heroImg.classList.add('loaded');
      });
    } else {
      heroImg.addEventListener('load', function () {
        heroImg.classList.add('loaded');
      });
    }
  }


  /* ═══════════════════════════════════════════════════════════
     CONTACT FORM — submission handler
  ═══════════════════════════════════════════════════════════ */
  var contactForm    = qs('#contactForm');
  var formSuccess    = qs('#formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Basic validation
      var name    = qs('#name').value.trim();
      var email   = qs('#email').value.trim();
      var message = qs('#message').value.trim();
      var emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name) {
        showFieldError(qs('#name'), 'Please enter your name.');
        return;
      }
      if (!email || !emailRx.test(email)) {
        showFieldError(qs('#email'), 'Please enter a valid email address.');
        return;
      }
      if (!message) {
        showFieldError(qs('#message'), 'Please describe your inquiry.');
        return;
      }

      // Simulate submission — show success state
      var submitBtn = contactForm.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn__text').textContent = 'Sending…';

      setTimeout(function () {
        // Hide the form fields (keep visible)
        qsa('.form-row, .form-field, .btn--primary', contactForm).forEach(function (el) {
          el.style.display = 'none';
        });

        // Show success
        formSuccess.classList.add('visible');

        // Scroll to success message
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 900);
    });
  }

  function showFieldError(field, message) {
    // Remove any existing error
    var existing = field.parentElement.querySelector('.field-error');
    if (existing) existing.remove();

    // Create error message
    var err = document.createElement('span');
    err.className = 'field-error';
    err.textContent = message;
    err.style.cssText =
      'display:block; font-size:0.6rem; letter-spacing:0.1em; color:#C96D33; margin-top:0.35rem;';

    field.parentElement.appendChild(err);
    field.style.borderBottomColor = '#C96D33';

    // Focus the field
    field.focus();

    // Remove error on input
    field.addEventListener('input', function clear() {
      var e = field.parentElement.querySelector('.field-error');
      if (e) e.remove();
      field.style.borderBottomColor = '';
      field.removeEventListener('input', clear);
    });
  }


  /* ═══════════════════════════════════════════════════════════
     FOOTER — dynamic year
  ═══════════════════════════════════════════════════════════ */
  var yearEl = qs('#footerYear');
  if (yearEl) {
    yearEl.textContent = '© ' + new Date().getFullYear();
  }


  /* ═══════════════════════════════════════════════════════════
     INVESTMENT CARDS — subtle parallax on mouse move (desktop)
  ═══════════════════════════════════════════════════════════ */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    qsa('.inv-card').forEach(function (card) {
      var img = card.querySelector('.inv-card__img');
      if (!img) return;

      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width  - 0.5; // -0.5 to 0.5
        var y = (e.clientY - rect.top)  / rect.height - 0.5;
        img.style.transform = 'scale(1.08) translate(' + (x * 8) + 'px, ' + (y * 8) + 'px)';
      });

      card.addEventListener('mouseleave', function () {
        img.style.transform = '';
      });
    });
  }


  /* ═══════════════════════════════════════════════════════════
     ACTIVE NAV LINK — highlight based on scroll position
  ═══════════════════════════════════════════════════════════ */
  var sections  = qsa('section[id]');
  var navLinks  = qsa('.nav__link');

  function updateActiveLink() {
    var scrollY  = window.pageYOffset;
    var navH     = nav.offsetHeight + 20;
    var current  = '';

    sections.forEach(function (section) {
      var top    = section.offsetTop - navH;
      var bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.style.color = '';
      var href = link.getAttribute('href').replace('#', '');
      if (href === current) {
        link.style.color = '#F5F5F5';
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();


  /* ═══════════════════════════════════════════════════════════
     REDUCED MOTION — respect user preference
  ═══════════════════════════════════════════════════════════ */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Show all fade-in elements immediately without animation
    fadeEls.forEach(function (el) {
      el.style.transition = 'none';
      el.classList.add('visible');
    });

    // Stop hero image transition
    if (heroImg) heroImg.style.transition = 'none';
  }

})();
