const { STATUS_CODES } = require("node:http");

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const sendStatusRedirect = (res, { statusCode, path }) => {
  const safePath = escapeHtml(path);
  const statusLabel = STATUS_CODES[statusCode] || "Error";

  return res
    .status(statusCode)
    .set("Location", path)
    .type("html")
    .send(
      `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="refresh" content="0;url=${safePath}">
    <title>${escapeHtml(statusLabel)}</title>
  </head>
  <body>
    <p>${escapeHtml(statusLabel)}. Redirecting to <a href="${safePath}">${safePath}</a>.</p>
  </body>
</html>`
    );
};

module.exports = {
  sendStatusRedirect,
};
