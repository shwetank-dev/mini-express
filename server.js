// server.js

// -----------------------------------------------------------------------------
// 1. Application Setup
// -----------------------------------------------------------------------------
const miniExpress = require('./src/miniExpress');
const app = miniExpress();
const PORT = 3000;

// -----------------------------------------------------------------------------
// 2. Regular Middleware (will run on every request)
// -----------------------------------------------------------------------------
// Logger middleware
app.use((req, res, next) => {
  console.log(`Request received: ${req.method} ${req.url}`);
  next();
});

// Example of a middleware that ends the request early
app.use((req, res, next) => {
  if (req.url === '/forbidden') {
    res.statusCode = 403;
    return res.end('Forbidden by middleware');
  }
  next();
});

// -----------------------------------------------------------------------------
// 3. Routes
// -----------------------------------------------------------------------------
// A) Basic successful route
app.get('/', (req, res) => {
  res.end('Hello from miniExpress!');
});

// B) Route that causes a synchronous error
app.get('/sync-error', (req, res) => {
  throw new Error('This is a synchronous error!');
});

// C) Route that causes an asynchronous error (Promise rejection)
app.get('/async-error', async (req, res) => {
  // A `throw` inside an async function is automatically converted
  // to a rejected promise, which your framework's dispatch function
  // should handle.
  throw new Error('This is an asynchronous error from a rejected promise!');
});

// D) Route that will crash the server
app.get('/fatal-error', (req, res) => {
  console.log(
    'Setting up a fatal error that will occur outside the request cycle...',
  );

  res.end('Response sent, but the server will crash shortly...');

  setTimeout(() => {
    // This error is uncatchable by the route's promise or try/catch block
    // and will crash the Node.js process.
    throw new Error('This fatal error will stop the server!');
  }, 500);
});

// -----------------------------------------------------------------------------
// 4. Error-Handling Middleware (MUST be last, after all routes)
// This middleware has a special signature with 4 arguments (err, req, res, next).
// It will ONLY run when `next(err)` is called from a previous middleware or route.
// -----------------------------------------------------------------------------
app.use((err, req, res, next) => {
  console.error('--- An error was caught by the error-handling middleware ---');
  console.error(err.stack);
  console.error('-----------------------------------------------------------');

  if (!res.headersSent) {
    res.statusCode = 500;
    res.end('Internal Server Error: Something went wrong!');
  }
});

// -----------------------------------------------------------------------------
// 5. Start the Server
// -----------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Try visiting the following paths:');
  console.log(`  - http://localhost:${PORT}/            (Success)`);
  console.log(
    `  - http://localhost:${PORT}/forbidden   (Blocked by middleware)`,
  );
  console.log(
    `  - http://localhost:${PORT}/sync-error  (Handled by error middleware)`,
  );
  console.log(
    `  - http://localhost:${PORT}/async-error (Handled by error middleware)`,
  );
  console.log(
    `  - http://localhost:${PORT}/fatal-error (Will crash the server process)`,
  );
});
