import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../utils/validation';

const router: Router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    用户注册
 * @access  Public
 */
router.post('/register', 
  validateRequest({
    email: { type: 'email', required: true },
    password: { type: 'string', required: true, minLength: 6 },
    role: { type: 'enum', required: false, values: ['user', 'admin'] }
  }),
  AuthController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    用户登录
 * @access  Public
 */
router.post('/login',
  validateRequest({
    email: { type: 'email', required: true },
    password: { type: 'string', required: true }
  }),
  AuthController.login
);

/**
 * @route   POST /api/auth/refresh
 * @desc    刷新访问令牌
 * @access  Public
 */
router.post('/refresh',
  validateRequest({
    refreshToken: { type: 'string', required: true }
  }),
  AuthController.refreshToken
);

/**
 * @route   POST /api/auth/logout
 * @desc    退出登录
 * @access  Private
 */
router.post('/logout', AuthController.logout);

/**
 * @route   GET /api/auth/me
 * @desc    获取当前用户信息
 * @access  Private
 */
router.get('/me', authenticate, AuthController.getCurrentUser);

/**
 * @route   PUT /api/auth/change-password
 * @desc    修改密码
 * @access  Private
 */
router.put('/change-password',
  authenticate,
  validateRequest({
    currentPassword: { type: 'string', required: true },
    newPassword: { type: 'string', required: true, minLength: 6 }
  }),
  AuthController.changePassword
);

export default router;
