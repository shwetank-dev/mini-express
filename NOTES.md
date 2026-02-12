# Stage 1

- Calling `express()` returns a callable application instance (`app`), a function augmented with methods like `listen`, `use`, and HTTP verb handlers which represents the web application.
- The `app` object has a `listen` method which take `port` and `callback` as argument.
  - It internally invokes `http.createServer` to initialize a node `server`. `http.createServer()` takes a callback of the form `(req, res) => { ... }`
  - `server.listen()` binds the server to a network port and begins listening for TCP connection.
  - In the callback to `http.createServer`, `req`, `res` are stream based http abstractions. Apart from methods available in native node streams they also contain `req.headers`, `req.method`, `res.statusCode`, etc.

- This callback for `http.createServer()` is fired every time when server receives a request. When the response is sent the connection closes or is kept-alive depending on the header.
  - The response is sent by using `res.end()`. If we forget that then the browser hangs and the socket stays open.
  - Every incoming request must eventually result in a response being sent, otherwise the client will hang will timed out.

- Headers must be finalized before the first byte of the body is written. Once we invoke `res.end()` it means the response is done and we should not write any more headers or body. This is a common source of bugs.

- To prevent server from crashing because of server level errors (like port in use, permission denied) we add a listener for `error` event by using `server.on('error', err => { ... })`. This is possible because `server` is of type `EventEmitter`. Note that it does not protect against request or response level error.

# Stage 2

- The `app` object returned by calling `express()` has an internal routing table which contains contains a mapping from HTTP verb to `{ path, handler }`.

- Corresponding to the HTTP verbs the `app` object has methods `get`, `post`. These methods are invoked by the consumer to register callbacks for routes with the application.

- We call them with for eg `app.get(path, (req, res) => { ... }))`. This registers the handler for `path` route. Express handles this internally by saving it in the routing table.

- Note that a route handler is just another middleware for express and is not treated differently. When a request arrives, Express iterates through the registered middlewares in order and after middlewares executes the first handler whose method and pathname matches, else returns 404.

# Stage 3

## Request Lifecycle

- When an HTTP request comes in the `app` function is called.
- It internally builds a _stack_ of all middlewares plus the main router at the end.
- It calls `next()` to start processing the middlewares in the stack.
- Each middleware does its job and then calls `next()` to pass control along, until either a response is sent or the end of stack is reached.
- If an error occurs, the middleware calls `next(err)`. This causes the application to skip all regular middlewares and pass control directly to the next _error handling middleware_ (to be implemented later).
- There is inbuild protection in the express so that for a given middleware `next()` can not be called twice.

## Middlewares

- The _stack_ hold middleware functions of type `(req, res, next) => { ... }` and has access to request (`req`), response(`res`), and callback to call the next middleware function (`next`)

- The Express application `app` exposes `app.use()` method which is used to add a middleware to the stack.

## Router Function

- The router function, as the final middleware in the stack, is responsible for matching the request to a specific route handler. If no route matches after all other middleware has run, the router is responsible for sending the `404` not found.

# Stage 4

- At stage 4, we need to be able to handle both synchronous and async errors.

- Synchrnous errors happen during the normal top-to-bottom execution - for eg: using `throw` keyword or trying to access a property on `undefined`.

```javascript
app.get('/sync-error', (req, res) => {
  console.log('This line runs.');
  throw new Error('Something went wrong right now!');
  console.log('This line will NEVER run.');
});
javascript;
```

- The above can be caught by the regular `try catch` block. Note that `try catch` can only catch synchronous errors. If an error happens inside a callback running asynchronosuly, the `try catch` block in the scope from where the asynchronous operation is created can not catch that error.
  - This means that if you are implementing a promise, then instead of throwing a raw error, we should catch that error and `reject` in a try catch block.

- Async error happens later ie after the function that started the operation has finished and returned. Eg an error inside an asynchronous task like database query or an API call.

- For this we make the following changes in the route handler:
  - For synchronous errors, we wrap the function invocation in a try catch block
  - For asynchronous errors, in case the route handler returns a promise, we register `next` with `catch` to the returned promise ie `result.catch(next)`.

- Note that: there is one more case ie error being thrown in asycnrhonous error which is not returned as a rejected promise. This will crash the express application and need to be handled by the developer manually.

- The logic for running middlewares changes slightly as follows:
  - If err
    - Call the error handler middleware, skip the rest
  - If no err
    - Skip the error handler middleware, execute the rest

- Note that the order of execution of middleware is Regular Middlewares, route handler, error handlers

# Stage 5

- For dynamic route matching, express creates a Regex from the path when registering a handler. When a request matches, the router function matches the path against that regex to find the params and which handler to run.
- Express parses the `req` with `req.query` object and also initializes an empty `req.params` object, which the router will populate later.
- Express adds `res.status()`, `res.json()` and `res.end()` convenience methods which are wrapper around nodes native methods.

---

# Conclusion

## Key Features of Express

- Express has middleware centric architecture. The entire request life cycle is managed as a chain of responsibility. Each middleware has a single job and decided whether to call the next middleware in the chain by `next()`or terminate the cycle by ending the response.

- Express provides a dedicated channel for dealing with errors. By creating a specical type of middleware for error handlign with 4 params, express allows you to separate the happy path business logic from error handling logic, whereas `next(err)` by passes all regular middleware and jumps directly to the next error handler.

- `req` and `res` helpers abstract away the complexity of lower level native node objects.

## Best Practices

- Since middlewares form a chain, the order in which you define them becomes very important.
- Middleware should do one thing and do them well as per the single responsibility principle.
- use `express.Router` for organization ie any application beyond a few routes should group related routes into separate files using `express.Router`.

```javascript
// routes/users.js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.send('List of users');
});

router.get('/:id', (req, res) => {
  res.send(`User ${req.params.id}`);
});

module.exports = router;

// server.js
const userRoutes = require('./routes/users');
app.use('/users', userRoutes); // All routes in users.js are prefixed with /users
```

- Handle async errors correctly by passing them into `next(error)`.

## Anti Patterns

- Request hangs if a middleware neither calls `next()` nor returns a response.
- App crashes if we try to send a response more than once. Common when we fail to use `return` after sending a response inside a conditional block.
- Uncaught exception happens when a promise gets rejected and we are not catching it.
- Route shadowing happens because express matches routes in the order they are defined.

## Request Body Parsing

- We need middleware such as `app.use(express.json())` or `app.use(express.urlencoded({ extended: false }))` to parse the raw stream into body in `req`. Without parsing `req.body` is `undefined`. This must be defined before any routes.

- To serve static files express gives `app.use(express.static(dirname))`.
