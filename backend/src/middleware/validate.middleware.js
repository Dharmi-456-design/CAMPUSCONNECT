const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const {
      error
    } = schema.validate(req[property], {
      abortEarly: false
    });
    if (!error) {
      return next();
    }
    const errors = error.details.map(detail => detail.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors
    });
  };
};
module.exports = validate;
