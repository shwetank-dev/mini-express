// /server.js

const miniExpress = require('./src/miniExpress');

const app = miniExpress();

app.get('/', (req, res) => {
  res.end('Home');
});

app.get('/users', (req, res) => {
  res.end('Users');
});

const PORT = 13099;

app.listen(PORT, () => {
  console.log(`Listening on ${PORT}`);
});
