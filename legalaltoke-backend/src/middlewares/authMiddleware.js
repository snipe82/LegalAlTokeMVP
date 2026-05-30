const jwt = require('jsonwebtoken');

const verificarAutenticacion = (req, res, next) => {
  // 1. Buscamos el token en las cookies (gracias al cookie-parser de index.js)
  const token = req.cookies.token;

  // 2. Si no hay token, lo rebotamos inmediatamente
  if (!token) {
    return res.status(401).json({ 
      error: 'Acceso denegado.', 
      mensaje: 'Debes iniciar sesión para realizar esta acción.' 
    });
  }

  try {
    // 3. Verificamos que el token sea real y no haya sido alterado, usando nuestra firma secreta
    const decodificado = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Inyectamos los datos del usuario (id, rol) en la petición para que el controlador los pueda usar
    req.usuario = decodificado;

    // 5. ¡Luz verde! Le decimos a Express que continúe hacia el controlador (ej. descargarWord)
    next();

  } catch (error) {
    // Si el token expiró o es falso (alguien lo inventó)
    return res.status(403).json({ 
      error: 'Sesión inválida o expirada.', 
      mensaje: 'Por favor, vuelve a iniciar sesión.' 
    });
  }
};

module.exports = {
  verificarAutenticacion
};