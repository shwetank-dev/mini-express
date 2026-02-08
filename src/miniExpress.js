// src/miniExpress.js

const http = require('http');

function miniExpress() {
  const app = (_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Hello World');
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
