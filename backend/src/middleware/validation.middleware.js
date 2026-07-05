const { ValidationError } = require('../shared/errors');

const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      let data;
      switch (source) {
        case 'body':
          data = req.body;
          break;
        case 'query':
          data = req.query;
          break;
        case 'params':
          data = req.params;
          break;
        default:
          data = req.body;
      }

      const result = schema.safeParse(data);

      if (!result.success) {
        const errors = result.error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        throw new ValidationError('Validation failed.', errors);
      }

      if (source === 'body') {
        req.body = result.data;
      } else if (source === 'query') {
        req.validatedQuery = result.data;
      } else if (source === 'params') {
        req.validatedParams = result.data;
      }

      next();
    } catch (error) {
      if (error instanceof ValidationError) {
        return next(error);
      }
      next(new ValidationError('Invalid request data.'));
    }
  };
};

const validateBody = (schema) => validate(schema, 'body');
const validateQuery = (schema) => validate(schema, 'query');
const validateParams = (schema) => validate(schema, 'params');

module.exports = { validate, validateBody, validateQuery, validateParams };
