import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { JWTService } from '../utils/jwt';
import { UserRole, AuthResponse, LoginRequest, RegisterRequest } from '../types/index';
import { sendSuccess, sendError } from '../utils/response';
import { redisService } from '../config/redis';
import { getConfig } from '../config/environment';

// 模拟用户数据库（实际项目中应该使用真实数据库）
interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// 内存中的用户存储（生产环境中应使用数据库）
const users: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    password: '$2b$12$3VEArb7KFobC.ndwKVsq3eWLOIaDUqGyBeuEccgIctwqsolujfrg6', // 123456
    role: UserRole.ADMIN,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    email: 'user@example.com',
    password: '$2b$12$3VEArb7KFobC.ndwKVsq3eWLOIaDUqGyBeuEccgIctwqsolujfrg6', // 123456
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export class AuthController {
  /**
   * 用户注册
   */
  static async register(req: Request<{}, AuthResponse, RegisterRequest>, res: Response<AuthResponse>) {
    try {
      const { email, password, role = UserRole.USER } = req.body;
      const config = getConfig();

      // 检查用户是否已存在
      const existingUser = users.find(user => user.email === email);
      if (existingUser) {
        return sendError(res, '用户已存在', 400);
      }

      // 密码加密
      const saltRounds = config.bcrypt.saltRounds;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // 创建新用户
      const newUser: User = {
        id: (users.length + 1).toString(),
        email,
        password: hashedPassword,
        role,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      users.push(newUser);

      // 生成令牌
      const token = JWTService.generateToken({
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      const refreshToken = JWTService.generateRefreshToken({
        userId: newUser.id
      });

      // 存储刷新令牌到Redis（7天过期）
      const refreshExpiresInSeconds = 7 * 24 * 60 * 60; // 7天
      await redisService.setRefreshToken(refreshToken, newUser.id, refreshExpiresInSeconds);

      return sendSuccess(res, {
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role
        },
        token,
        refreshToken
      }, '注册成功', 201);

    } catch (error) {
      console.error('注册错误:', error);
      return sendError(res, '注册失败', 500);
    }
  }

  /**
   * 用户登录
   */
  static async login(req: Request<{}, AuthResponse, LoginRequest>, res: Response<AuthResponse>) {
    try {
      const { email, password } = req.body;

      // 查找用户
      const user = users.find(u => u.email === email);
      if (!user) {
        return sendError(res, '用户名或密码错误', 401);
      }

      // 验证密码
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return sendError(res, '用户名或密码错误', 401);
      }

      // 生成令牌
      const token = JWTService.generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      const refreshToken = JWTService.generateRefreshToken({
        userId: user.id
      });

      // 存储刷新令牌到Redis（7天过期）
      const refreshExpiresInSeconds = 7 * 24 * 60 * 60; // 7天
      await redisService.setRefreshToken(refreshToken, user.id, refreshExpiresInSeconds);

      return sendSuccess(res, {
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        token,
        refreshToken
      }, '登录成功');

    } catch (error) {
      console.error('登录错误:', error);
      return sendError(res, '登录失败', 500);
    }
  }

  /**
   * 刷新令牌
   */
  static async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return sendError(res, '缺少刷新令牌', 400);
      }

      // 检查刷新令牌是否存在于Redis中
      const userId = await redisService.getRefreshToken(refreshToken);
      if (!userId) {
        return sendError(res, '无效的刷新令牌', 401);
      }

      // 验证刷新令牌
      let decoded;
      try {
        decoded = JWTService.verifyRefreshToken(refreshToken);
      } catch (error) {
        // 令牌无效，从Redis中删除
        await redisService.deleteRefreshToken(refreshToken, userId);
        return sendError(res, '无效的刷新令牌', 401);
      }
      
      // 查找用户
      const user = users.find(u => u.id === decoded.userId);
      if (!user) {
        // 用户不存在，删除令牌
        await redisService.deleteRefreshToken(refreshToken, userId);
        return sendError(res, '用户不存在', 404);
      }

      // 生成新的访问令牌
      const newToken = JWTService.generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      // 生成新的刷新令牌
      const newRefreshToken = JWTService.generateRefreshToken({
        userId: user.id
      });

      // 删除旧的刷新令牌，添加新的到Redis
      await redisService.deleteRefreshToken(refreshToken, userId);
      
      const refreshExpiresInSeconds = 7 * 24 * 60 * 60; // 7天
      await redisService.setRefreshToken(newRefreshToken, user.id, refreshExpiresInSeconds);

      return sendSuccess(res, {
        token: newToken,
        refreshToken: newRefreshToken
      }, '令牌刷新成功');

    } catch (error) {
      console.error('刷新令牌错误:', error);
      return sendError(res, '令牌刷新失败', 500);
    }
  }

  /**
   * 退出登录
   */
  static async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        // 从Redis中移除刷新令牌
        const userId = await redisService.getRefreshToken(refreshToken);
        if (userId) {
          await redisService.deleteRefreshToken(refreshToken, userId);
        }
      }

      return sendSuccess(res, null, '退出登录成功');

    } catch (error) {
      console.error('退出登录错误:', error);
      return sendError(res, '退出登录失败', 500);
    }
  }

  /**
   * 获取当前用户信息
   */
  static async getCurrentUser(req: Request, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, '未认证的用户', 401);
      }

      // 查找完整的用户信息
      const user = users.find(u => u.id === req.user!.userId);
      if (!user) {
        return sendError(res, '用户不存在', 404);
      }

      return sendSuccess(res, {
        id: user.id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }, '获取用户信息成功');

    } catch (error) {
      console.error('获取用户信息错误:', error);
      return sendError(res, '获取用户信息失败', 500);
    }
  }

  /**
   * 修改密码
   */
  static async changePassword(req: Request, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, '未认证的用户', 401);
      }

      const { currentPassword, newPassword } = req.body;
      const config = getConfig();

      // 查找用户
      const user = users.find(u => u.id === req.user!.userId);
      if (!user) {
        return sendError(res, '用户不存在', 404);
      }

      // 验证当前密码
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        return sendError(res, '当前密码错误', 400);
      }

      // 加密新密码
      const saltRounds = config.bcrypt.saltRounds;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // 更新密码
      user.password = hashedNewPassword;
      user.updatedAt = new Date();

      // 可选：使所有刷新令牌失效，强制重新登录
      await redisService.deleteAllUserRefreshTokens(user.id);

      return sendSuccess(res, null, '密码修改成功');

    } catch (error) {
      console.error('修改密码错误:', error);
      return sendError(res, '修改密码失败', 500);
    }
  }
}
