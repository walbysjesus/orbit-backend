// File: routes/index.routes.js

import express from 'express';

const router = express.Router();

/**
 * HEALTH CHECK – ORBIT
 * GET /
 */
router.get('/', (req, res) => {
  return res.json({
    status: 'ok',
    app: 'ORBIT Backend',
    message: 'Servicios activos y operativos',
    timestamp: new Date().toISOString()
  });
});

export default router;
