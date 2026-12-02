module.exports.errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).render("error", {
    err: {
      message:
        process.env.NODE_ENV === "production" && statusCode === 500
          ? "Something went wrong."
          : err.message || "Something went wrong.",
      statusCode,
    },
    title: statusCode === 404 ? "Page Not Found" : "Something Went Wrong",
    css_page: "Home",
  });
};
