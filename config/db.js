// File: src/config/db.js
import mongoose from 'mongoose';

/**
 * Conexión a MongoDB – ORBIT
 * -----------------------------------------
 * Usa MONGO_URI desde variables de entorno
 */

export async function connectDB(
  uri = process.env.MONGO_URI,
  retries = 5,
  retryDelay = 500
) {
  if (!uri) {
    console.error('❌ ORBIT DB ERROR: MONGO_URI no está definido');
    process.exit(1);
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(uri);

      console.log('✅ ORBIT conectado a MongoDB');

      mongoose.connection.on('connected', () => {
        console.log('🟢 MongoDB connection established');
      });

      mongoose.connection.on('error', (err) => {
        console.error('🔴 MongoDB connection error:', err.message);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️ MongoDB disconnected');
      });

      return;
    } catch (error) {
      const triesLeft = retries - attempt;
      console.error(
        `❌ ORBIT DB ERROR (intento ${attempt + 1}/${retries + 1}):`,
        error.message
      );

      if (triesLeft <= 0) {
        console.error('❌ ORBIT no pudo conectarse a MongoDB. Abortando...');
        process.exit(1);
      }

      const waitTime = retryDelay * Math.pow(2, attempt);
      console.log(`⏳ Reintentando en ${waitTime} ms (${triesLeft} intentos restantes)`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
}

/**
 * Desconexión limpia (tests / shutdown)
 */
export async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log('✅ ORBIT desconectado de MongoDB');
  } catch (error) {
    console.error('❌ ORBIT DB DISCONNECT ERROR:', error.message);
  }
}
