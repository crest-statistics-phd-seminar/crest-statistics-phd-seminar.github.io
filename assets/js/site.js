(() => {
  const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let scheduled = false;

  const schedule = document.getElementById('schedule');
  const sessionGroups = Array.from(document.querySelectorAll('.schedule-year')).map((year) => ({
    sessions: Array.from(year.querySelectorAll('.session')).sort((a, b) => a.dataset.date.localeCompare(b.dataset.date)),
    upcoming: year.querySelector('[data-period="upcoming"]'),
    past: year.querySelector('[data-period="past"]'),
  })).filter((group) => group.sessions.length > 0);
  const nextSession = document.querySelector('.next-session');
  const timeZone = schedule.dataset.timezone;
  const localClock = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const sessionDate = new Intl.DateTimeFormat('en-GB', {
    timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  let scheduleState;

  function updateSchedule() {
    const parts = Object.fromEntries(localClock.formatToParts(new Date()).map((part) => [part.type, part.value]));
    const today = `${parts.year}-${parts.month}-${parts.day}`;
    const ended = `${parts.hour}:${parts.minute}` >= schedule.dataset.sessionEnd;
    const state = `${today}-${ended}`;
    if (state === scheduleState) return;
    scheduleState = state;
    let next = null;

    sessionGroups.forEach((group) => {
      const upcoming = group.sessions.filter((session) => session.dataset.date > today || (session.dataset.date === today && !ended));
      const past = group.sessions.filter((session) => !upcoming.includes(session)).reverse();
      // Move existing nodes to preserve open abstracts and MathJax's rendered formulas.
      group.upcoming.querySelector('.session-list').append(...upcoming);
      group.past.querySelector('.session-list').append(...past);
      group.upcoming.hidden = upcoming.length === 0;
      group.past.hidden = past.length === 0;
      if (upcoming[0] && (!next || upcoming[0].dataset.date < next.dataset.date)) {
        next = upcoming[0];
      }
    });

    if (!nextSession) return;
    nextSession.hidden = !next;
    if (!next || nextSession.dataset.sessionId === next.id) return;
    nextSession.dataset.sessionId = next.id;
    const date = nextSession.querySelector('time');
    date.dateTime = next.dataset.date;
    date.textContent = sessionDate.format(new Date(`${next.dataset.date}T12:00:00Z`));
    nextSession.querySelector('.next-session-speaker').replaceChildren(
      ...Array.from(next.querySelector('.session-speaker').childNodes, (node) => node.cloneNode(true))
    );
    const title = nextSession.querySelector('h2');
    window.MathJax?.typesetClear?.([title]);
    title.textContent = next.dataset.title;
    const room = nextSession.querySelector('.next-session-meta div:last-child dd');
    room.replaceChildren();
    room.append(next.querySelector('.session-room > span').textContent.replace(/^Room\s+/, ''));
    const note = next.querySelector('.room-note');
    if (note) {
      const copy = note.cloneNode(true);
      copy.textContent = copy.textContent.replace(/^\(|\)$/g, '');
      room.append(copy);
    }
    const abstract = next.querySelector('.session-abstract');
    const abstractLink = nextSession.querySelector('.abstract-link');
    abstractLink.hidden = !abstract;
    if (abstract) abstractLink.hash = abstract.id;
    if (window.MathJax?.typesetPromise) {
      window.MathJax.startup.promise.then(() => window.MathJax.typesetPromise([title])).catch(() => {});
    }
    scheduleNavigationUpdate();
  }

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

  updateSchedule();
  window.setInterval(updateSchedule, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateSchedule();
  });
  window.addEventListener('pageshow', updateSchedule);
  revealAbstract(window.location.hash);
  updateNavigation();
})();
