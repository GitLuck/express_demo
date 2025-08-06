import { Request, Response, NextFunction } from 'express';
import { sendError } from './response';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/(?=.*[@$!%*?&])/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const sanitizeString = (str: string): string => {
  return str.trim().replace(/[<>]/g, '');
};

export const generateRandomString = (length: number = 32): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// 验证规则接口
interface ValidationRule {
  type: 'string' | 'number' | 'email' | 'enum';
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  values?: string[];
}

interface ValidationSchema {
  [key: string]: ValidationRule;
}

/**
 * 请求验证中间件
 */
export const validateRequest = (schema: ValidationSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];
    
    for (const [field, rule] of Object.entries(schema)) {
      const value = req.body[field];
      
      // 检查必填字段
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} is required`);
        continue;
      }
      
      // 如果字段不是必填且值为空，跳过验证
      if (!rule.required && (value === undefined || value === null || value === '')) {
        continue;
      }
      
      // 类型验证
      switch (rule.type) {
        case 'string':
          if (typeof value !== 'string') {
            errors.push(`${field} must be a string`);
          } else {
            if (rule.minLength && value.length < rule.minLength) {
              errors.push(`${field} must be at least ${rule.minLength} characters long`);
            }
            if (rule.maxLength && value.length > rule.maxLength) {
              errors.push(`${field} must not exceed ${rule.maxLength} characters`);
            }
          }
          break;
          
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            errors.push(`${field} must be a valid number`);
          } else {
            if (rule.min !== undefined && value < rule.min) {
              errors.push(`${field} must be at least ${rule.min}`);
            }
            if (rule.max !== undefined && value > rule.max) {
              errors.push(`${field} must not exceed ${rule.max}`);
            }
          }
          break;
          
        case 'email':
          if (typeof value !== 'string' || !validateEmail(value)) {
            errors.push(`${field} must be a valid email address`);
          }
          break;
          
        case 'enum':
          if (rule.values && !rule.values.includes(value)) {
            errors.push(`${field} must be one of: ${rule.values.join(', ')}`);
          }
          break;
      }
    }
    
    if (errors.length > 0) {
      return sendError(res, `Validation failed: ${errors.join(', ')}`, 400);
    }
    
    next();
  };
};
