// Backend/middleware/error.js
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Something went wrong!' });
};

const notFound = (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
};

module.exports = { errorHandler, notFound };
