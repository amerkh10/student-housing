const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";

  console.error("[Error Message]", message);
  console.error("[Error Name]", err.name);
  console.error("[Error Stack]", err.stack);
  console.error("[Full Error]", err);

  res.status(statusCode).json({
    status: "error",
    message,
  });
};

export default errorHandler;