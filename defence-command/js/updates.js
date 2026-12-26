(() => {
  'use strict';

  const model = window.DC_UPDATES;
  const snapshot = document.querySelector('#updates-data');
  if (!model || !snapshot) return;

  const list = document.querySelector('#updates-list');
  const empty = document.querySelector('#updates-empty');
  const noMatches = document.querySelector('#updates-no-matches');
  const label = document.querySelector('#updates-edition');
  const reviewed = document.querySelector('#updates-reviewed');
  const status = document.querySelector('#updates-status');
  const check = document.querySelector('#check-edition');

  const filters = document.querySelector('#updates-filters');
  const query = document.querySelector('#updates-query');
  const topic = document.querySelector('#updates-topic');
  const source = document.querySelector('#updates-source');
  const from = document.querySelector('#updates-from');
  const to = document.querySelector('#updates-to');
  const reset = document.querySelector('#updates-reset');
  const filterError = document.querySelector('#updates-filter-error');

  const results = document.querySelector('#updates-results');
  const resultsHeading = document.querySelector('#updates-results-heading');
  const pagination = document.querySelector('#updates-pagination');
  const previous = document.querySelector('#updates-prev');
  const next = document.querySelector('#updates-next');
  const pageLabel = document.querySelector('#updates-page');

  const chart = document.querySelector('#updates-chart');
  const chartDetails = document.querySelector('#updates-chart-details');
  const countRows = document.querySelector('#updates-count-rows');
  const chartEmpty = document.querySelector('#updates-chart-empty');

  const pageSize = 6;
  let edition = JSON.parse(snapshot.textContent);
  let page = 1;
  let pending = false;

  function element(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    return node;
  }

  function card(entry) {
    const publisher = model.publisherFor(entry);
    const article = element('article', 'update-card');
    article.id = entry.id;
    article.dataset.record = '';
    article.tabIndex = -1;
    const meta = element('div', 'update-card__meta');
    const time = element('time', '', model.publicationLabel(entry.publishedAt));
    time.dateTime = entry.publishedAt;
    meta.append(element('span', '', entry.topic), time);
    const title = element('h3', '', entry.title);
    title.id = entry.id + '-title';
    article.setAttribute('aria-labelledby', title.id);
    const link = element('a', 'card-link', publisher.linkText);
    link.href = entry.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${publisher.linkText} about ${entry.title}`);
    article.append(meta, title, element('p', 'update-card__summary', entry.summary),
      element('p', 'update-card__publisher', publisher.name), link);
    return article;
  }

  function filterEdition() {
    if (from.validity.badInput) return { entries: [], error: 'Enter a valid start date.' };
    if (to.validity.badInput) return { entries: [], error: 'Enter a valid end date.' };
    return model.filterEntries(edition, {
      query: query.value, topic: topic.value, source: source.value, from: from.value, to: to.value
    });
  }

  function updateTopicOptions() {
    const selected = topic.value;
    const names = new Set(model.topicCounts(edition.entries).map(item => item.topic));
    if (selected) names.add(selected);
    topic.replaceChildren(new Option('All topics', ''), ...Array.from(names).sort().map(name => new Option(name, name)));
    topic.value = selected;
  }

  function drawCounts(entries) {
    const counts = model.topicCounts(entries);
    const max = model.topicCounts(edition.entries)[0]?.count || 1;
    const bars = [];
    const rows = [];
    for (const { topic: name, count } of counts) {
      const barRow = element('li');
      const barLabel = element('span', 'dashboard-chart__label');
      barLabel.append(element('span', '', name), element('span', '', String(count)));
      const meter = element('meter', 'dashboard-chart__meter');
      meter.max = max;
      meter.value = count;
      barRow.append(barLabel, meter);
      bars.push(barRow);

      const tableRow = element('tr');
      const heading = element('th', '', name);
      heading.scope = 'row';
      tableRow.append(heading, element('td', '', String(count)));
      rows.push(tableRow);
    }
    chart.replaceChildren(...bars);
    countRows.replaceChildren(...rows);
    chart.hidden = chartDetails.hidden = !counts.length;
    chartEmpty.hidden = Boolean(counts.length);
  }

  function draw(targetId = '') {
    const { entries, error } = filterEdition();
    const lastPage = Math.max(1, Math.ceil(entries.length / pageSize));
    const targetIndex = targetId ? entries.findIndex(entry => entry.id === targetId) : -1;
    page = targetIndex >= 0 ? Math.floor(targetIndex / pageSize) + 1 : Math.max(1, Math.min(page, lastPage));
    const firstIndex = (page - 1) * pageSize;
    const visible = new Set(entries.slice(firstIndex, firstIndex + pageSize).map(entry => entry.id));
    for (const release of list.children) release.hidden = !visible.has(release.id);

    filterError.hidden = !error;
    filterError.textContent = error || '';
    [from, to].forEach(control => {
      if (error) control.setAttribute('aria-invalid', 'true');
      else control.removeAttribute('aria-invalid');
    });
    empty.hidden = edition.entries.length > 0;
    noMatches.hidden = Boolean(error || entries.length || !edition.entries.length);
    const first = firstIndex + 1;
    const range = visible.size === 1 ? first : `${first}–${firstIndex + visible.size}`;
    results.textContent = error ? '' : entries.length
      ? `Showing ${range} of ${entries.length} ${entries.length === 1 ? 'release' : 'releases'}`
      : '0 matching releases';
    reset.disabled = ![query, topic, source, from, to].some(control => control.value || control.validity.badInput);
    pagination.hidden = lastPage === 1;
    previous.disabled = page === 1;
    next.disabled = page === lastPage;
    pageLabel.textContent = `Page ${page} of ${lastPage}`;
    drawCounts(entries);
  }

  function filtersChanged() {
    page = 1;
    draw();
  }

  function revealLinkedRelease() {
    const id = location.hash.slice(1);
    if (!edition.entries.some(entry => entry.id === id)) return;
    if (!filterEdition().entries.some(entry => entry.id === id)) {
      filters.reset();
      updateTopicOptions();
    }
    draw(id);
  }

  function movePage(by) {
    page += by;
    draw();
    resultsHeading.focus();
  }

  source.replaceChildren(new Option('All sources', ''),
    ...Object.entries(model.publishers).map(([key, publisher]) => new Option(publisher.name, key)));
  updateTopicOptions();
  results.hidden = false;
  filters.hidden = false;
  filters.addEventListener('submit', event => event.preventDefault());
  query.addEventListener('input', filtersChanged);
  for (const control of [topic, source, from, to]) control.addEventListener('change', filtersChanged);
  reset.addEventListener('click', () => {
    filters.reset();
    updateTopicOptions();
    filtersChanged();
    query.focus();
  });
  previous.addEventListener('click', () => movePage(-1));
  next.addEventListener('click', () => movePage(1));
  window.addEventListener('hashchange', revealLinkedRelease);
  draw();
  revealLinkedRelease();

  function setEditionLabel() {
    const due = model.reviewDue(reviewed.dateTime);
    label.dataset.state = due ? 'stale' : 'ready';
    label.textContent = due ? 'Review due' : 'Reviewed edition';
    return due;
  }

  function message(state, text) {
    status.hidden = false;
    status.dataset.state = state;
    status.textContent = text;
  }

  function showEdition(candidate) {
    const focused = document.activeElement;
    const focusedCard = list.contains(focused) ? focused.closest('.update-card') : null;
    edition = candidate;
    list.replaceChildren(...edition.entries.map(card));
    updateTopicOptions();
    draw(focusedCard?.id);
    if (focusedCard) {
      const replacement = document.getElementById(focusedCard.id);
      if (replacement && !replacement.hidden) (focused.matches('a') ? replacement.querySelector('a') : replacement).focus();
      else check.focus();
    }
    reviewed.dateTime = edition.reviewedOn;
    reviewed.textContent = model.dateLabel(edition.reviewedOn);

    const due = setEditionLabel();
    if (!edition.entries.length) message('empty', 'This edition contains no selected releases.');
    else if (due) message('stale', 'Edition checked. Its editorial review is due.');
    else message('ready', 'You’re viewing the published Defence Command edition.');
  }

  if (setEditionLabel()) {
    message('stale', 'This edition is due for editorial review.');
  }
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

  check.hidden = false;
  status.hidden = false;
  check.addEventListener('click', async () => {
    if (pending) return;
    pending = true;
    check.setAttribute('aria-disabled', 'true');
    message('loading', 'Checking for a newer Defence Command edition…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch('updates.json', {
        cache: 'no-cache', credentials: 'same-origin', redirect: 'error', signal: controller.signal
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('The edition was unavailable');
      }
      const body = await response.text();
      if (body.length > 80_000) throw new Error('The edition was too large');
      const candidate = model.normalize(JSON.parse(body));
      if (candidate.reviewedOn < reviewed.dateTime) throw new Error('The available edition is older');

      showEdition(candidate);
    } catch {
      setEditionLabel();
      message('failure', 'The edition check failed. The displayed edition is still available.');
    } finally {
      clearTimeout(timeout);
      pending = false;
      check.removeAttribute('aria-disabled');
    }
  });
})();
