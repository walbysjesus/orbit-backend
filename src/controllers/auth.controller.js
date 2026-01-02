import bcrypt from 'bcryptjs';
import User from '../../models/User.js';
import { signToken } from '../../utils/jwt.js';

/**
 * REGISTRO DE USUARIO – ORBIT
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validación básica
    if (!name || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Todos los campos son obligatorios'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'La contraseña debe tener al menos 8 caracteres'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Verificar si el usuario ya existe
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(409).json({
        status: 'error',
        message: 'El usuario ya existe'
      });
    }

    // Hash de contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    return res.status(201).json({
      status: 'ok',
      message: 'Usuario registrado correctamente',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('ORBIT REGISTER ERROR:', error.message);
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    });
  }
};

/**
 * LOGIN DE USUARIO – ORBIT
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Email y contraseña son requeridos'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Usar método del modelo (incluye password)
    const user = await User.findByEmail(normalizedEmail);

    if (!user || !user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Credenciales inválidas'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Credenciales inválidas'
      });
    }

    // Actualizar último login
    user.lastLogin = new Date();
    await user.save();

    // Generar token JWT ORBIT
    const token = signToken({ id: user._id });

    return res.json({
      status: 'ok',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('ORBIT LOGIN ERROR:', error.message);
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    });
  }
};

/**
 * USUARIO AUTENTICADO – ORBIT
 * GET /api/auth/me
 */
export const me = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        status: 'error',
        message: 'No autenticado'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Usuario no encontrado'
      });
    }

    return res.json({
      status: 'ok',
      user
    });

  } catch (error) {
    console.error('ORBIT ME ERROR:', error.message);
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    });
  }
};
