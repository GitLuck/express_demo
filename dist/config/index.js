"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.config = {
    app: {
        env: process.env.NODE_ENV || 'development',
        port: parseInt(process.env.PORT || '3000', 10),
        apiVersion: process.env.API_VERSION || 'v1'
    },
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
    },
    rateLimit: {
        window: parseInt(process.env.RATE_LIMIT_WINDOW || '15', 10),
        max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10)
    }
};
//# sourceMappingURL=index.js.map