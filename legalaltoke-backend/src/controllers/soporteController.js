const db = require('../config/db');

// [1] GET /api/soporte/faqs -> Lee directamente de la Base de Datos
const obtenerFaqs = async (req, res) => {
  try {
    // Traemos solo las preguntas que estén marcadas como activas
    const resultado = await db.query(
      'SELECT id, pregunta, respuesta FROM faqs WHERE activo = true ORDER BY id ASC'
    );
    
    return res.status(200).json(resultado.rows);
  } catch (error) {
    console.error('Error al obtener FAQs desde la BD:', error);
    return res.status(500).json({ error: 'Error interno al cargar las preguntas frecuentes.' });
  }
};

// [2] POST /api/soporte/feedback -> Recibe y almacena los reportes de los usuarios
const enviarFeedback = async (req, res) => {
  const { tipo, mensaje } = req.body;
  const usuario_id = req.usuario.id; // Extraído de forma segura desde el middleware de auth

  if (!tipo || !mensaje) {
    return res.status(400).json({ error: 'El tipo de reporte y el mensaje son campos obligatorios.' });
  }

  try {
    const nuevoFeedback = await db.query(
      `INSERT INTO feedbacks (usuario_id, tipo, mensaje) VALUES ($1, $2, $3) RETURNING id, fecha_creacion`,
      [usuario_id, tipo, mensaje]
    );

    return res.status(201).json({
      success: true,
      mensaje: '¡Muchas gracias! Tu feedback ha sido registrado. Nuestro equipo lo revisará para seguir mejorando la app.',
      ticket_id: nuevoFeedback.rows[0].id
    });
  } catch (error) {
    console.error('Error al registrar feedback en la BD:', error);
    return res.status(500).json({ error: 'Error interno al procesar el formulario de feedback.' });
  }
};

module.exports = {
  obtenerFaqs,
  enviarFeedback
};