import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';

import { connectDB, disconnectDB } from '../config/db.js';
import apiRoutes from './routes/routes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// =====================
// Middlewares globales
// =====================
app.use(cors());
app.use(express.json());

// =====================
// Ruta raíz (ping rápido)
// =====================
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ORBIT Backend',
    message: '🚀 ORBIT backend activo',
    timestamp: new Date().toISOString()
  });
});

// =====================
// API versionada
// =====================
app.use('/api', apiRoutes);

// =====================
// Socket.io
// =====================
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

io.on('connection', (socket) => {
  console.log('✅ Usuario conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('❌ Usuario desconectado:', socket.id);
  });
});

// =====================
// Puerto
// =====================
const PORT = Number(process.env.PORT) || 3000;

// =====================
// Errores del server
// =====================
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`⚠️ El puerto ${PORT} ya está en uso`);
    process.exit(1);
  }
  console.error('SERVER ERROR:', err);
  process.exit(1);
});

// =====================
// Inicio del servidor
// =====================
async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    server.listen(PORT, () => {
      console.log(`🚀 ORBIT backend corriendo en puerto ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Error al iniciar ORBIT:', err);
    process.exit(1);
  }
}

start();

// =====================
// Apagado limpio
// =====================
process.on('SIGINT', async () => {
  console.log('🛑 Cerrando servidor ORBIT...');
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
