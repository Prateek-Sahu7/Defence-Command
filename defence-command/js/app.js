(() => {
  'use strict';

  const switcher = document.querySelector('[data-service-switch]');
  const linkedElement = () => document.getElementById(location.hash.slice(1));
  let showServicePanel;
  let resetEquipment;
  if (switcher) {
    const tabs = [...switcher.querySelectorAll('a[data-service]')];
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    const fromQuery = new URLSearchParams(location.search).get('service');
    let fromStorage;
    try {
      fromStorage = localStorage.getItem('dc-interest');
    } catch {
      fromStorage = null;
    }

    function select(index, userAction = false) {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
      });
      if (!userAction) return;
      const active = tabs[index];
      active.focus();
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        url.searchParams.set('service', active.dataset.service);
        url.hash = active.hash;
        history.replaceState(null, '', url);
      }
    }

    switcher.setAttribute('role', 'tablist');
    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', tab.id);
      panels[i].tabIndex = 0;
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(i, true);
      });
      tab.addEventListener('keydown', event => {
        const targets = {
          ArrowLeft: (i + tabs.length - 1) % tabs.length,
          ArrowRight: (i + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
          ' ': i
        };
        if (!Object.hasOwn(targets, event.key)) return;
        event.preventDefault();
        select(targets[event.key], true);
      });
    });
    function panelIndex(element) {
      return panels.indexOf(element?.closest('.service-panel'));
    }
    showServicePanel = element => {
      const index = panelIndex(element);
      if (index >= 0) select(index);
    };
    const preferred = tabs.findIndex(tab => tab.dataset.service === fromQuery);
    const anchored = panelIndex(linkedElement());
    const saved = tabs.findIndex(tab => tab.dataset.service === fromStorage);
    select([anchored, preferred, saved, 0].find(index => index >= 0));
  }

  const grid = document.querySelector('#equipment-grid');
  if (grid) {
    const search = document.querySelector('#equipment-search');
    const service = document.querySelector('#equipment-service');
    const category = document.querySelector('#equipment-category');
    const count = document.querySelector('#equipment-count');
    const empty = document.querySelector('#equipment-empty');
    const cards = [...grid.querySelectorAll('.equipment-card')];
    const reset = document.querySelector('#clear-equipment');

    function applyFilters() {
      const query = search.value.trim().toLowerCase();
      let visible = 0;
      for (const card of cards) {
        const matches = (!query || card.dataset.search.includes(query)) &&
          (service.value === 'All' || card.dataset.services.split('|').includes(service.value)) &&
          (category.value === 'All' || card.dataset.category === category.value);
        card.hidden = !matches;
        if (matches) visible++;
      }
      count.textContent = `${visible} platform${visible === 1 ? '' : 's'} shown`;
      empty.hidden = visible !== 0;
      reset.disabled = !search.value && service.value === 'All' && category.value === 'All';
    }

    search.addEventListener('input', applyFilters);
    service.addEventListener('change', applyFilters);
    category.addEventListener('change', applyFilters);
    resetEquipment = () => {
      search.value = '';
      service.value = 'All';
      category.value = 'All';
      applyFilters();
    };
    reset.addEventListener('click', () => {
      resetEquipment();
      search.focus();
    });
    search.closest('[data-enhance]').hidden = false;
    applyFilters();
  }

  function showLinkedRecord() {
    const target = linkedElement();
    if (!target) return;
    showServicePanel?.(target);
    if (!target.hasAttribute('data-record')) return;
    if (target.matches('.equipment-card[hidden]')) resetEquipment();
    if (target.matches('.timeline-item')) target.querySelector('details').open = true;
    target.scrollIntoView({ block: 'start' });
    target.focus({ preventScroll: true });
  }

  window.addEventListener('hashchange', showLinkedRecord);
  showLinkedRecord();

  const stages = document.querySelector('#career-steps');
  if (stages) {
    const copy = {
      school: 'A common place to begin is the current NDA & NA notification through UPSC. Read its stated eligibility requirements and dates carefully.',
      graduate: 'Explore the current CDS notification through UPSC as well as current service-specific officer-entry notices that match your qualifications.',
      official: 'Use official recruitment portals and the relevant notification. Confirm every requirement directly before investing time or submitting information.'
    };
    const buttons = [...stages.querySelectorAll('button[data-stage]')];
    const explainer = document.querySelector('#career-route-copy');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
        explainer.textContent = copy[button.dataset.stage];
      });
    }
    stages.closest('[data-enhance]').hidden = false;
  }
})();
