const errorHandler = (err, req, res, _next) => {
  console.error('[ERROR]', err.name || 'Error', err.message);

  let statusCode = err.statusCode || err.status || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = 'Something went wrong while processing your request. Please try again.';

  if (statusCode >= 400 && statusCode < 600 && err.statusCode) {
    message = err.message || message;
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid trip ID format.';
  } else if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON request payload.';
  } else if (err.name === 'MongoServerSelectionError' || err.name === 'MongooseError') {
    statusCode = 503;
    message = 'Database is temporarily unavailable. Please try again shortly.';
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
