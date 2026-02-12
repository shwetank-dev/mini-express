## `miniExpress`

- This is a from-scratch implementation of the core features of express framework.
- The goal is to gain low level understanding of express's internal architecture so that I can use it confidently for future projects.
- See the [detailed stage-by-stage notes](./NOTES.md) for an in-depth notes into the development process and key findings about the Express framework.

## To Use

- To create a new application instance, require `miniExpress` into your project file.
- This project was developed using node version `22.12.0`

```javascript
const miniExpress = require('./src/miniExpress');
const app = miniExpress();
```

## Features Included

- **Core Server Functionality**: An `app.listen()` method that initializes a Node.js HTTP server.

- **Routing System**:
    - HTTP verb-based routing (`app.get()`, `app.post()`, etc.).
    - Dynamic route matching with named parameters (e.g., `/users/:id`).
    - Automatic parsing of URL query strings (`req.query`).

- **Middleware Pipeline**:
    - Support for application-level middleware via `app.use()`.
    - Sequential, chainable execution controlled by the `next()` function.

- **Robust Error Handling**:
    - A centralized error-handling system using special four-argument middleware.
    - Automatic capture of both synchronous and asynchronous (Promise-based) errors from route handlers.

- **Request & Response Helpers**:
    - Enhanced `res` object with convenience methods like `res.status()`, `res.json()`, and `res.send()`.
    - Enhanced `req` object populated with `req.params` and `req.query`.

## AI Use Disclosure

- Heavy discussion with AI for both code, theory and roadmap.
- 0% Vibe Coding for the framework.
- 100% Vibe Coding for `./server.js` to test the framework.
- Light Use of AI in editing / polishing this README
