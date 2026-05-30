const db = require('../config/db');

// 1. MOCK: Generar Token de Sesión (El Backend le pide permiso a Niubiz)
const generarSesionNiubiz = async (req, res) => {
  const { id } = req.params; // ID del documento a pagar

  try {
    // Verificamos que el documento exista y sea del usuario
    const docRes = await db.query('SELECT estado_pago FROM documentos WHERE id = $1 AND usuario_id = $2', [id, req.usuario.id]);
    
    if (docRes.rows.length === 0) {
      return res.status(404).json({ error: 'Documento no encontrado o no autorizado.' });
    }

    if (docRes.rows[0].estado_pago === 'pagado') {
      return res.status(400).json({ error: 'Este documento ya se encuentra pagado.' });
    }

    // SIMULACIÓN: Aquí en el futuro haríamos un POST a la API de Niubiz con nuestras credenciales.
    // Por ahora, inventamos un token temporal para que el Frontend levante su pasarela visual.
    const mockSessionToken = `niubiz_session_${Math.random().toString(36).substring(2, 15)}`;

    res.json({
      mensaje: 'Sesión de pago generada exitosamente.',
      sessionToken: mockSessionToken,
      merchantId: 'MOCK_MERCHANT_12345' // Simulamos el ID de comercio que Niubiz te dará
    });

  } catch (error) {
    console.error('Error al generar sesión:', error);
    res.status(500).json({ error: 'Error interno al generar sesión de pago.' });
  }
};

// 2. MOCK: Autorizar el Pago (El Frontend nos manda el token de la tarjeta cobrada)
const autorizarPagoNiubiz = async (req, res) => {
  const { id } = req.params;
  const { transactionToken } = req.body;

  if (!transactionToken) {
    return res.status(400).json({ error: 'Token de transacción requerido.' });
  }

  try {
    // 1. Buscamos el documento para saber su plan (con o sin revisión)
    const docRes = await db.query('SELECT id, con_revision, estado_pago FROM documentos WHERE id = $1', [id]);
    
    if (docRes.rows.length === 0) {
      return res.status(404).json({ error: 'Documento no encontrado.' });
    }

    const documento = docRes.rows[0];

    // Doble check por si acaso vuelven a disparar el POST
    if (documento.estado_pago === 'pagado') {
      return res.status(200).json({
        mensaje: 'Este pago ya había sido procesado previamente.',
        nuevo_estado: documento.estado
      });
    }

    // SIMULACIÓN: Niubiz aprueba el pago exitosamente...
    const nuevoEstadoLegal = documento.con_revision ? 'pendiente_revision' : 'aprobado';

    // 2. Impactamos la base de datos
    await db.query(
      `UPDATE documentos 
       SET estado_pago = 'pagado', estado = $1, fecha_actualizacion = CURRENT_TIMESTAMP 
       WHERE id = $2`,
      [nuevoEstadoLegal, id]
    );

    // 3. RETORNO INMEDIATO (Cierra la petición para que React quite el spinner)
    return res.status(200).json({
      success: true,
      mensaje: '¡Pago procesado y verificado con éxito!',
      nuevo_estado: nuevoEstadoLegal
    });

  } catch (error) {
    console.error('Error crítico al autorizar pago:', error);
    // Si hay error, también cerramos la petición obligatoriamente para evitar el cuelgue
    return res.status(500).json({ error: 'Error al procesar la autorización del pago.' });
  }
};

// 3. MOCK: Webhook (Notificación en segundo plano)
const webhookNiubiz = async (req, res) => {
  // Los webhooks son llamados por los servidores de Niubiz, NO por el usuario.
  // Por lo tanto, no usan nuestro JWT. Usan firmas criptográficas u otros métodos que validaremos a futuro.
  const eventoDeNiubiz = req.body;

  console.log('🔔 [WEBHOOK NIUBIZ] Evento recibido en segundo plano:', eventoDeNiubiz);

  // Respondemos rápido con un 200 OK para que Niubiz sepa que recibimos el mensaje y no nos vuelva a notificar.
  res.status(200).send('Webhook recibido');
};

module.exports = {
  generarSesionNiubiz,
  autorizarPagoNiubiz,
  webhookNiubiz
};