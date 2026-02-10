const miniExpress = require('./src/miniExpress');

const app = miniExpress();

// Logger middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Blocking middleware
app.use((req, res, next) => {
  if (req.url === '/forbidden') {
    res.statusCode = 403;
    return res.end('Forbidden');
  }

  next();
});

app.get('/', (req, res) => {
  res.end('Hello from miniExpress!');
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
