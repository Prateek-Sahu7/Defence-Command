const fs = require('node:fs');
const path = require('node:path');
const model = require('../js/updates-model.js');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const pages = { index: 'Home', updates: 'Updates', forces: 'Forces', ranks: 'Ranks', equipment: 'Equipment', history: 'History', careers: 'Careers', about: 'About' };
const assets = [
  'css/styles.css', 'js/data.js', 'js/shell.js', 'js/app.js', 'js/reference-model.js', 'js/reference-tools.js',
  'js/eligibility-common.js', 'js/nda-eligibility.js', 'js/cds-eligibility.js', 'js/eligibility.js',
  'js/updates-model.js', 'js/updates.js', 'updates.json', 'robots.txt', 'sitemap.xml', '_headers',
  'assets/fonts/dm-sans-latin.woff2', 'assets/fonts/lora-italic-latin.woff2',
  'assets/images/defence-command-icon.png', 'assets/images/rank-state-emblem.webp',
  'assets/images/defence-command-hero.jpg', ...[800,1120,1440].map(w => `assets/images/defence-command-hero-${w}.webp`),
  ...[540,800,1120].map(w => `assets/images/defence-command-hero-mobile-${w}.webp`)
];
const files = [...Object.keys(pages).map(page => page + '.html'), ...assets];
const aliases = Object.fromEntries(Object.keys(pages).filter(page => page !== 'index').map(page => ['/' + page, page + '.html']));
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c');
function fillRegion(html, region, content) {
  const start = `<!-- GENERATED ${region} -->`, end = `<!-- END ${region} -->`;
  const from = html.indexOf(start), to = html.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw new Error(`Missing generated region ${region}`);
  return html.slice(0, from) + `${start}\n    ${content}\n    ${end}` + html.slice(to + end.length);
}
function updateCard(entry) {
  const pub = model.publisherFor(entry);
  return `<article class="update-card" id="${escape(entry.id)}" aria-labelledby="${escape(entry.id)}-title" data-record tabindex="-1">
          <div class="update-card__meta"><span>${escape(entry.topic)}</span><time datetime="${escape(entry.publishedAt)}">${escape(model.publicationLabel(entry.publishedAt))}</time></div>
          <h3 id="${escape(entry.id)}-title">${escape(entry.title)}</h3>
          <p class="update-card__summary">${escape(entry.summary)}</p>
          <p class="update-card__publisher">${escape(pub.name)}</p>
          <a class="card-link" href="${escape(entry.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(pub.linkText + ' about ' + entry.title)}">${escape(pub.linkText)}</a>
        </article>`;
}
function renderUpdates(html, edition) {
  const entries = edition.entries, counts = model.topicCounts(entries), max = Math.max(1, ...counts.map(c => c.count));
  html = fillRegion(html, 'edition', 'Editorial digest');
  html = fillRegion(html, 'reviewed', `<time id="updates-reviewed" datetime="${edition.reviewedOn}">${escape(model.dateLabel(edition.reviewedOn))}</time>`);
  html = fillRegion(html, 'content', `<div id="updates-list" class="updates-grid">${entries.length ? '\n        ' + entries.map(updateCard).join('\n        ') + '\n        ' : ''}</div>
        <p id="updates-empty" class="empty-state"${entries.length ? ' hidden' : ''}>This edition contains no selected releases.</p>
        <script id="updates-data" type="application/json">${safeJson(edition)}</script>`);
  return fillRegion(html, 'topics', `<ul id="updates-chart" class="dashboard-chart" aria-hidden="true">${counts.map(({topic,count}) => `\n        <li><span class="dashboard-chart__label"><span>${escape(topic)}</span><span>${count}</span></span><meter class="dashboard-chart__meter" max="${max}" value="${count}"></meter></li>`).join('')}
        </ul>
        <details id="updates-chart-details" class="dashboard-counts">
          <summary>View counts table</summary>
          <table><caption>Selected releases by topic</caption>
            <thead><tr><th scope="col">Topic</th><th scope="col">Releases</th></tr></thead>
            <tbody id="updates-count-rows">${counts.map(({topic,count}) => `<tr><th scope="row">${escape(topic)}</th><td>${count}</td></tr>`).join('')}</tbody>
          </table>
        </details>
        <p id="updates-chart-empty" class="dashboard-chart-empty"${counts.length ? ' hidden' : ''}>No releases to chart.</p>`);
}
function renderPage(page, html, edition) {
  if (page === 'updates') return renderUpdates(html, edition);
  if (page === 'index') return fillRegion(html, 'updates', `<div class="updates-grid">${edition.entries.slice(0,3).map(updateCard).join('\n        ')}</div>`);
  return html;
}
function build(mode) {
  if (!['--write', '--check', '--build'].includes(mode)) throw new Error('Use --write, --check or --build');
  const edition = model.normalize(JSON.parse(fs.readFileSync(path.join(root, 'updates.json'), 'utf8')));
  for (const page of Object.keys(pages)) {
    const file = path.join(root, page + '.html');
    const html = fs.readFileSync(file, 'utf8'), rendered = renderPage(page, html, edition);
    if (mode === '--write') fs.writeFileSync(file, rendered);
    else if (html !== rendered) throw new Error(`${page}.html is out of date. Run node scripts/site.cjs --write`);
  }
  for (const file of files) if (!fs.statSync(path.join(root, file)).isFile()) throw new Error(`Missing public file: ${file}`);
  if (mode === '--build') {
    fs.rmSync(output, { recursive: true, force: true });
    for (const file of files) {
      const destination = path.join(output, file);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(path.join(root, file), destination);
    }
    fs.writeFileSync(path.join(output, '_redirects'), Object.entries(aliases).map(([route,file]) => `${route} /${file} 200`).join('\n')+'\n');
  }
}
module.exports = { aliases, assets, build, files, output, pages };
if (require.main === module) build(process.argv[2]);
