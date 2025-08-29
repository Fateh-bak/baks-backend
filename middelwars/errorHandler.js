const errorHandler = (err, req, res, next) => {
    if (!err) return next();
    return res.json({
      success: false,
      error: true,
      message: String(err).split("\n").slice(0),
    });
  };

  
  module.exports = errorHandler;