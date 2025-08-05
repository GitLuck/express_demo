import { Request, Response } from 'express';
import { sendResponse, asyncHandler } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export class UserController {
  // GET /api/v1/users
  public getUsers = asyncHandler(async (_req: Request, res: Response) => {
    // TODO: Implement user retrieval logic
    const users = [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
    ];

    sendResponse(res, 200, 'Users retrieved successfully', users);
  });

  // GET /api/v1/users/:id
  public getUserById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    // TODO: Implement user retrieval by ID logic
    if (id === '1') {
      const user = { id: 1, name: 'John Doe', email: 'john@example.com' };
      sendResponse(res, 200, 'User retrieved successfully', user);
    } else {
      throw new AppError('User not found', 404);
    }
  });

  // POST /api/v1/users
  public createUser = asyncHandler(async (req: Request, res: Response) => {
    const { name, email } = req.body;

    // Basic validation
    if (!name || !email) {
      throw new AppError('Name and email are required', 400);
    }

    // TODO: Implement user creation logic
    const newUser = {
      id: Math.floor(Math.random() * 1000),
      name,
      email,
      createdAt: new Date().toISOString()
    };

    sendResponse(res, 201, 'User created successfully', newUser);
  });

  // PUT /api/v1/users/:id
  public updateUser = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, email } = req.body;

    // TODO: Implement user update logic
    const updatedUser = {
      id: parseInt(id),
      name,
      email,
      updatedAt: new Date().toISOString()
    };

    sendResponse(res, 200, 'User updated successfully', updatedUser);
  });

  // DELETE /api/v1/users/:id
  public deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    // TODO: Implement user deletion logic
    sendResponse(res, 200, `User with ID ${id} deleted successfully`);
  });
}
