const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { aliases, build, files, output } = require('./site.cjs');

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8'
};
const routes = new Map([
  ['/', 'index.html'], ...Object.entries(aliases), ...files.map(file => ['/' + file, file])
]);

function preview(port = 8000) {
  build('--build');
  return http.createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const file = routes.get(url.pathname);
    if (!file) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] });
    fs.createReadStream(path.join(output, file)).pipe(response);
  }).listen(port, '127.0.0.1');
}

module.exports = { preview };
if (require.main === module) {
  const server = preview(Number(process.argv[2] || 8000));
  server.on('listening', () => console.log(`Defence Command preview at http://127.0.0.1:${server.address().port}/`));
}
