"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const errorHandler_1 = require("./middleware/errorHandler");
const notFoundHandler_1 = require("./middleware/notFoundHandler");
const routes_1 = require("./routes");
const config_1 = require("./config");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: config_1.config.cors.origin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: config_1.config.rateLimit.window * 60 * 1000,
    max: config_1.config.rateLimit.max,
    message: {
        success: false,
        error: 'Too many requests from this IP, please try again later.',
        timestamp: new Date().toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);
app.use((0, morgan_1.default)(config_1.config.app.env === 'production' ? 'combined' : 'dev'));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((0, compression_1.default)());
app.get('/health', (_req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config_1.config.app.env
    });
});
app.get('/debug/config', (_req, res) => {
    res.status(200).json({
        environment: config_1.config.app.env,
        environmentFlags: {
            isDevelopment: config_1.config.app.isDevelopment,
            isTest: config_1.config.app.isTest,
            isStaging: config_1.config.app.isStaging,
            isProduction: config_1.config.app.isProduction
        },
        rateLimitConfig: config_1.config.rateLimit,
        databaseConfig: {
            host: config_1.config.database.host,
            port: config_1.config.database.port,
            name: config_1.config.database.name
        }
    });
});
app.use(`/api/${config_1.config.app.apiVersion}`, routes_1.apiRoutes);
app.use(notFoundHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map