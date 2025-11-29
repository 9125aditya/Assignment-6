// server.js
const http = require('http');
const path = require('path');
const fs = require('fs').promises; // use promises API
const PORT = process.env.PORT || 3000;

// map routes -> file paths
const routes = {
  '/': 'home.html',
  '/home': 'home.html',
  '/about': 'about.html',
  '/contact': 'contact.html',
  '/services': 'services.html'
};

// utility to get content-type by extension
function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=UTF-8';
    case '.css': return 'text/css; charset=UTF-8';
    case '.js': return 'text/javascript; charset=UTF-8';
    case '.json': return 'application/json; charset=UTF-8';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.svg': return 'image/svg+xml';
    default: return 'application/octet-stream';
  }
}

// async function to serve a static file
async function serveFile(res, filePath, statusCode = 200) {
  try {
    const data = await fs.readFile(filePath);
    res.writeHead(statusCode, { 'Content-Type': getContentType(filePath) });
    res.end(data);
  } catch (err) {
    // if reading file fails, return 500
    console.error('Error reading file', filePath, err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('500 - Internal Server Error');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = decodeURIComponent(url.pathname);

    // Serve CSS or other static assets under /public
    if (pathname.startsWith('/public/')) {
      const safePath = path.join(__dirname, pathname); // e.g. /public/styles.css
      // basic path traversal protection
      if (!safePath.startsWith(path.join(__dirname, 'public'))) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end('403 - Forbidden');
        return;
      }
      await serveFile(res, safePath, 200);
      return;
    }

    // Route to HTML pages
    if (Object.prototype.hasOwnProperty.call(routes, pathname)) {
      const pageFile = path.join(__dirname, 'pages', routes[pathname]);
      await serveFile(res, pageFile, 200);
      return;
    }

    // If method is GET and route is unknown -> 404 page
    if (req.method === 'GET') {
      const page404 = path.join(__dirname, 'pages', '404.html');
      await serveFile(res, page404, 404);
      return;
    }

    // For other methods not implemented
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=UTF-8', 'Allow': 'GET' });
    res.end('405 - Method Not Allowed. Allowed: GET');
  } catch (err) {
    console.error('Unhandled error:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('500 - Internal Server Error');
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
