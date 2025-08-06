import { Router } from 'express';
import userRoutes from './userRoutes';
import authRoutes from './authRoutes';

const router: Router = Router();

// API routes
router.use('/users', userRoutes);
router.use('/auth', authRoutes);

// Add more route modules here as needed
// router.use('/products', productRoutes);

export { router as apiRoutes };
