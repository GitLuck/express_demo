"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRoutes = void 0;
const express_1 = require("express");
const userRoutes_1 = require("./userRoutes");
const router = (0, express_1.Router)();
exports.apiRoutes = router;
router.use('/users', userRoutes_1.userRoutes);
//# sourceMappingURL=index.js.map