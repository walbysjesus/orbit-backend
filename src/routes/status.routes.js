import express from 'express';

const router = express.Router();

/**
 * Health Check – ORBIT
 * --------------------
 * Verifica que el backend esté activo
 * Útil para monitoreo, Docker, VPS, load balancers, etc.
 */
router.get('/', (req, res) => {
  return res.json({
    status: 'ok',
    service: 'ORBIT Backend',
    message: 'Sistema ORBIT funcionando correctamente 🚀',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

export default router;
