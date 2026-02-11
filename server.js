// server.js

// -----------------------------------------------------------------------------
// 1. Application Setup
// -----------------------------------------------------------------------------
const miniExpress = require('./src/miniExpress');
const app = miniExpress();
const PORT = 3000;

// -----------------------------------------------------------------------------
// 2. Middleware
// -----------------------------------------------------------------------------
// Logger middleware (runs on every request)
app.use((req, res, next) => {
  console.log(`Request received: ${req.method} ${req.url}`);
  next();
});

// -----------------------------------------------------------------------------
// 3. Stage 5 Feature-Testing Routes
// -----------------------------------------------------------------------------
// A) Basic static route
app.get('/', (req, res) => {
  res.send('<h1>Welcome to Stage 5!</h1><p>Try the new dynamic routes.</p>');
});

// B) Route with a single dynamic parameter (req.params)
app.get('/users/:id', (req, res) => {
  res.json({
    message: 'User profile requested',
    userId: req.params.id,
  });
});

// C) Route with multiple dynamic parameters
app.get('/users/:userId/books/:bookId', (req, res) => {
  // Using .send() with an object should automatically trigger .json()
  res.send({
    message: 'Specific book for a user requested',
    userId: req.params.userId,
    bookId: req.params.bookId,
  });
});

// D) Route to test query parameters (req.query)
app.get('/search', (req, res) => {
  res.json({
    message: 'Search results',
    query: req.query, // Echo back the parsed query object
    searchTerm: req.query.q || 'No search term provided',
  });
});

// E) Route to test res.status() and chaining
app.get('/unauthorized', (req, res) => {
  res.status(401).send('You are not authorized to see this.');
});

// F) Example POST route to ensure different methods still work
app.post('/api/data', (req, res) => {
  // NOTE: This assumes you have body-parsing middleware if you want to see req.body.
  // For now, it just confirms the POST route is matched.
  res.status(201).json({ status: 'Created', message: 'Data received' });
});

// G) Route to test synchronous errors (still important!)
app.get('/sync-error', (req, res) => {
  throw new Error('This is a synchronous error!');
});

// -----------------------------------------------------------------------------
// 4.Error-Handling Middleware (must be last)
// -----------------------------------------------------------------------------
app.use((err, req, res, next) => {
  console.error('--- Error caught by error-handling middleware ---');
  console.error(err.stack);
  console.error('----------------------------------------------------');

  if (!res.headersSent) {
    // Use the new helpers in the error handler!
    res.status(500).send('Internal Server Error: Something went wrong!');
  }
});

// -----------------------------------------------------------------------------
// 5. Start the Server
// -----------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('\nTry visiting the following paths in your browser:');
  console.log(
    `  - http://localhost:${PORT}/                            (Static route)`,
  );
  console.log(
    `  - http://localhost:${PORT}/users/42                    (Single parameter)`,
  );
  console.log(
    `  - http://localhost:${PORT}/users/jsmith/books/123-abc  (Multiple parameters)`,
  );
  console.log(
    `  - http://localhost:${PORT}/search?q=express&sort=asc   (Query parameters)`,
  );
  console.log(
    `  - http://localhost:${PORT}/unauthorized                 (res.status() test)`,
  );
  console.log(
    `  - http://localhost:${PORT}/sync-error                  (Error handling test)`,
  );
  console.log('\nUse a tool like Postman or curl to test the POST route:');
  console.log('  - POST http://localhost:3000/api/data');
});
