// Middleware para validar el req.body (ej: POST de creación)
const validarDatos = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    const erroresLimpios = error.errors.map(err => ({
      campo: err.path.join('.'),
      mensaje: err.message
    }));
    return res.status(400).json({ error: 'Datos inválidos o incompletos.', detalles: erroresLimpios });
  }
};

// Middleware para validar el req.params (ej: validar el ID en la URL)
const validarParametros = (schema) => (req, res, next) => {
  try {
    schema.parse(req.params);
    next();
  } catch (error) {
    return res.status(400).json({ error: 'Parámetros de URL inválidos.', detalle: error.errors[0].message });
  }
};

module.exports = { validarDatos, validarParametros };