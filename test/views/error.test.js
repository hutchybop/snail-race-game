const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { promisify } = require("node:util");
const express = require("express");
const { errorHandler } = require("../../utils/errorHandler");

test("cached EJS error pages hide production details and render request-specific locals", async (t) => {
  const previousEnvironment = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  t.after(() => {
    if (previousEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnvironment;
  });

  const app = express();
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "../../views"));
  const render = promisify(app.render.bind(app));
  assert.equal(app.enabled("view cache"), true);

  function renderError(error) {
    let rendered;
    errorHandler(error, null, {
      status(code) {
        assert.equal(code, error.statusCode);
        return this;
      },
      render(view, locals) {
        rendered = render(view, locals);
      },
    });
    return rendered;
  }

  const serverError = await renderError({
    statusCode: 500,
    message: "Internal database details",
  });
  assert.match(serverError, /<!DOCTYPE html>/);
  assert.match(serverError, /<title>Something Went Wrong<\/title>/);
  assert.match(serverError, /\/stylesheets\/boilerplate\.css/);
  assert.match(serverError, /Error 500/);
  assert.match(serverError, /Something went wrong\./);
  assert.doesNotMatch(serverError, /Internal database details/);
  assert.match(serverError, /<\/main>[\s\S]*<\/html>/);

  const notFound = await renderError({
    statusCode: 404,
    message: "Page <missing>",
  });
  assert.match(notFound, /<title>Page Not Found<\/title>/);
  assert.match(notFound, /Error 404/);
  assert.match(notFound, /Page &lt;missing&gt;/);
  assert.doesNotMatch(notFound, /Error 500/);
});
