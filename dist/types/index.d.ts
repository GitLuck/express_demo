import { Request } from 'express';
export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    timestamp: string;
}
export interface PaginationQuery {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}
export interface CustomRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: string;
    };
}
export interface ErrorResponse {
    success: false;
    message: string;
    error: string;
    stack?: string;
    timestamp: string;
}
//# sourceMappingURL=index.d.ts.map