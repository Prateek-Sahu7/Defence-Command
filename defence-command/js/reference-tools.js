(() => {
  'use strict';

  const comparison = document.querySelector('#equipment-comparison');
  if (comparison) {
    const entries = JSON.parse(document.querySelector('#comparison-data').textContent);
    const byId = new Map(entries.map(entry => [entry.id, entry]));
    const controls = [...comparison.querySelectorAll('select[data-compare-slot]')];
    const status = comparison.querySelector('#comparison-status');
    const table = comparison.querySelector('#comparison-table');
    const wrap = comparison.querySelector('#comparison-wrap');
    const clear = comparison.querySelector('#comparison-clear');
    const fields = [
      ['Platform type', entry => entry.type],
      ['Service association', entry => entry.services.join(', ')],
      ['Public role', entry => entry.role],
      ['Official reference', entry => entry.source]
    ];

    function row(label, values, headings = false) {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = headings ? 'col' : 'row';
      th.textContent = label;
      tr.append(th);
      for (const value of values) {
        const cell = document.createElement(headings ? 'th' : 'td');
        if (headings) cell.scope = 'col';
        if (typeof value === 'string') {
          cell.textContent = value;
        } else {
          const anchor = document.createElement('a');
          anchor.href = value.url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.textContent = value.title;
          cell.append(anchor);
        }
        tr.append(cell);
      }
      return tr;
    }

    function render() {
      const ids = controls.map(control => control.value).filter(value => byId.has(value));
      const selected = [...new Set(ids)].map(id => byId.get(id));
      for (const control of controls) {
        for (const option of control.options) {
          option.disabled = Boolean(option.value && option.value !== control.value && ids.includes(option.value));
        }
      }
      clear.disabled = selected.length === 0;
      wrap.hidden = selected.length < 2;
      if (selected.length < 2) {
        status.textContent = selected.length === 1 ? 'Choose one more platform to start comparing.' : 'Choose two or three platforms to compare.';
        return;
      }

      status.textContent = `Comparing ${selected.length} platforms.`;
      table.tHead.replaceChildren(row('Attribute', selected.map(entry => entry.name), true));
      table.tBodies[0].replaceChildren(...fields.map(([label, read]) => row(label, selected.map(read))));
    }

    for (const control of controls) control.addEventListener('change', render);
    wrap.addEventListener('keydown', event => {
      if (event.target !== wrap || event.altKey || event.ctrlKey || event.metaKey ||
          (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') ||
          wrap.scrollWidth <= wrap.clientWidth) return;

      event.preventDefault();
      wrap.scrollLeft += event.key === 'ArrowRight' ? 48 : -48;
    });
    clear.addEventListener('click', () => {
      controls.forEach(control => { control.value = ''; });
      render();
      controls[0].focus();
    });
    comparison.hidden = false;
    render();
  }

  const form = document.querySelector('#notice-filters');
  const model = window.DC_REFERENCE;
  if (!form || !model) return;

  const cards = [...document.querySelectorAll('.career-notice')];
  const service = document.querySelector('#notice-service');
  const route = document.querySelector('#notice-route');
  const state = document.querySelector('#notice-state');
  const count = document.querySelector('#notice-count');
  const empty = document.querySelector('#notice-empty');
  const reset = document.querySelector('#notice-clear');

  function filterNotices() {
    let visible = 0;
    for (const card of cards) {
      const code = model.noticeState(card.dataset);
      const badge = card.querySelector('.notice-state');
      badge.textContent = model.noticeStates[code];
      badge.dataset.state = code;
      badge.hidden = false;

      const matches = (!service.value || service.value === card.dataset.service) &&
        (!route.value || route.value === card.dataset.route) &&
        (!state.value || state.value === code);
      card.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = `${visible} ${visible === 1 ? 'notice' : 'notices'}`;
    empty.hidden = visible !== 0;
    reset.disabled = !service.value && !route.value && !state.value;
  }

  function revealLinkedNotice() {
    const target = cards.find(card => `#${card.id}` === location.hash);
    if (!target || !target.hidden) return;
    form.reset();
    filterNotices();
  }

  form.addEventListener('submit', event => event.preventDefault());
  for (const control of [service, route, state]) control.addEventListener('change', filterNotices);
  reset.addEventListener('click', () => {
    form.reset();
    filterNotices();
    service.focus();
  });
  form.hidden = false;
  count.hidden = false;
  filterNotices();
  revealLinkedNotice();
  window.addEventListener('hashchange', revealLinkedNotice);
  window.addEventListener('pageshow', () => {
    filterNotices();
    revealLinkedNotice();
  });
})();
