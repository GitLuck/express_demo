import { Router } from 'express';
import { userRoutes } from './userRoutes';

const router: Router = Router();

// API routes
router.use('/users', userRoutes);

// Add more route modules here as needed
// router.use('/auth', authRoutes);
// router.use('/products', productRoutes);

export { router as apiRoutes };
