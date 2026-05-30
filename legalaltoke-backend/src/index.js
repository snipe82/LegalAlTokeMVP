const express = require('express');
const cors = require('cors');
require('dotenv').config();
const cookieParser = require('cookie-parser'); 
const db = require('./config/db');
const helmet = require('helmet'); 
const morgan = require('morgan'); 

// Importar rutas reales
const authRoutes = require('./routes/authRoutes');
const documentoRoutes = require('./routes/documentoRoutes');
const pagoRoutes = require('./routes/pagoRoutes'); 
const soporteRoutes = require('./routes/soporteRoutes'); // 👈 1. Importamos el nuevo módulo de soporte

// Importar middlewares de seguridad
const { apiLimiter } = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// 🛡️ HIGIENE Y SEGURIDAD BÁSICA
app.use(helmet()); // Oculta info sensible del servidor
app.use(morgan('dev')); // Loguea las peticiones en consola (ej: POST /api/auth/login 200 45ms)

// Middlewares
// Configurar CORS dinámico usando la variable de entorno (.env)
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173', 
  credentials: true // Permite el intercambio seguro de cookies HttpOnly
}));
app.use(express.json()); 
app.use(cookieParser()); // Permite al servidor leer las cookies seguras

// 🛡️ APLICAMOS EL RATE LIMITER GLOBAL AQUÍ (Afecta a todo /api)
app.use('/api', apiLimiter);

// Rutas de la Aplicación
app.use('/api/auth', authRoutes);
app.use('/api/documentos', documentoRoutes);
app.use('/api/pagos', pagoRoutes); 
app.use('/api/soporte', soporteRoutes); // 👈 2. Montamos los endpoints de FAQs y Feedback

// Ruta de Salud del sistema
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mensaje: '🚀 Backend de LegalAlToke corriendo al 100%' });
});

// 🚑 APLICAMOS EL ERROR HANDLER AQUÍ (Debe ser la última ruta antes del listen)
app.use(errorHandler);

// Iniciar servidor
const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando en http://localhost:${PORT}`);
  console.log(`🔒 Permitiendo conexiones desde el Frontend: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  db.query('SELECT NOW()', (err, res) => {
    if (err) {
      console.error('❌ Error conectando a la BD', err);
    } else {
      console.log('🐘 PostgreSQL conectado y listo para el MVP');
    }
  });
});