const errorHandler = (err, req, res, next) => {
  // 1. Registramos el error en la consola del servidor (o en un servicio como Sentry a futuro)
  console.error('❌ [Error Crítico en Servidor]:', err.stack);

  // 2. Determinamos el código de estado (si no viene uno, asumimos 500 Internal Server Error)
  const statusCode = err.statusCode || 500;
  
  // 3. Ocultamos el detalle técnico si estamos en producción para evitar hackeos
  const entorno = process.env.NODE_ENV || 'development';
  const mensajePublico = statusCode === 500 
    ? 'Ocurrió un problema inesperado. Nuestro equipo técnico ya fue notificado.' 
    : err.message;

  // 4. Respondemos al cliente con un formato estándar y limpio
  res.status(statusCode).json({
    error: true,
    mensaje: mensajePublico,
    detalle: entorno === 'development' ? err.message : undefined // Solo muestra detalles técnicos en tu laptop
  });
};

module.exports = errorHandler;