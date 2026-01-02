// File: src/models/User.js
import mongoose from 'mongoose';
import validator from 'validator';

const { Schema, model } = mongoose;

/**
 * Modelo de Usuario – ORBIT
 */
const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true
    },

    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: 'Email no válido'
      }
    },

    password: {
      type: String,
      required: [true, 'La contraseña es requerida'],
      minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
      select: false // Nunca devolver el password por defecto
    },

    roles: {
      type: [String],
      enum: ['user', 'admin'],
      default: ['user']
    },

    isActive: {
      type: Boolean,
      default: true
    },

    lastLogin: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

/**
 * Índices
 */
UserSchema.index({ email: 1 }, { unique: true });

/**
 * Eliminar campos sensibles al convertir a JSON
 */
UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

/**
 * Métodos estáticos – ORBIT
 */
UserSchema.statics.findByEmail = function (email) {
  return this.findOne({
    email: email.toLowerCase().trim()
  }).select('+password');
};

const User = mongoose.models.User || model('User', UserSchema);

export default User;
