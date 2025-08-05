"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const response_1 = require("../utils/response");
const errorHandler_1 = require("../middleware/errorHandler");
class UserController {
    constructor() {
        this.getUsers = (0, response_1.asyncHandler)(async (_req, res) => {
            const users = [
                { id: 1, name: 'John Doe', email: 'john@example.com' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
            ];
            (0, response_1.sendResponse)(res, 200, 'Users retrieved successfully', users);
        });
        this.getUserById = (0, response_1.asyncHandler)(async (req, res) => {
            const { id } = req.params;
            if (id === '1') {
                const user = { id: 1, name: 'John Doe', email: 'john@example.com' };
                (0, response_1.sendResponse)(res, 200, 'User retrieved successfully', user);
            }
            else {
                throw new errorHandler_1.AppError('User not found', 404);
            }
        });
        this.createUser = (0, response_1.asyncHandler)(async (req, res) => {
            const { name, email } = req.body;
            if (!name || !email) {
                throw new errorHandler_1.AppError('Name and email are required', 400);
            }
            const newUser = {
                id: Math.floor(Math.random() * 1000),
                name,
                email,
                createdAt: new Date().toISOString()
            };
            (0, response_1.sendResponse)(res, 201, 'User created successfully', newUser);
        });
        this.updateUser = (0, response_1.asyncHandler)(async (req, res) => {
            const { id } = req.params;
            const { name, email } = req.body;
            const updatedUser = {
                id: parseInt(id),
                name,
                email,
                updatedAt: new Date().toISOString()
            };
            (0, response_1.sendResponse)(res, 200, 'User updated successfully', updatedUser);
        });
        this.deleteUser = (0, response_1.asyncHandler)(async (req, res) => {
            const { id } = req.params;
            (0, response_1.sendResponse)(res, 200, `User with ID ${id} deleted successfully`);
        });
    }
}
exports.UserController = UserController;
//# sourceMappingURL=userController.js.map