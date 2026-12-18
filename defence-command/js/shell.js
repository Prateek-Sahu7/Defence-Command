(() => {
  'use strict';

  const data = window.DC_DATA;
  const themes = ['light', 'night'];
  const interests = ['Army', 'Navy', 'Air Force', 'Careers'];
  const interestNames = {
    Army: 'Indian Army', Navy: 'Indian Navy', 'Air Force': 'Indian Air Force', Careers: 'Officer careers'
  };
  const toastRoot = document.querySelector('#toast-root');
  let toastTimer;

  function readPreference(key, allowed) {
    try {
      const value = localStorage.getItem(key);
      return allowed.includes(value) ? value : null;
    } catch {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function announce(message) {
    window.clearTimeout(toastTimer);
    toastRoot.textContent = message;
    toastRoot.classList.add('toast');
    toastTimer = window.setTimeout(() => {
      toastRoot.classList.remove('toast');
      toastRoot.textContent = '';
    }, 3200);
  }

  let interest = readPreference('dc-interest', interests);
  let interestSaved = Boolean(interest);
  const interestButtons = [...document.querySelectorAll('button[data-interest]')];
  const pathwayCopy = document.querySelector('#pathway-copy');

  function updateInterest() {
    for (const button of interestButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.interest === interest));
    }
    if (pathwayCopy && interest) {
      pathwayCopy.textContent = interestSaved
        ? `${interestNames[interest]} is saved as your interest in this browser.`
        : `${interestNames[interest]} is selected for this visit to the page.`;
    }
  }

  for (const button of interestButtons) {
    button.hidden = false;
    button.addEventListener('click', () => {
      interest = button.dataset.interest;
      interestSaved = savePreference('dc-interest', interest);
      updateInterest();
      announce(interestSaved
        ? `${interestNames[interest]} saved as your interest.`
        : `${interestNames[interest]} selected for this page. Browser storage is unavailable.`);
    });
  }
  if (pathwayCopy) pathwayCopy.closest('[data-enhance]').hidden = false;
  updateInterest();

  const themeToggle = document.querySelector('.theme-toggle');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let chosenTheme = readPreference('dc-theme', themes);

  function applyTheme() {
    const theme = chosenTheme || (systemTheme.matches ? 'night' : 'light');
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'night'));
    themeToggle.querySelector('.theme-icon').textContent = theme === 'night' ? '☾' : '◐';
  }

  applyTheme();
  themeToggle.hidden = false;
  systemTheme.addEventListener('change', applyTheme);
  themeToggle.addEventListener('click', () => {
    chosenTheme = document.documentElement.dataset.theme === 'night' ? 'light' : 'night';
    const stored = savePreference('dc-theme', chosenTheme);
    applyTheme();
    if (!stored) announce('Theme applied to this page. Browser storage is unavailable.');
  });

  const header = document.querySelector('.site-header');
  const nav = document.querySelector('#site-nav');
  const navToggle = document.querySelector('.nav-toggle');
  const compact = matchMedia('(max-width: 980px)');
  let expanded = false;

  function setMenu(open, returnFocus = false) {
    expanded = open;
    nav.hidden = compact.matches && !open;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navToggle.firstElementChild.textContent = open ? '×' : '☰';
    if (returnFocus) navToggle.focus();
  }

  function updateMenu() {
    const focusInNav = nav.contains(document.activeElement);
    const focusOnToggle = document.activeElement === navToggle;
    navToggle.hidden = !compact.matches;
    setMenu(false, focusInNav && compact.matches);
    if (!compact.matches && focusOnToggle) nav.querySelector('a').focus();
  }

  header.dataset.responsiveNav = '';
  updateMenu();
  compact.addEventListener('change', updateMenu);
  navToggle.addEventListener('click', () => {
    setMenu(!expanded);
    if (expanded) nav.querySelector('a').focus();
  });
  header.addEventListener('focusout', event => {
    if (expanded && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('click', event => {
    if (expanded && !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (expanded && event.key === 'Escape' && !dialog.open && !event.defaultPrevented) {
      event.preventDefault();
      setMenu(false, true);
    }
  });

  const dialog = document.querySelector('.modal');
  const dialogSupported = typeof dialog.showModal === 'function';
  const dialogBody = dialog.querySelector('.modal__body');
  const close = dialog.querySelector('.modal__close');
  let dialogTrigger = null;

  function openDialog(trigger, title, eyebrow, content) {
    dialogTrigger = trigger;
    dialog.querySelector('#modal-title').textContent = title;
    dialog.querySelector('.modal__eyebrow').textContent = eyebrow;
    dialogBody.replaceChildren(content);
    dialog.showModal();
    document.body.classList.add('modal-open');
  }

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    dialogBody.replaceChildren();
    dialogTrigger?.focus();
    dialogTrigger = null;
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('a[href], button, input')];
    const first = controls[0];
    const last = controls.at(-1);
    const boundary = event.shiftKey ? first : last;
    if (document.activeElement === boundary) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  if (dialogSupported) {
    for (const details of document.querySelectorAll('.record-details')) {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'record-trigger';
      trigger.textContent = details.querySelector('summary').textContent;
      trigger.setAttribute('aria-label', `${trigger.textContent} for ${details.dataset.title}`);
      trigger.setAttribute('aria-haspopup', 'dialog');
      details.before(trigger);
      details.hidden = true;
      trigger.addEventListener('click', () => {
        const content = details.querySelector('.record-details__copy').cloneNode(true);
        openDialog(trigger, details.dataset.title, details.dataset.eyebrow, content);
      });
    }
  }

  if (!data || !dialogSupported) return;

  const searchButton = document.querySelector('.global-search');
  const searchEntries = [
    ...Object.entries(data.services).map(([key, item]) => ({
      title: item.title, description: item.short, type: 'Service',
      href: `forces.html?service=${encodeURIComponent(key)}#force-${key.toLowerCase().replaceAll(' ', '-')}`
    })),
    ...Object.entries(data.ranks).flatMap(([service, ranks]) => ranks.map(([title]) => ({
      title, description: `${interestNames[service]} officer rank`, type: 'Rank',
      href: `ranks.html?service=${encodeURIComponent(service)}`
    }))),
    ...data.equipment.map(item => ({
      title: item.name, description: `${item.label} · ${item.services.map(service => interestNames[service]).join(', ')}`,
      href: 'equipment.html', type: 'Equipment'
    })),
    ...data.careers.map(item => ({ title: item.title, description: item.type, href: 'careers.html', type: 'Career path' })),
    { title: 'Operations & history', description: 'Selected public-history timeline', href: 'history.html', type: 'Section' },
    { title: 'About Defence Command', description: 'Project purpose, scope and sources', href: 'about.html', type: 'Section' }
  ];

  function searchResult(entry) {
    const result = document.createElement('a');
    result.className = 'global-result';
    result.href = entry.href;
    for (const [tag, value] of [['span', entry.type], ['strong', entry.title], ['small', entry.description]]) {
      const child = document.createElement(tag);
      child.textContent = value;
      result.append(child);
    }
    return result;
  }

  searchButton.hidden = false;
  searchButton.addEventListener('click', () => {
    const content = document.createElement('div');
    content.innerHTML = `<label class="global-search-field">Search topics
      <input class="global-search-input" type="search" placeholder="Try Tejas, Navy, CDS…" autocomplete="off" />
    </label><p class="search-status" role="status"></p><div class="global-results"></div>`;
    const input = content.querySelector('input');
    const results = content.querySelector('.global-results');
    const status = content.querySelector('.search-status');

    function paint() {
      const query = input.value.trim().toLowerCase();
      const matches = query ? searchEntries.filter(item =>
        `${item.title} ${item.description} ${item.type}`.toLowerCase().includes(query)
      ) : searchEntries;
      const shown = matches.slice(0, query ? 8 : 6);
      results.replaceChildren(...shown.map(searchResult));
      if (!query) status.textContent = 'Suggested topics';
      else if (!shown.length) status.textContent = 'No matching topics. Try a service, platform, rank or career route.';
      else if (shown.length < matches.length) status.textContent = `Showing ${shown.length} of ${matches.length} results.`;
      else status.textContent = `${shown.length} result${shown.length === 1 ? '' : 's'}`;
    }

    input.addEventListener('input', paint);
    paint();
    openDialog(searchButton, 'Search the portal', 'Defence Command', content);
    input.focus();
  });
})();
