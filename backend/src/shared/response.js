const sendSuccess = (res, data = null, message = 'Success.', statusCode = 200) => {
  const response = {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
  return res.status(statusCode).json(response);
};

const sendCreated = (res, data = null, message = 'Resource created successfully.') => {
  return sendSuccess(res, data, message, 201);
};

const sendError = (res, message = 'Internal server error.', statusCode = 500, errorCode = 'INTERNAL_ERROR', errors = []) => {
  const response = {
    success: false,
    message,
    errorCode,
    errors: errors.length > 0 ? errors : undefined,
    timestamp: new Date().toISOString(),
  };
  return res.status(statusCode).json(response);
};

const sendPaginated = (res, data, pagination, message = 'Success.') => {
  const response = {
    success: true,
    message,
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      totalCount: pagination.totalCount,
      totalPages: Math.ceil(pagination.totalCount / pagination.limit),
      hasNext: pagination.page < Math.ceil(pagination.totalCount / pagination.limit),
      hasPrev: pagination.page > 1,
    },
    timestamp: new Date().toISOString(),
  };
  return res.status(200).json(response);
};

module.exports = {
  sendSuccess,
  sendCreated,
  sendError,
  sendPaginated,
};
