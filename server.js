// /server.js

const miniExpress = require('./src/miniExpress');

const app = miniExpress();

const PORT = 13099;

app.listen(PORT, () => {
  console.log(`Listening on ${PORT}`);
});
