(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile navigation
  const toggle = $('.menu-toggle');
  const nav = $('.nav-links');
  if (toggle && nav) {
    const closeMenu = () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    };
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('open', !isOpen);
    });
    $$('a', nav).forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Reading progress indicator
  const progressBar = $('#scroll-progress-bar');
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // Interactive telemetry nodes in the hero illustration
  const signalCopy = {
    endpoint: ['Endpoint telemetry', 'Process, user, host, and detection events can help connect an alert to activity on a device.'],
    cloud: ['Cloud audit events', 'Identity actions, control-plane changes, and API activity provide context for cloud investigations.'],
    network: ['Network activity', 'Firewall, DNS, proxy, and flow records help establish communication patterns and traffic context.'],
    identity: ['Identity signals', 'Authentication, privilege, and account lifecycle events help identify unusual access behaviour.']
  };
  const signalTitle = $('#signal-title');
  const signalDescription = $('#signal-copy');
  $$('[data-signal]').forEach((button) => {
    button.addEventListener('click', () => {
      const detail = signalCopy[button.dataset.signal];
      if (!detail || !signalTitle || !signalDescription) return;
      $$('[data-signal]').forEach((node) => node.setAttribute('aria-pressed', String(node === button)));
      signalTitle.textContent = detail[0];
      signalDescription.textContent = detail[1];
    });
  });

  // Filter the selected-work cards
  const projectFilters = $$('[data-filter]');
  const projectItems = $$('.work-item[data-category]');
  const projectCount = $('#project-count');
  projectFilters.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      projectFilters.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      let visible = 0;
      projectItems.forEach((item) => {
        const categories = item.dataset.category.split(/\s+/);
        const show = filter === 'all' || categories.includes(filter);
        item.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });
      if (projectCount) projectCount.textContent = `${String(visible).padStart(2, '0')} PROJECT${visible === 1 ? '' : 'S'}`;
    });
  });

  // Keyboard-accessible code tabs
  const codeTabs = $$('[data-code-tab]');
  const activateCodeTab = (button) => {
    const activeId = button.dataset.codeTab;
    codeTabs.forEach((tab) => {
      const active = tab === button;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    codeTabs.forEach((tab) => {
      const panel = $(`#panel-${tab.dataset.codeTab}`);
      if (panel) panel.hidden = tab.dataset.codeTab !== activeId;
    });
  };
  if (codeTabs.length) activateCodeTab(codeTabs[0]);
  codeTabs.forEach((button, index) => {
    button.addEventListener('click', () => activateCodeTab(button));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % codeTabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + codeTabs.length) % codeTabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = codeTabs.length - 1;
      activateCodeTab(codeTabs[next]);
      codeTabs[next].focus();
    });
  });

  // Copy code or the published page URL
  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const temporary = document.createElement('textarea');
    temporary.value = value;
    temporary.setAttribute('readonly', '');
    temporary.style.position = 'fixed';
    temporary.style.opacity = '0';
    document.body.appendChild(temporary);
    temporary.select();
    const successful = document.execCommand('copy');
    temporary.remove();
    if (!successful) throw new Error('Copy was not available in this browser.');
  };
  const copyStatus = $('#copy-status');
  $$('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const code = $(`#code-${button.dataset.copy}`);
      if (!code) return;
      const original = button.innerHTML;
      try {
        await copyText(code.textContent);
        button.textContent = 'Copied ✓';
        if (copyStatus) copyStatus.textContent = 'Copied to clipboard';
      } catch (error) {
        if (copyStatus) copyStatus.textContent = error.message;
      }
      window.setTimeout(() => { button.innerHTML = original; }, 1800);
    });
  });
  const copyProfile = $('[data-copy-profile]');
  if (copyProfile) {
    copyProfile.addEventListener('click', async () => {
      const status = $('#profile-copy-status');
      try {
        await copyText(window.location.href.split('#')[0]);
        if (status) status.textContent = 'Portfolio link copied — share it with your network.';
        copyProfile.innerHTML = 'Copied ✓';
      } catch (error) {
        if (status) status.textContent = 'Copy unavailable. Copy the page URL from your browser address bar.';
      }
      window.setTimeout(() => { copyProfile.innerHTML = 'Copy portfolio link <span aria-hidden="true">⧉</span>'; }, 1800);
    });
  }

  // Mark the current section in the navigation
  const navLinks = $$('.nav-links a[href^="#"]');
  const sectionMap = navLinks
    .map((link) => ({ link, section: $(link.getAttribute('href')) }))
    .filter((entry) => entry.section);
  if ('IntersectionObserver' in window && sectionMap.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionMap.forEach(({ link, section }) => {
          if (section === entry.target) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sectionMap.forEach(({ section }) => navObserver.observe(section));
  }

  // Gentle entrance motion; content remains visible when reduced motion is preferred
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealTargets = $$('.section-heading, .about-grid, .expertise-card, .work-item, .lab-shell, .timeline-item, .credentials-grid, .education-strip, .contact-card');
    revealTargets.forEach((element) => element.classList.add('reveal-ready'));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    revealTargets.forEach((element) => revealObserver.observe(element));
  }
})();
