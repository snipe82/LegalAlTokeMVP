const rateLimit = require('express-rate-limit');

// [1] Limitador General para la API (Con Bypass de Polling)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Límite de peticiones generales por IP
  message: { error: 'Demasiadas peticiones generales. Por favor, inténtalo más tarde.' },
  standardHeaders: true, 
  legacyHeaders: false,
  
  // 🛡️ Desactiva la advertencia estricta de proxies para Dev Tunnels
  validate: { trustProxy: false },

  // 🔄 LISTA BLANCA: Evita que el Polling asíncrono del Front bloquee al usuario
  skip: (req, res) => {
    return req.originalUrl.includes('/preview') || req.originalUrl.includes('/html-completo');
  }
});

// [2] Limitador Estricto para Autenticación (Login / Registro)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 20, // Límite mucho más estricto para evitar ataques de fuerza bruta
  message: { error: 'Demasiados intentos de inicio de sesión. Por favor, inténtalo más tarde en 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
  
  // 👈 ¡CRUCIAL! También lo agregamos aquí para que el Login no tire el ValidationError con el túnel
  validate: { trustProxy: false } 
});

// Exportamos ambos como un objeto para que tus rutas de auth sigan funcionando al 100%
module.exports = { 
  apiLimiter,
  authLimiter 
};