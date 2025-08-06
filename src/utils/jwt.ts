import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { JWTPayload, UserRole } from '../types/index';
import { getConfig } from '../config/environment';

export class JWTService {
  /**
   * 生成JWT令牌
   */
  static generateToken(payload: { userId: string; email: string; role: UserRole }): string {
    const config = getConfig();
    const secret = config.jwt.secret;
    const expiresIn = config.jwt.expiresIn as StringValue;
    
    return jwt.sign(
      payload,
      secret,
      { 
        expiresIn,
        algorithm: 'HS256'
      }
    );
  }

  /**
   * 验证JWT令牌
   */
  static verifyToken(token: string): JWTPayload {
    try {
      const config = getConfig();
      const secret = config.jwt.secret;
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] }) as JwtPayload;
      
      // 确保解码的token包含我们需要的字段
      if (!decoded.userId || !decoded.email || !decoded.role) {
        throw new Error('Invalid token payload');
      }
      
      return {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        iat: decoded.iat || 0,
        exp: decoded.exp || 0
      };
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Invalid token');
      }
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Token expired');
      }
      throw new Error('Token verification failed');
    }
  }

  /**
   * 解码JWT令牌（不验证）
   */
  static decodeToken(token: string): JWTPayload | null {
    try {
      const decoded = jwt.decode(token) as JwtPayload;
      
      if (!decoded || typeof decoded === 'string') {
        return null;
      }
      
      return {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        iat: decoded.iat || 0,
        exp: decoded.exp || 0
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * 生成刷新令牌
   */
  static generateRefreshToken(payload: { userId: string }): string {
    const config = getConfig();
    const secret = config.jwt.refreshSecret;
    const expiresIn = config.jwt.refreshExpiresIn as StringValue;
    
    const options: SignOptions = {
      expiresIn,
      algorithm: 'HS256'
    };
    
    return jwt.sign(payload, secret, options);
  }

  /**
   * 验证刷新令牌
   */
  static verifyRefreshToken(token: string): { userId: string; iat?: number; exp?: number } {
    try {
      const config = getConfig();
      const secret = config.jwt.refreshSecret;
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] }) as JwtPayload;
      
      if (!decoded.userId) {
        throw new Error('Invalid refresh token payload');
      }
      
      return {
        userId: decoded.userId,
        iat: decoded.iat || 0,
        exp: decoded.exp || 0
      };
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Invalid refresh token');
      }
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Refresh token expired');
      }
      throw new Error('Refresh token verification failed');
    }
  }

  /**
   * 检查令牌是否即将过期（15分钟内）
   */
  static isTokenExpiringSoon(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) {
        return true;
      }
      
      const now = Math.floor(Date.now() / 1000);
      const expiresIn = decoded.exp - now;
      
      // 如果令牌在15分钟内过期，返回true
      return expiresIn < 15 * 60;
    } catch (error) {
      return true;
    }
  }
}
