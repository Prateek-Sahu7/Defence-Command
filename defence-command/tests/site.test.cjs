const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { aliases, build, files, output, pages } = require('../scripts/site.cjs');
const data = require('../js/data.js');

function read(name) {
  return fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
}

test('all seven pages have current, pre-rendered navigation and content', () => {
  assert.doesNotThrow(() => build('--check'));

  const staticContent = {
    index: /class="service-card service-card--navy"/,
    forces: /id="force-navy"[\s\S]*The Indian Navy is the maritime component/,
    ranks: /<h3>Air Chief Marshal<\/h3>/,
    equipment: /<h2>Tejas<\/h2>/,
    history: /<summary class="timeline-trigger"><b>Kargil conflict/,
    careers: /<h2>AFCAT<\/h2>/,
    about: /<h2>Where to continue learning<\/h2>/
  };
  for (const page of Object.keys(pages)) {
    const html = read(page + '.html');
    assert.match(html, staticContent[page], page);
    assert.match(html, new RegExp(`href="${page}\\.html" aria-current="page"`));
    assert.match(html, /href="#main-content"/);
    assert.equal([...html.matchAll(/aria-current="page"/g)].length, 1);
    for (const [, target] of html.matchAll(/(?:href|src)="([\w/.\-]+\.html|[\w/.\-]+\.(?:css|js))(?:[?#][^"]*)?"/g)) {
      assert.ok(files.includes(target), `${page} references ${target}`);
    }
  }
});

test('careers and About publish the central official source links', () => {
  for (const page of ['careers.html', 'about.html']) {
    const html = read(page);
    for (const name of ['upsc', 'army', 'navy', 'iaf']) {
      assert.ok(html.includes(`href="${data.sources[name].url}"`), name);
    }
    assert.doesNotMatch(html, /cdac\.in/);
  }
  for (const entry of data.careers) {
    assert.equal(new URL(data.sources[entry.source].url).protocol, 'https:');
  }
});

test('build includes only allowed files and rewrites the deployed route aliases', () => {
  build('--build');
  const published = fs.readdirSync(output, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(output, path.join(entry.parentPath, entry.name)));
  assert.deepEqual(published.sort(), [...files, '_redirects'].sort());
  const redirects = fs.readFileSync(path.join(output, '_redirects'), 'utf8').trim().split('\n');
  assert.deepEqual(redirects, Object.entries(aliases).map(([route, file]) => `${route} /${file} 200`));
});
