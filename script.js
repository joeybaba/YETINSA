(function () {
  'use strict';

  const body = document.body;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

  function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    primaryNav.classList.remove('is-open');
    body.classList.remove('menu-open');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      primaryNav.classList.toggle('is-open', !isOpen);
      body.classList.toggle('menu-open', !isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', function (event) {
      if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  // Active section highlight
  const trackedSections = Array.from(document.querySelectorAll('main section[id]'));
  if ('IntersectionObserver' in window && trackedSections.length) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          document.querySelectorAll('.nav-link').forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    trackedSections.forEach(function (section) { sectionObserver.observe(section); });
  }

  // Product filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = Array.from(document.querySelectorAll('.product-card'));
  const productCount = document.querySelector('.product-count');

  function setFilter(category) {
    let visible = 0;
    productCards.forEach(function (card) {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
      if (match) visible += 1;
    });
    filterButtons.forEach(function (btn) {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (productCount) productCount.textContent = visible + (visible === 1 ? ' model' : ' models');
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () { setFilter(btn.dataset.filter); });
  });

  document.querySelectorAll('[data-filter-jump], [data-filter-jump-link]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const category = trigger.dataset.filterJump || trigger.dataset.filterJumpLink;
      if (category) setFilter(category);
      document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Product quick-view dialog
  const dialog = document.getElementById('product-dialog');
  const dialogImage = document.getElementById('dialog-image');
  const dialogSeries = document.getElementById('dialog-series');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogPackage = document.getElementById('dialog-package');
  const dialogDesc = document.getElementById('dialog-desc');
  const dialogSpecs = document.getElementById('dialog-specs');
  const dialogApps = document.getElementById('dialog-apps');
  const dialogEmail = document.getElementById('dialog-email');
  const dialogWa = document.getElementById('dialog-wa');
  const dialogClose = dialog ? dialog.querySelector('.dialog-close') : null;

  function closeDialog() {
    if (dialog && dialog.open) dialog.close();
  }

  if (dialog) {
    document.querySelectorAll('[data-product-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const card = btn.closest('.product-card');
        if (!card) return;
        const d = card.dataset;
        dialogImage.src = d.image;
        dialogImage.alt = d.name + ' LED package';
        dialogSeries.textContent = d.series;
        dialogTitle.textContent = d.name;
        dialogPackage.textContent = 'Package: ' + d.package;
        dialogDesc.textContent = d.desc;
        dialogSpecs.innerHTML = '';
        (d.specs || '').split('|').forEach(function (item) {
          const li = document.createElement('li');
          li.textContent = item;
          dialogSpecs.appendChild(li);
        });
        dialogApps.textContent = d.apps;
        const subject = 'Inquiry: ' + d.name + ' (' + d.package + ')';
        const bodyText = 'Hello YETINSA team,\n\nI am interested in the ' + d.name + ' (' + d.package + ') for my project. Please send the datasheet and quotation details.\n\nTarget quantity:\nApplication:\nCompany:\n';
        dialogEmail.href = 'mailto:jacky.zhang@yetinsa.cn?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyText);
        dialogWa.href = 'https://wa.me/8613417457773?text=' + encodeURIComponent('Hello YETINSA, I would like more details and pricing for ' + d.name + '.');
        dialog.showModal();
        body.classList.add('dialog-open');
      });
    });

    if (dialogClose) dialogClose.addEventListener('click', closeDialog);
    dialog.addEventListener('click', function (event) {
      const rect = dialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) closeDialog();
    });
    dialog.addEventListener('close', function () { body.classList.remove('dialog-open'); });
  }

  // Contact method reveal on scroll
  const contactWrap = document.querySelector('.contact-methods');
  const contactMethods = contactWrap ? contactWrap.querySelectorAll('.contact-method') : [];
  if (contactWrap && contactMethods.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    contactWrap.classList.add('reveal-ready');
    const contactObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          contactObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    contactMethods.forEach(function (el, index) {
      el.style.setProperty('--d', (index * 90) + 'ms');
      contactObserver.observe(el);
    });
  }

  // Copy contact details
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  }

  document.querySelectorAll('.copy-btn[data-copy]').forEach(function (btn) {
    let resetTimer;
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      const text = btn.dataset.copy;
      const original = btn.dataset.originalLabel || btn.textContent;
      btn.dataset.originalLabel = original;
      const done = function (ok) {
        if (!ok) return;
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });

  // Back to top and footer year
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    const toggleBackToTop = function () {
      backToTop.classList.toggle('is-visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    backToTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    toggleBackToTop();
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
