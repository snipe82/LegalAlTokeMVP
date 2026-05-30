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
const soporteRoutes = require('./routes/soporteRoutes'); 

// Importar middlewares de seguridad
const { apiLimiter } = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Aceptar todos los saltos de red de Dev Tunnels / Proxies
app.set('trust proxy', true); 

// 🛡️ HIGIENE Y SEGURIDAD BÁSICA
app.use(helmet()); 
app.use(morgan('dev')); 

// 🌐 CONFIGURACIÓN MULTI-ORIGEN PARA CORS (Soporta locales y externos)
const origenesPermitidos = [
  'http://localhost:5173',
  'http://localhost:5174', // 👈 ¡BLINDADO! Agregado formalmente tu puerto local de Vite
  'http://localhost:3000',
  'https://89tr6b3c-5174.brs.devtunnels.ms' 
];

// Si existe alguna otra URL en el .env, la sumamos limpiando barras diagonales residuales
if (process.env.FRONTEND_URL) {
  origenesPermitidos.push(process.env.FRONTEND_URL.replace(/\/$/, ""));
}

// Middlewares
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    if (origenesPermitidos.indexOf(origin) !== -1) {
      return callback(null, true); 
    } else {
      const errorCors = new Error(`Bloqueo de seguridad CORS en LegalAlToke. Origen no autorizado: ${origin}`);
      return callback(errorCors, false); 
    }
  },
  credentials: true 
}));

app.use(express.json()); 
app.use(cookieParser()); 

// 🛡️ APLICAMOS EL RATE LIMITER GLOBAL AQUÍ
app.use('/api', apiLimiter);

// Rutas de la Aplicación
app.use('/api/auth', authRoutes);
app.use('/api/documentos', documentoRoutes);
app.use('/api/pagos', pagoRoutes); 
app.use('/api/soporte', soporteRoutes); 

// Ruta de Salud del sistema
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mensaje: '🚀 Backend de LegalAlToke corriendo al 100%' });
});

// 🚑 ERROR HANDLER GLOBAL
app.use(errorHandler);

// Iniciar servidor
const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando en http://localhost:${PORT}`);
  console.log(`🔒 Control de accesos CORS activo para los orígenes configurados.`);
  db.query('SELECT NOW()', (err, res) => {
    if (err) {
      console.error('❌ Error de conexión inicial a la BD', err);
    } else {
      console.log('🐘 PostgreSQL conectado y listo para el MVP');
    }
  });
});