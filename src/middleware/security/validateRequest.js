/**
 * validateRequest(schema) - validates req.body against a Joi schema.
 * Returns 400 with details on failure; strips unknown fields on success.
 */
function validateRequest(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.details.map((d) => d.message),
      });
    }

    req.body = value;
    return next();
  };
}

module.exports = validateRequest;
