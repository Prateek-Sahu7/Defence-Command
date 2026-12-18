const fs = require('node:fs');
const path = require('node:path');
const data = require('../js/data.js');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const pages = {
  index: 'Home', forces: 'Forces', ranks: 'Ranks', equipment: 'Equipment',
  history: 'History', careers: 'Careers', about: 'About'
};
const assets = [
  'css/styles.css', 'js/data.js', 'js/shell.js', 'js/app.js',
  'assets/images/defence-command-hero.png'
];
const files = [...Object.keys(pages).map(page => page + '.html'), ...assets];
const aliases = Object.fromEntries(
  Object.keys(pages).filter(page => page !== 'index').map(page => ['/' + page, page + '.html'])
);
const services = Object.entries(data.services);
const careerSources = ['upsc', 'army', 'navy', 'iaf'];
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const slug = service => service.toLowerCase().replaceAll(' ', '-');
const number = i => String(i + 1).padStart(2, '0');

function brand() {
  return '<a class="brand" href="index.html" aria-label="Defence Command home"><span class="brand__mark" aria-hidden="true"></span><span>Defence Command</span></a>';
}

function header(active) {
  const links = Object.entries(pages).map(([page, label]) =>
    `<a href="${page}.html"${page === active ? ' aria-current="page"' : ''}>${label}</a>`
  ).join('\n          ');
  return `<header class="site-header">
      <div class="site-header__inner layout-container">
        ${brand()}
        <nav class="site-nav" id="site-nav" aria-label="Primary navigation">
          ${links}
        </nav>
        <div class="header-actions">
          <button class="icon-button global-search" type="button" aria-label="Search Defence Command" aria-haspopup="dialog" hidden><span aria-hidden="true">⌕</span></button>
          <button class="icon-button theme-toggle" type="button" aria-label="Dark theme" aria-pressed="false" hidden><span class="theme-icon" aria-hidden="true">◐</span></button>
          <button class="icon-button nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Open navigation" hidden><span aria-hidden="true">☰</span></button>
        </div>
      </div>
    </header>`;
}

function sourceLink(key, arrow = true) {
  const { title, url } = data.sources[key];
  if (new URL(url).protocol !== 'https:') throw new Error(`Insecure source URL for ${key}`);
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}${arrow ? ' <span aria-hidden="true">↗</span>' : ''}</a>`;
}

function footer() {
  return `<footer class="site-footer">
      <div class="layout-container">
        <div class="footer-grid">
          <div>${brand()}<p class="footer-lede">An educational frontend project for learning about India’s armed forces, public defence information and officer-career pathways.</p></div>
          <div><p class="footer-title">Explore</p><div class="footer-links"><a href="forces.html">Armed forces</a><a href="ranks.html">Rank explorer</a><a href="equipment.html">Equipment</a><a href="history.html">History</a></div></div>
          <div><p class="footer-title">Important</p><div class="footer-links"><a href="careers.html">Career pathways</a><a href="about.html">Project &amp; sources</a>${sourceLink('mod')}</div></div>
        </div>
        <div class="footer-bottom"><span>© Defence Command</span><span>Independent educational project · Unaffiliated with government or the armed forces</span></div>
      </div>
    </footer>
    <dialog class="modal" aria-labelledby="modal-title">
      <div class="modal__head">
        <div><p class="modal__eyebrow"></p><h2 id="modal-title"></h2></div>
        <button class="modal__close" type="button" aria-label="Close dialog">×</button>
      </div>
      <div class="modal__body"></div>
    </dialog>
    <div id="toast-root" role="status" aria-atomic="true"></div>`;
}

function home() {
  return `<div id="service-cards" class="service-cards">
        ${services.map(([key, item], i) => `<article class="service-card service-card--${slug(key)}">
          <span class="service-card__index">${number(i)}</span><span class="service-card__letter" aria-hidden="true">${escape(item.letter)}</span>
          <h3>${escape(item.title)}</h3><p>${escape(item.short)}</p>
          <div class="service-card__actions"><a class="card-link" href="forces.html?service=${encodeURIComponent(key)}#force-${slug(key)}" aria-label="Explore the ${escape(item.title)}">Explore</a>
          <button class="preference-button" type="button" data-interest="${escape(key)}" aria-pressed="false" aria-label="Save ${escape(item.title)} as your interest" data-enhance hidden>Save interest</button></div>
        </article>`).join('\n        ')}
      </div>`;
}

function servicePanels(prefix, render) {
  return `<div class="service-switch" data-service-switch role="group" aria-label="Choose a service">
        ${services.map(([key, item]) => `<a id="${prefix}-tab-${slug(key)}" href="#${prefix}-${slug(key)}" data-service="${escape(key)}">${escape(item.title)}</a>`).join('\n        ')}
      </div>
      ${services.map(([key, item]) => `<section class="service-panel" id="${prefix}-${slug(key)}" aria-labelledby="${prefix}-heading-${slug(key)}">
        ${render(key, item)}
      </section>`).join('\n      ')}`;
}

function forces() {
  return servicePanels('force', (key, item) => `<div class="force-detail">
          <div class="force-intro">
            <h2 id="force-heading-${slug(key)}">${escape(item.title)}</h2>
            <p>${escape(item.intro)}</p>
            <button class="text-button preference-button" type="button" data-interest="${escape(key)}" aria-pressed="false" data-enhance hidden>Save ${escape(item.title)} as my interest</button>
          </div>
          <div class="force-facts">${item.facts.map(([label, text]) => `<article class="force-fact"><span>${escape(label)}</span><p>${escape(text)}</p></article>`).join('')}</div>
        </div>`);
}

function details(label, title, eyebrow, body) {
  return `<details class="record-details" data-title="${escape(title)}" data-eyebrow="${escape(eyebrow)}">
            <summary aria-label="${escape(label)} for ${escape(title)}">${escape(label)}</summary>
            <div class="record-details__copy">${body}</div>
          </details>`;
}

function ranks() {
  return servicePanels('rank', (key, item) => `<div class="rank-heading"><h2 id="rank-heading-${slug(key)}">${escape(item.title)}</h2><p>Selected commissioned officer ranks, from senior to junior</p></div>
        <div class="rank-grid">
          ${data.ranks[key].map(([name, category], i) => `<article class="rank-card">
            <span class="rank-card__number" aria-hidden="true">${number(i)}</span><span class="rank-card__symbol" aria-hidden="true">✦</span>
            <h3>${escape(name)}</h3><p>${escape(category)}</p>
            ${details('Open note', name, `${item.title} · ${category}`, `<p>This card is a high-level learning reference in the <strong>${escape(item.title)}</strong> officer-rank hierarchy.</p><dl><dt>Scope</dt><dd>Rank names and relative hierarchy.</dd><dt>Note</dt><dd>Appointments, insignia, responsibilities and protocol can depend on service rules and context.</dd></dl>`)}
          </article>`).join('\n          ')}
        </div>`);
}

function equipment() {
  const categories = [...new Set(data.equipment.map(item => item.category))];
  return `<div class="catalogue-toolbar" data-enhance hidden>
          <label class="search-field">Search platforms<input id="equipment-search" type="search" placeholder="Name or category" autocomplete="off" /></label>
          <label class="select-field">Service<select id="equipment-service"><option value="All">All services</option>${services.map(([key]) => `<option>${escape(key)}</option>`).join('')}</select></label>
          <label class="select-field">Category<select id="equipment-category"><option value="All">All categories</option>${categories.map(name => `<option>${escape(name)}</option>`).join('')}</select></label>
        </div>
        <p id="equipment-count" class="result-count" role="status" data-enhance hidden></p>
        <div id="equipment-grid" class="equipment-grid">
          ${data.equipment.map((item, i) => `<article class="equipment-card" data-search="${escape([item.name, item.category, item.label, ...item.services].join(' ').toLowerCase())}" data-services="${escape(item.services.join('|'))}" data-category="${escape(item.category)}">
            <div class="equipment-card__visual" aria-hidden="true"><b>${escape(item.initial)}</b><span>${number(i)} / ${escape(item.category)}</span></div>
            <div class="equipment-card__tags">${item.services.map(tag => `<span class="tag">${escape(tag)}</span>`).join('')}</div>
            <h2>${escape(item.name)}</h2><p>${escape(item.label)}</p>
            ${details('View public overview', item.name, `${item.services.map(service => data.services[service].title).join(' · ')} · ${item.category}`, `<p>${escape(item.description)}</p><dl><dt>Type</dt><dd>${escape(item.label)}</dd><dt>Scope note</dt><dd>${escape(item.note)}</dd><dt>Learn more</dt><dd>${sourceLink('mod', false)}</dd></dl>`)}
          </article>`).join('\n          ')}
        </div>`;
}

function history() {
  return `<div id="timeline" class="timeline">
        ${data.timeline.map(item => `<article class="timeline-item">
          <span class="timeline-year">${escape(item.year)}</span>
          <details class="timeline-card" name="history">
            <summary class="timeline-trigger"><b>${escape(item.title)}</b><span aria-hidden="true">+</span></summary>
            <p class="timeline-copy">${escape(item.text)}</p>
          </details>
        </article>`).join('\n        ')}
      </div>`;
}

function careers() {
  return `<div id="career-grid" class="career-grid">
        ${data.careers.map((item, i) => `<article class="career-card">
          <span class="career-card__type">${number(i)} · ${escape(item.type)}</span>
          <h2>${escape(item.title)}</h2><p>${escape(item.text)}</p><span class="career-card__route">${escape(item.route)}</span>
          ${details('Open guidance', item.title, item.type, `<p>${escape(item.text)}</p><dl><dt>Typical route</dt><dd>${escape(item.route)}</dd><dt>Important</dt><dd>Check the applicable official notice for eligibility, dates, selection requirements and vacancies.</dd></dl><p>${sourceLink(item.source)}</p>`)}
        </article>`).join('\n        ')}
      </div>`;
}

function fillRegion(html, region, content) {
  const start = `<!-- GENERATED ${region} -->`;
  const end = `<!-- END ${region} -->`;
  const from = html.indexOf(start);
  const to = html.indexOf(end, from + start.length);
  if (from === -1 || to === -1) throw new Error(`Missing generated region ${region}`);
  return html.slice(0, from) + `${start}\n    ${content}\n    ${end}` + html.slice(to + end.length);
}

function renderPage(page, html) {
  let rendered = fillRegion(fillRegion(html, 'header', header(page)), 'footer', footer());
  const content = { index: home, forces, ranks, equipment, history, careers }[page];
  if (content) rendered = fillRegion(rendered, 'content', content());
  if (page === 'careers') rendered = fillRegion(rendered, 'sources', `<div>${careerSources.map(key => sourceLink(key)).join('')}</div>`);
  if (page === 'about') rendered = fillRegion(rendered, 'sources', `<ul>${['mod', ...careerSources].map(key => `<li>${sourceLink(key)}</li>`).join('')}</ul>`);
  return rendered;
}

function build(mode) {
  if (!['--write', '--check', '--build'].includes(mode)) throw new Error('Use --write, --check or --build');
  for (const page of Object.keys(pages)) {
    const name = page + '.html';
    const file = path.join(root, name);
    const html = fs.readFileSync(file, 'utf8');
    const rendered = renderPage(page, html);
    if (mode === '--write') fs.writeFileSync(file, rendered);
    else if (html !== rendered) throw new Error(`${name} is out of date. Run node scripts/site.cjs --write`);
  }
  if (mode === '--build') {
    fs.rmSync(output, { recursive: true, force: true });
    for (const file of files) {
      const destination = path.join(output, file);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(path.join(root, file), destination);
    }
    const redirects = Object.entries(aliases).map(([route, file]) => `${route} /${file} 200`).join('\n');
    fs.writeFileSync(path.join(output, '_redirects'), redirects + '\n');
  }
}

module.exports = { aliases, assets, build, files, output, pages };
if (require.main === module) build(process.argv[2]);
