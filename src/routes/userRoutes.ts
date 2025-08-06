import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types/index';

const router: Router = Router();
const userController = new UserController();

// 对所有用户路由应用认证中间件
router.use(authenticate);

// 获取所有用户（需要管理员权限）
router.get('/', authorize(UserRole.ADMIN), userController.getUsers);

// 获取指定用户（已认证即可访问）
router.get('/:id', userController.getUserById);

// 创建用户（需要管理员权限）
router.post('/', authorize(UserRole.ADMIN), userController.createUser);

// 更新用户（需要管理员权限）
router.put('/:id', authorize(UserRole.ADMIN), userController.updateUser);

// 删除用户（需要管理员权限）
router.delete('/:id', authorize(UserRole.ADMIN), userController.deleteUser);

export default router;
