const rateLimit = require('express-rate-limit');

// 1. Limitador General (Para navegación normal, descarga de documentos, etc.)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Ventana de 15 minutos
  max: 100, // Límite de 100 peticiones por IP cada 15 minutos
  message: { 
    error: 'Tráfico inusual detectado.', 
    mensaje: 'Demasiadas peticiones desde esta IP. Por favor, intenta de nuevo en 15 minutos.' 
  },
  standardHeaders: true, // Devuelve info del límite en las cabeceras `RateLimit-*`
  legacyHeaders: false,

  // 🎯 VÁLVULA DE ESCAPE INTELIGENTE: Evita el error HTTP 429 por Polling Asíncrono
  skip: (req, res) => {
    // Escenario A: Si estamos trabajando en desarrollo local, apagamos el limitador
    if (process.env.NODE_ENV === 'development') {
      return true; 
    }

    // Escenario B: En producción, excluimos explícitamente los endpoints de lectura recurrente
    if (req.originalUrl.includes('/preview') || req.originalUrl.includes('/html-completo')) {
      return true; 
    }

    return false; // Para todo lo demás, el guachimán sigue vigilando de forma estricta
  }
});

// 2. Limitador Estricto (Exclusivo para rutas de autenticación - Se mantiene intacto por seguridad)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Ventana de 15 minutos
  max: 10, // Máximo 10 intentos de login/registro por IP
  message: { 
    error: 'Múltiples intentos fallidos.', 
    mensaje: 'Por seguridad, hemos bloqueado temporalmente el acceso. Intenta en 15 minutos.' 
  }
});

module.exports = {
  apiLimiter,
  authLimiter
};