module.exports.errorHandler = (err, req, res, next) => {
  // `next` is kept for Express error-handler signature compatibility.
  const statusCode = err.statusCode || 500;

  // In production, hide raw 500 details; keep explicit 4xx messages.
  res.status(statusCode).render("error", {
    err: {
      message:
        process.env.NODE_ENV === "production" && statusCode === 500
          ? "Something went wrong."
          : err.message || "Something went wrong.",
      statusCode,
    },
    title: statusCode === 404 ? "Page Not Found" : "Something Went Wrong",
  });
};
