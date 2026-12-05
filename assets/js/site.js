(() => {
  const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let scheduled = false;

  function updateNavigation() {
    scheduled = false;
    let active = null;
    const threshold = Math.min(window.innerHeight * 0.3, 200);

    sections.forEach((section) => {
      if (section && section.getBoundingClientRect().top <= threshold) {
        active = section.id;
      }
    });

    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
      const selectedLink = links.find((link) => link.hash === window.location.hash);
      const selectedSection = selectedLink && document.getElementById(selectedLink.hash.slice(1));
      const bounds = selectedSection?.getBoundingClientRect();
      active = bounds && bounds.top < window.innerHeight && bounds.bottom > 0
        ? selectedSection.id
        : sections[sections.length - 1]?.id;
    }

    links.forEach((link) => {
      if (link.hash === '#' + active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function scheduleNavigationUpdate() {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(updateNavigation);
    }
  }

  function revealAbstract(hash) {
    let id;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (target?.matches('details.session-abstract')) {
      target.open = true;
    }
  }

  document.querySelectorAll('a[href^="#abstract-"]').forEach((link) => {
    link.addEventListener('click', () => revealAbstract(link.hash));
  });

  window.addEventListener('hashchange', () => {
    revealAbstract(window.location.hash);
    scheduleNavigationUpdate();
  });
  window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
  window.addEventListener('resize', scheduleNavigationUpdate);

  revealAbstract(window.location.hash);
  updateNavigation();
})();
