const test = require("node:test");
const assert = require("node:assert/strict");

const { sendStatusRedirect } = require("../../../src/race-planner/http/status-redirect");

test("sendStatusRedirect returns html response with status, location and refresh", () => {
  const response = {
    statusCode: null,
    headers: {},
    contentType: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    set(key, value) {
      this.headers[key] = value;
      return this;
    },
    type(value) {
      this.contentType = value;
      return this;
    },
    send(value) {
      this.body = value;
      return this;
    },
  };

  sendStatusRedirect(response, {
    statusCode: 503,
    path: "/",
  });

  assert.equal(response.statusCode, 503);
  assert.equal(response.headers.Location, "/");
  assert.equal(response.contentType, "html");
  assert.equal(response.body.includes('http-equiv="refresh" content="0;url=/"'), true);
  assert.equal(response.body.includes("Service Unavailable"), true);
});
