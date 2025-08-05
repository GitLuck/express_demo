export declare class UserService {
    getAllUsers(): Promise<{
        id: number;
        name: string;
        email: string;
    }[]>;
    getUserById(id: string): Promise<{
        id: number;
        name: string;
        email: string;
    }>;
    createUser(userData: {
        name: string;
        email: string;
    }): Promise<{
        createdAt: string;
        name: string;
        email: string;
        id: number;
    }>;
    updateUser(id: string, userData: {
        name?: string;
        email?: string;
    }): Promise<{
        updatedAt: string;
        name?: string;
        email?: string;
        id: number;
    }>;
    deleteUser(id: string): Promise<{
        id: number;
        deleted: boolean;
    }>;
}
//# sourceMappingURL=userService.d.ts.map