// src/miniExpress.js

const http = require('http');

/**
 * Helper to normalize path so `/foo/` and `/foo` are considered the same
 * @param {string} path
 * @returns {string}
 */
function normalizePath(path) {
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }

  return path.toLowerCase();
}

function miniExpress() {
  const middlewares = []; // Array<(req, res, next) => {...}>
  const routes = {
    GET: [],
    POST: [],
  };

  // The router is the final middleware that processes matched routes.
  function router(req, res, next) {
    const method = req.method;
    const url = new URL(req.url, 'http://localhost');
    const pathname = normalizePath(url.pathname);

    const methodRoutes = routes[method] || [];
    const route = methodRoutes.find((r) => r.path === pathname);

    if (!route) {
      if (!res.headersSent) {
        res.statusCode = 404;
        res.end('Not Found');
      }
      return;
    }

    try {
      route.handler(req, res);
    } catch (err) {
      next(err);
    }
  }

  // The main app function that the http server calls for each request.
  const app = (req, res) => {
    // builds a stack of all middlewares and final router
    const stack = [...middlewares, router];
    let index = 0;

    // finds the next middleware in the stack and execute it
    function next(err) {
      if (index >= stack.length) {
        if (err && !res.headersSent) {
          res.statusCode = 500;
          res.end('Internal Server Error');
        }
        return;
      }

      const layer = stack[index++];

      let called = false;

      function guardedNext(err) {
        if (called) {
          console.warn('next() called multiple times');
          return;
        }

        called = true;
        next(err);
      }

      try {
        layer(req, res, guardedNext);
      } catch (err) {
        guardedNext(err);
      }
    }

    next();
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

  app.use = (handler) => {
    middlewares.push(handler);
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
