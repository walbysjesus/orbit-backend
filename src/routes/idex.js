import express from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import statusRoutes from './status.routes.js';

const router = express.Router();

// Agrupamos las rutas bajo sus prefijos
router.use('/auth', authRoutes);
router.use('/health', healthRoutes);
router.use('/status', statusRoutes);

export default router;
