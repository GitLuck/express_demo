import { Response } from 'express';
export declare const sendResponse: <T>(res: Response, statusCode: number, message: string, data?: T) => void;
export declare const sendPaginatedResponse: <T>(res: Response, statusCode: number, message: string, data: T[], page: number, limit: number, total: number) => void;
export declare const asyncHandler: (fn: Function) => (req: any, res: any, next: any) => void;
//# sourceMappingURL=response.d.ts.map