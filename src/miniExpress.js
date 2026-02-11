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

/**
 * Safely executes a handler (middleware or route), catching both
 * synchronous errors and promise rejections.
 * @param {Function} handler - The function to execute.
 * @param {Function} next - The next function in the chain.
 * @param {Array} args - Arguments to pass to the handler.
 */
function dispatch(handler, next, ...args) {
  try {
    const result = handler(...args, next);
    // If handler returns a promise, catch its potential rejection
    if (result && typeof result.catch === 'function') {
      result.catch(next);
    }
  } catch (err) {
    // Catch synchronous errors thrown by the handler
    next(err);
  }
}

function miniExpress() {
  const regularMiddlewares = []; // Array<(req, res, next) => {...}>
  const errorHandlers = [];
  const routes = {
    GET: [],
    POST: [],
  };

  /**
   * - Finds and executes the route handler
   * - Its the final function in the middleware stack
   * @param {*} req
   * @param {*} res
   * @param {*} next
   * @returns
   */
  function router(req, res, next) {
    const method = req.method;
    const url = new URL(req.url, 'http://localhost');
    const pathname = normalizePath(url.pathname);

    const methodRoutes = routes[method] || [];
    const route = methodRoutes.find((r) => r.path === pathname);

    if (!route) {
      return next();
    }

    dispatch(route.handler, next, req, res, next);
  }

  /**
   * Passes (req, res) through all middlewares and racks
   * @param {*} req
   * @param {*} res
   */
  const app = (req, res) => {
    // builds a stack of all middlewares and final router
    const stack = [...regularMiddlewares, router, ...errorHandlers];
    let index = 0;

    // finds the next middleware in the stack and execute it
    function next(err) {
      // If the stack is over, throw error and return
      if (index >= stack.length) {
        if (res.writableEnded) return;

        if (err) {
          res.statusCode = 500;
          res.end('Internal Server Error');
        } else {
          res.statusCode = 400;
          res.end('Not Found');
        }

        return;
      }

      // Find the next middleware
      const layer = stack[index++];

      // Flag for preventing double next()
      let called = false;
      function guardedNext(err) {
        if (called) {
          console.warn('next() called multiple times');
          return;
        }
        called = true;
        next(err);
      }

      if (err) {
        // if err
        if (layer.length === 4) {
          // call the error handler
          console.log(err);
          dispatch(layer, guardedNext, err, req, res, guardedNext);
        } else {
          // skip the regular middleware
          guardedNext(err);
        }
      } else {
        // else if no err
        if (layer.length < 4) {
          // call the regular middleware
          dispatch(layer, guardedNext, req, res, guardedNext);
        } else {
          // skip the error middleware
          guardedNext();
        }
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
    if (handler.length === 4) {
      errorHandlers.push(handler);
    } else {
      regularMiddlewares.push(handler);
    }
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
