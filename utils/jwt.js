// File: src/utils/jwt.js
import jwt from 'jsonwebtoken';

/**
 * CONFIGURACIÓN JWT – ORBIT
 * -----------------------------------------
 * Producción:
 *  - JWT_SECRET obligatorio en .env
 * Desarrollo:
 *  - Usa un valor por defecto SOLO para pruebas locales
 */

const SECRET = process.env.JWT_SECRET;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '1h';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || '7d';

if (!SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('❌ JWT_SECRET no está definido en variables de entorno');
}

if (!SECRET) {
  console.warn('⚠️ JWT_SECRET no definido, usando valor por defecto (desarrollo)');
}

const JWT_SECRET = SECRET || 'orbit-dev-secret';

/**
 * Genera un token de acceso
 * @param {Object} payload → { id, email }
 */
export function signToken(payload, expiresIn = ACCESS_EXPIRES) {
  if (!payload || !payload.id) {
    throw new Error('El payload del token debe contener al menos un id');
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Genera un refresh token
 */
export function signRefreshToken(payload, expiresIn = REFRESH_EXPIRES) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verifica token (sync)
 */
export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

/**
 * Verifica token (async)
 */
export function verifyTokenAsync(token) {
  return new Promise((resolve, reject) => {
    jwt.verify(token, JWT_SECRET, (error, decoded) => {
      if (error) return reject(error);
      resolve(decoded);
    });
  });
}

/**
 * Extrae token desde:
 * Authorization: Bearer <token>
 */
export function getTokenFromHeader(req) {
  const authHeader = req.headers?.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;

  return authHeader.split(' ')[1];
}

/**
 * Middleware de autenticación – ORBIT
 */
export async function authMiddleware(req, res, next) {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Token no proporcionado'
      });
    }

    const payload = await verifyTokenAsync(token);

    if (!payload?.id) {
      return res.status(401).json({
        status: 'error',
        message: 'Token inválido'
      });
    }

    req.user = { id: payload.id };
    next();

  } catch (error) {
    console.error('ORBIT AUTH ERROR:', error.message);
    return res.status(401).json({
      status: 'error',
      message: 'Token inválido o expirado'
    });
  }
}
