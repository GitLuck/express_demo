"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.sendPaginatedResponse = exports.sendResponse = void 0;
const sendResponse = (res, statusCode, message, data) => {
    const response = {
        success: statusCode < 400,
        message,
        data,
        timestamp: new Date().toISOString()
    };
    res.status(statusCode).json(response);
};
exports.sendResponse = sendResponse;
const sendPaginatedResponse = (res, statusCode, message, data, page, limit, total) => {
    const totalPages = Math.ceil(total / limit);
    const response = {
        success: statusCode < 400,
        message,
        data: {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        },
        timestamp: new Date().toISOString()
    };
    res.status(statusCode).json(response);
};
exports.sendPaginatedResponse = sendPaginatedResponse;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
//# sourceMappingURL=response.js.map