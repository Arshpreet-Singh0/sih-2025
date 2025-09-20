const successResponse = (data, message = 'Success') => {
    return {
        success: true,
        message,
        data,
        timestamp: new Date().toISOString()
    };
};

const errorResponse = (error, statusCode = 500) => {
    return {
        success: false,
        error: error instanceof Error ? error.message : error,
        statusCode,
        timestamp: new Date().toISOString()
    };
};

const validationErrorResponse = (errors) => {
    return {
        success: false,
        error: 'Validation failed',
        details: errors,
        statusCode: 400,
        timestamp: new Date().toISOString()
    };
};

const notFoundResponse = (resource = 'Resource') => {
    return {
        success: false,
        error: `${resource} not found`,
        statusCode: 404,
        timestamp: new Date().toISOString()
    };
};

module.exports = {
    successResponse,
    errorResponse,
    validationErrorResponse,
    notFoundResponse
};