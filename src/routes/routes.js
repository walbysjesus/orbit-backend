// File: src/routes/routes.js
import express from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';

const router = express.Router();

/**
 * ORBIT API v1
 * -----------------------------
 * /api/v1/auth    → registro, login, me
 * /api/v1/health  → health check del backend
 */
router.use('/v1/auth', authRoutes);
router.use('/v1/health', healthRoutes);

/**
 * Endpoint raíz de la API
 * GET /api
 */
router.get('/', (req, res) => {
  return res.json({
    status: 'ok',
    service: 'ORBIT Backend',
    version: 'v1',
    timestamp: new Date().toISOString()
  });
});

/**
 * 404 – Rutas no encontradas dentro de /api
 */
router.use((req, res) => {
  return res.status(404).json({
    status: 'error',
    message: 'Ruta no encontrada'
  });
});

/**
 * Error handler centralizado ORBIT
 */
router.use((err, req, res, next) => {
  console.error('ORBIT API ERROR:', err);

  const statusCode = err.status || 500;

  return res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

export default router;
