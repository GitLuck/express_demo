"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const environment_1 = require("./config/environment");
const config_1 = require("./config");
const app_1 = __importDefault(require("./app"));
(0, environment_1.loadEnvironment)();
(0, environment_1.validateEnvironment)();
const PORT = config_1.config.app.port;
const server = app_1.default.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT} in ${config_1.config.app.env} mode`);
    console.log(`📚 API documentation available at http://localhost:${PORT}/api/${config_1.config.app.apiVersion}`);
});
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    server.close(() => {
        console.log('Process terminated');
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully...');
    server.close(() => {
        console.log('Process terminated');
        process.exit(0);
    });
});
exports.default = server;
//# sourceMappingURL=server.js.map