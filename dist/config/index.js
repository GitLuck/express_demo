"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const environment_1 = require("./environment");
exports.config = {
    get app() {
        const envConfig = (0, environment_1.getEnvironmentConfig)();
        return {
            env: process.env.NODE_ENV || 'development',
            port: parseInt(process.env.PORT || '3000', 10),
            apiVersion: process.env.API_VERSION || 'v1',
            ...envConfig
        };
    },
    get cors() {
        return {
            origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
        };
    },
    get rateLimit() {
        return {
            window: parseInt(process.env.RATE_LIMIT_WINDOW || '15', 10),
            max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10)
        };
    },
    get database() {
        return {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432', 10),
            name: process.env.DB_NAME || 'express_db',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'password'
        };
    },
    get jwt() {
        return {
            secret: process.env.JWT_SECRET || 'default_jwt_secret',
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        };
    },
    get redis() {
        return {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379', 10),
            password: process.env.REDIS_PASSWORD || ''
        };
    },
    get logging() {
        return {
            level: process.env.LOG_LEVEL || 'info'
        };
    },
    get ssl() {
        return {
            enabled: process.env.SSL_ENABLED === 'true'
        };
    }
};
//# sourceMappingURL=index.js.map