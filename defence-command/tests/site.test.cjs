const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const test = require('node:test');
const { aliases, build, files, output, pages } = require('../scripts/site.cjs');
const { preview } = require('../scripts/preview.cjs');
const data = require('../js/data.js');
const model = require('../js/updates-model.js');
const raw = require('../updates.json');
const edition = model.normalize(raw);
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const html = read('updates.html');

test('all eight pages are built with a complete navigation and static content', () => {
  assert.doesNotThrow(() => build('--check'));
  const content = { index: /class="service-card service-card--navy"/, updates: /id="updates-list"/, forces: /id="force-navy"/, ranks: /Air Chief Marshal/, equipment: /Tejas/, history: /Kargil conflict/, careers: /AFCAT/, about: /official sources/i };
  for (const page of Object.keys(pages)) {
    const text = read(page + '.html');
    assert.match(text, content[page], page);
    const route = page === 'index' ? '/' : '/' + page;
    assert.ok(text.includes(`aria-current='page' href='${route}'`));
    assert.match(text, /href="#main-content"/);
    assert.equal([...text.matchAll(/aria-current=['"]page['"]/g)].length, 1);
    for (const [, target] of text.matchAll(/(?:href|src)=['"]([\w/.\-]+\.(?:css|js|png|jpg|webp))['"]/g)) assert.ok(files.includes(target), `${page}: ${target}`);
    for (const alias of Object.keys(aliases)) assert.ok(text.includes(`href='${alias}'`), `${page}: ${alias}`);
  }
});
test('careers and About publish central official source links', () => {
  for (const page of ['careers.html', 'about.html']) for (const name of ['upsc','army','navy','iaf']) assert.ok(read(page).includes(data.sources[name].url), `${page}: ${name}`);
  for (const entry of data.careers) assert.equal(new URL(data.sources[entry.source].url).protocol, 'https:');
});
test('published edition retains all current release records and dates', () => {
  assert.ok(edition.entries.length >= 43); assert.ok(edition.reviewedOn >= '2026-12-25');
  const snapshot = JSON.parse(html.match(/<script id="updates-data" type="application\/json">(.*?)<\/script>/s)[1]);
  assert.deepEqual(snapshot, edition);
  assert.equal(new Set(edition.entries.map(e => e.id)).size, edition.entries.length);
  for (const entry of edition.entries) assert.ok(html.includes(`id="${entry.id}"`));
  for (const id of ['pib-2355199','pib-2354500','pib-2354123']) assert.ok(edition.entries.some(e => e.id === id), id);
});
test('homepage highlights the three latest updates', () => {
  const section = read('index.html').split('<!-- GENERATED updates -->')[1].split('<!-- END updates -->')[0];
  assert.deepEqual([...section.matchAll(/class="update-card" id="([^"]+)"/g)].map(m => m[1]), edition.entries.slice(0,3).map(e=>e.id));
});
test('update filters and counts work on all source types', () => {
  assert.equal(model.filterEntries(edition).entries.length,edition.entries.length);
  assert.ok(model.filterEntries(edition,{query:'Garud'}).entries.some(e=>e.id==='pib-2354500'));
  assert.ok(model.filterEntries(edition,{from:'2026-12-25',to:'2026-12-24'}).error);
  for (const key of ['pib-mod','indian-army']) assert.ok(model.filterEntries(edition,{source:key}).entries.length);
  assert.equal(model.topicCounts(edition.entries).reduce((a,b)=>a+b.count,0),edition.entries.length);
});
test('only intended public files are emitted and all route aliases are valid', () => {
  build('--build');
  const published = fs.readdirSync(output,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(output,path.join(e.parentPath,e.name)));
  assert.deepEqual(published.sort(), [...files,'_redirects'].sort());
  assert.deepEqual(read('dist/_redirects').trim().split('\n'),Object.entries(aliases).map(([r,f])=>`${r} /${f} 200`));
});
test('preview serves all pages and public assets with correct status and JSON edition', async () => {
  const server = preview(0); await once(server,'listening');
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const route of ['/',...Object.keys(aliases),...files.map(f=>'/'+f).filter(f=>f!=='/_headers')]) {
      const response = await fetch(base+route); assert.equal(response.status,200,route); await response.arrayBuffer();
    }
    assert.deepEqual(await (await fetch(base+'/updates.json')).json(),raw);
    assert.equal((await fetch(base+'/not-a-page')).status,404);
  } finally { await new Promise(resolve=>server.close(resolve)); }
});
