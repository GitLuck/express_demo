"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
class UserService {
    async getAllUsers() {
        return [
            { id: 1, name: 'John Doe', email: 'john@example.com' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
        ];
    }
    async getUserById(id) {
        return { id: parseInt(id), name: 'John Doe', email: 'john@example.com' };
    }
    async createUser(userData) {
        return {
            id: Math.floor(Math.random() * 1000),
            ...userData,
            createdAt: new Date().toISOString()
        };
    }
    async updateUser(id, userData) {
        return {
            id: parseInt(id),
            ...userData,
            updatedAt: new Date().toISOString()
        };
    }
    async deleteUser(id) {
        return { id: parseInt(id), deleted: true };
    }
}
exports.UserService = UserService;
//# sourceMappingURL=userService.js.map