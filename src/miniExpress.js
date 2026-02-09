// src/miniExpress.js

const http = require('http');

/**
 * Helper to normalize path st `/foo/` and `/foo` are considered same
 * @param {*} path
 * @returns
 */
function normalizePath(path) {
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }

  return path.toLowerCase();
}

function miniExpress() {
  const routes = {
    GET: [],
    POST: [],
  };

  // This app function is the actual request handler callback
  const app = (req, res) => {
    const method = req.method;
    const url = new URL(req.url, 'http://localhost');
    const pathname = normalizePath(url.pathname);

    const methodRoutes = routes[method] || [];

    const route = methodRoutes.find((r) => r.path === pathname);

    if (!route) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }

    try {
      route.handler(req, res);
    } catch (err) {
      res.statusCode = 500;
      res.end('Internal Error');
    }
  };

  app.get = (path, handler) => {
    routes.GET.push({
      path: normalizePath(path),
      handler,
    });
  };

  app.post = (path, handler) => {
    routes.POST.push({
      path: normalizePath(path),
      handler,
    });
  };

  app.listen = function (port, callback) {
    const server = http.createServer(app);

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use.`);
        process.exit(1);
      }

      throw err;
    });

    server.listen(port, callback);
  };

  return app;
}

module.exports = miniExpress;
