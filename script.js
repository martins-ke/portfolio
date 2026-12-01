/**
 * Brian Omusugu | Professional Developer Portfolio
 * Interactive Scripting (Theme, Mobile Drawer, Smooth Scroll, Reveal, Tabs, AJAX Contact)
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Theme Management (Dark / Light with LocalStorage)
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;

  const getSavedTheme = () => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
      themeToggle.setAttribute(
        'title',
        theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'
      );
    }
  };

  applyTheme(getSavedTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = root.getAttribute('data-theme') || 'dark';
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  }

  // 2. Mobile Navigation Drawer (Hamburger + Scroll Lock + Escape + Resize)
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  const setMobileMenuState = (isOpen) => {
    if (!mobileToggle || !navMenu) return;
    navMenu.classList.toggle('mobile-open', isOpen);
    mobileToggle.classList.toggle('active', isOpen);
    document.body.classList.toggle('nav-open', isOpen);
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
  };

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isCurrentlyOpen = navMenu.classList.contains('mobile-open');
      setMobileMenuState(!isCurrentlyOpen);
    });

    navMenu.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuState(false));
    });

    document.addEventListener('click', (e) => {
      if (
        navMenu.classList.contains('mobile-open') &&
        !navMenu.contains(e.target) &&
        !mobileToggle.contains(e.target)
      ) {
        setMobileMenuState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('mobile-open')) {
        setMobileMenuState(false);
        mobileToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 769px)');
    const handleViewportChange = (e) => {
      if (e.matches) setMobileMenuState(false);
    };
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  // 3. Smooth Scrolling for In-Page Anchor Links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });
  });

  // 4. Scroll Reveal Animations (Tall-Card & Reduced-Motion Safe)
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('active'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        threshold: 0.04,
        rootMargin: '0px 0px -16px 0px'
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // 5. Active Nav Link Scroll-Spy
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));

  if (sections.length > 0 && navLinks.length > 0) {
    const highlightNavOnScroll = () => {
      const scrollY = window.scrollY;
      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;

      let activeId = sections[0].getAttribute('id');

      if (nearBottom) {
        activeId = sections[sections.length - 1].getAttribute('id');
      } else {
        for (const section of sections) {
          const sectionTop = section.offsetTop - 130;
          if (scrollY >= sectionTop) {
            activeId = section.getAttribute('id');
          }
        }
      }

      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('active', isMatch);
      });
    };

    window.addEventListener('scroll', highlightNavOnScroll, { passive: true });
    highlightNavOnScroll();
  }

  // 6. One-Click Copy Email to Clipboard
  const copyBtn = document.getElementById('copy-email-btn');
  const copyTooltip = document.getElementById('copy-tooltip');

  if (copyBtn && copyTooltip) {
    copyBtn.addEventListener('click', async () => {
      const email = 'omusugubrian2@gmail.com';
      const showCopied = () => {
        copyBtn.classList.add('copied');
        copyTooltip.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyTooltip.textContent = 'Copy';
        }, 2000);
      };

      try {
        await navigator.clipboard.writeText(email);
        showCopied();
      } catch (err) {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        showCopied();
      }
    });
  }

  // 7. Non-blocking AJAX Contact Form Submission
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('form-submit-btn');

  if (contactForm && formFeedback && submitBtn) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btnText = submitBtn.querySelector('.btn-text');
      const originalText = btnText ? btnText.textContent : 'Send Message';

      submitBtn.disabled = true;
      if (btnText) btnText.textContent = 'Sending...';
      formFeedback.className = 'form-feedback';
      formFeedback.style.display = 'none';

      const formData = new FormData(contactForm);

      try {
        const response = await fetch('https://formsubmit.co/ajax/omusugubrian2@gmail.com', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData
        });

        const data = await response.json();

        if (response.ok) {
          formFeedback.textContent =
            "Thank you! Your message has been sent successfully. I'll get back to you soon.";
          formFeedback.className = 'form-feedback success';
          formFeedback.style.display = 'block';
          contactForm.reset();
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch (err) {
        formFeedback.textContent =
          'Oops! Something went wrong while sending your message. Please reach out directly to omusugubrian2@gmail.com.';
        formFeedback.className = 'form-feedback error';
        formFeedback.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = originalText;
      }
    });
  }

  // 8. Dynamic Copyright Year
  const currentYearSpan = document.getElementById('current-year');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // 9. Interactive System Architecture Blueprint Tabs
  const archTabBtns = document.querySelectorAll('.arch-tab-btn');
  const archTabPanes = document.querySelectorAll('.arch-tab-pane');

  if (archTabBtns.length > 0 && archTabPanes.length > 0) {
    archTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetTabId = btn.getAttribute('data-tab');

        archTabBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        archTabPanes.forEach((p) => {
          p.classList.remove('active');
          p.setAttribute('hidden', '');
        });

        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const targetPane = document.getElementById(targetTabId);
        if (targetPane) {
          targetPane.classList.add('active');
          targetPane.removeAttribute('hidden');
        }
      });
    });
  }
});
