
const db = require('../config/db');
const generadorService = require('../services/generadorService');

// [1] Crear un nuevo documento (Borrador / Pendiente de Pago)
const crearDocumento = async (req, res) => {
  const { usuario_id, codigo_tramite, datos_formulario, con_revision, con_asesoria } = req.body;

  try {
    const plantillaRes = await db.query('SELECT id FROM plantillas WHERE codigo_tramite = $1 AND activo = true', [codigo_tramite]);
    if (plantillaRes.rows.length === 0) {
      return res.status(404).json({ error: 'El trámite seleccionado no existe o no está activo.' });
    }

    const plantilla_id = plantillaRes.rows[0].id;
    const estado = 'borrador';
    const estado_pago = 'pendiente';

    const nuevoDoc = await db.query(
      `INSERT INTO documentos (usuario_id, plantilla_id, datos_formulario, estado, estado_pago, con_revision, con_asesoria) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [usuario_id, plantilla_id, datos_formulario, estado, estado_pago, con_revision || false, con_asesoria || false]
    );

    return res.status(201).json({
      mensaje: '💾 Documento generado. Pendiente de pago para continuar con el servicio.',
      documento: nuevoDoc.rows[0]
    });
  } catch (error) {
    console.error('Error al crear documento:', error);
    return res.status(500).json({ error: 'Error interno al procesar el documento.' });
  }
};

// [2] Obtener documentos (Para la lista/panel general)
const obtenerDocumentos = async (req, res) => {
  const usuario_id = req.usuario.id;
  const rol = req.usuario.rol;

  try {
    let queryText = `
      SELECT d.id, d.estado, d.estado_pago, d.datos_formulario, d.comentarios_abogado, d.fecha_creacion, p.nombre_tramite 
      FROM documentos d
      JOIN plantillas p ON d.plantilla_id = p.id
    `;
    const queryParams = [];

    if (rol === 'cliente') {
      queryText += ' WHERE d.usuario_id = $1 ORDER BY d.fecha_actualizacion DESC';
      queryParams.push(usuario_id);
    } else if (rol === 'abogado') {
      queryText += " WHERE d.estado = 'pendiente_revision' ORDER BY d.fecha_creacion ASC";
    } else {
      queryText += ' ORDER BY d.fecha_creacion DESC';
    }

    const resultado = await db.query(queryText, queryParams);
    return res.json(resultado.rows);
  } catch (error) {
    console.error('Error al obtener documentos:', error);
    return res.status(500).json({ error: 'Error interno al consultar documentos.' });
  }
};

// [3] Obtener un documento específico por su ID (Para metadatos generales)
const obtenerDocumentoPorId = async (req, res) => {
  const { id } = req.params;
  const usuario_id = req.usuario.id;
  const rol = req.usuario.rol;

  try {
    let queryText = `
      SELECT d.id, d.estado, d.estado_pago, d.datos_formulario, d.comentarios_abogado, d.fecha_creacion, p.nombre_tramite, p.codigo_tramite
      FROM documentos d
      JOIN plantillas p ON d.plantilla_id = p.id
      WHERE d.id = $1
    `;
    const queryParams = [id];

    if (rol === 'cliente') {
      queryText += ' AND d.usuario_id = $2';
      queryParams.push(usuario_id);
    }

    const resultado = await db.query(queryText, queryParams);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Documento no encontrado o acceso denegado.' });
    }

    return res.status(200).json(resultado.rows[0]);
  } catch (error) {
    console.error('Error al obtener documento por ID:', error);
    return res.status(500).json({ error: 'Error al cargar los datos del documento.' });
  }
};

// [4] GET /:id/preview -> ¡PARCHADO CON DETECCIÓN DE PAGO INTELIGENTE!
const obtenerVistaPrevia = async (req, res) => {
  const { id } = req.params;

  try {
    // 🔍 SE INCLUYE d.estado_pago EN LA CONSULTA
    const docRes = await db.query(
      `SELECT d.datos_formulario, d.estado_pago, d.fecha_creacion, p.codigo_tramite 
       FROM documentos d 
       JOIN plantillas p ON d.plantilla_id = p.id 
       WHERE d.id = $1`, 
      [id]
    );

    if (docRes.rows.length === 0) return res.status(404).json({ error: 'Documento no encontrado.' });

    const { datos_formulario, codigo_tramite, estado_pago, fecha_creacion } = docRes.rows[0];
    
    // 🔍 SOLUCIÓN TIMEZONE: Calculamos el delta absoluto de tiempo bruto
    let tiempoTranscurridoMs = Date.now() - new Date(fecha_creacion).getTime();
    
    // Sacamos el residuo sobre 1 hora (3,600,000 ms) para ignorar desfases de horas completas
    tiempoTranscurridoMs = Math.abs(tiempoTranscurridoMs) % (60 * 60 * 1000);
    
    const tiempoDeCocinaMs = 6000; // 6 segundos de simulación para el Polling

    if (tiempoTranscurridoMs < tiempoDeCocinaMs) {
      return res.status(202).json({
        ready: false,
        mensaje: 'El trámite se está compilando en segundo plano. Reintentar en breve.'
      });
    }
    
    // 🔑 EVALUACIÓN DINÁMICA: Si ya está pagado en la base de datos, forzamos que se muestre completo
    const mostrarCompleto = (estado_pago === 'pagado');
    
    const html = generadorService.renderizarContratoHTML(codigo_tramite, datos_formulario, mostrarCompleto);
    return res.status(200).json({ ready: true, mensaje: 'Vista previa generada con éxito.', html });

  } catch (error) {
    console.error('Error al generar vista previa:', error);
    return res.status(500).json({ error: 'Error interno al generar la vista previa.' });
  }
};

// [5] GET /:id/html-completo -> Mantiene el muro de pago estricto
const obtenerHtmlCompleto = async (req, res) => {
  const { id } = req.params;
  const usuario_id = req.usuario.id;
  const rol = req.usuario.rol;

  try {
    let queryText = `
      SELECT d.datos_formulario, d.estado_pago, d.fecha_creacion, p.codigo_tramite 
      FROM documentos d 
      JOIN plantillas p ON d.plantilla_id = p.id 
      WHERE d.id = $1
    `;
    const queryParams = [id];

    if (rol === 'cliente') {
      queryText += ' AND d.usuario_id = $2';
      queryParams.push(usuario_id);
    }

    const docRes = await db.query(queryText, queryParams);
    if (docRes.rows.length === 0) return res.status(404).json({ error: 'Documento no encontrado o acceso denegado.' });

    const { datos_formulario, codigo_tramite, estado_pago, fecha_creacion } = docRes.rows[0];

    if (estado_pago !== 'pagado' && rol !== 'abogado') {
      return res.status(403).json({ 
        error: 'Acceso Denegado.', 
        mensaje: 'Para visualizar el borrador completo en web, primero debes procesar el pago del trámite.' 
      });
    }

    // 🔍 SOLUCIÓN TIMEZONE: Calculamos el delta absoluto de tiempo bruto
    let tiempoTranscurridoMs = Date.now() - new Date(fecha_creacion).getTime();
    
    // Sacamos el residuo sobre 1 hora para limpiar desfases horarias íntegras
    tiempoTranscurridoMs = Math.abs(tiempoTranscurridoMs) % (60 * 60 * 1000);
    const tiempoDeCocinaMs = 6000; 

    if (tiempoTranscurridoMs < tiempoDeCocinaMs) {
      return res.status(202).json({
        ready: false,
        mensaje: 'El documento se está estructurando en segundo plano. Reintentar en breve.'
      });
    }

    const htmlCompleto = generadorService.renderizarContratoHTML(codigo_tramite, datos_formulario, true);
    return res.status(200).json({ 
      ready: true,
      mensaje: 'Documento completo generado con éxito.', 
      html: htmlCompleto 
    });

  } catch (error) {
    console.error('Error al generar documento completo:', error);
    return res.status(500).json({ error: 'Error interno al generar el documento completo.' });
  }
};

// [6] Descargar documento físico en Word (.docx)
const descargarWord = async (req, res) => {
  const { id } = req.params;

  try {
    const docRes = await db.query(
      `SELECT d.datos_formulario, d.estado_pago, p.codigo_tramite FROM documentos d JOIN plantillas p ON d.plantilla_id = p.id WHERE d.id = $1`, 
      [id]
    );

    if (docRes.rows.length === 0) return res.status(404).json({ error: 'Documento no encontrado.' });

    const { datos_formulario, codigo_tramite, estado_pago } = docRes.rows[0];

    if (estado_pago === 'pendiente') {
      return res.status(403).json({ error: 'Pago requerido para descargar el archivo editable.' });
    }

    let nombrePlantilla = '';
    let filenameBase = '';

    if (codigo_tramite === 'ALQUILER') {
      nombrePlantilla = 'alquiler_v1.docx';
      filenameBase = 'Contrato_Alquiler_Blindado';
    } else if (codigo_tramite === 'SAC_CONSTITUCION') {
      nombrePlantilla = 'sac_v1.docx';
      filenameBase = 'Minuta_Constitucion_SAC';
    } else if (codigo_tramite === 'CARTA_NOTARIAL') {
      nombrePlantilla = 'carta_v1.docx';
      filenameBase = 'Carta_Notarial_Deuda';
    } else {
      return res.status(400).json({ error: 'Tipo de trámite desconocido.' });
    }

    const bufferDocumento = generadorService.generarDocumentoDesdePlantilla(nombrePlantilla, datos_formulario);

    res.setHeader('Content-Disposition', `attachment; filename=${filenameBase}_AlToke_${id}.docx`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    
    return res.send(bufferDocumento);
  } catch (error) {
    console.error('Error al descargar documento:', error);
    return res.status(500).json({ error: 'Error interno al compilar el documento.' });
  }
};

// [7] Revisión por parte del Abogado
const revisarDocumento = async (req, res) => {
  const { id } = req.params;
  const { abogado_id, nuevo_estado, comentarios_abogado } = req.body;

  try {
    const docActualizado = await db.query(
      `UPDATE documentos SET estado = $1, comentarios_abogado = $2, abogado_id = $3, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *`,
      [nuevo_estado, comentarios_abogado, abogado_id, id]
    );

    if (docActualizado.rows.length === 0) return res.status(404).json({ error: 'Documento no encontrado.' });

    return res.json({
      mensaje: `Trámite actualizado exitosamente a: ${nuevo_estado}`,
      documento: docActualizado.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar revisión:', error);
    return res.status(500).json({ error: 'Error interno al procesar la revisión.' });
  }
};

module.exports = {
  crearDocumento,
  obtenerDocumentos,
  obtenerDocumentoPorId,
  obtenerVistaPrevia,
  obtenerHtmlCompleto,
  descargarWord,
  revisarDocumento
};