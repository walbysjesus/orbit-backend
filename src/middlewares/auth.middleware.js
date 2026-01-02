// File: middleware/auth.middleware.js

/**
 * Middleware de protección - ORBIT
 * 
 * ⚠️ TEMPORAL:
 * Este middleware simula un usuario autenticado
 * mientras se termina la validación real con JWT.
 * 
 * Más adelante aquí se decodificará el token
 * y se validará contra la base de datos.
 */

export const protect = (req, res, next) => {
  try {
    // Usuario simulado (solo desarrollo)
    req.user = {
      id: 'orbit-test-user',
      email: 'test@orbit.app',
      roles: ['user']
    };

    next();
  } catch (error) {
    console.error('ORBIT AUTH MIDDLEWARE ERROR:', error);

    return res.status(401).json({
      status: 'error',
      message: 'No autorizado'
    });
  }
};
