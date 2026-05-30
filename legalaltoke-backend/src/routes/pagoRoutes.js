const express = require('express');
const router = express.Router();
const pagoController = require('../controllers/pagoController');

const { verificarAutenticacion } = require('../middlewares/authMiddleware');
const { validarParametros, validarDatos } = require('../validators/validadorZod');
const { idParamSchema } = require('../validators/documentoSchema');
const { z } = require('zod');

// Validador rápido para el body de autorización
const autorizarSchema = z.object({
  transactionToken: z.string().min(1, 'El token de transacción es obligatorio.')
});

// 1. El Frontend pide una sesión para armar la pasarela
router.get('/:id/sesion', 
  verificarAutenticacion, 
  validarParametros(idParamSchema), 
  pagoController.generarSesionNiubiz
);

// 2. El Frontend envía el token de la tarjeta cobrada para confirmar
router.post('/:id/autorizar', 
  verificarAutenticacion, 
  validarParametros(idParamSchema), 
  validarDatos(autorizarSchema),
  pagoController.autorizarPagoNiubiz
);

// 3. Ruta pública (sin JWT) exclusiva para que Niubiz nos notifique en segundo plano
router.post('/webhook', pagoController.webhookNiubiz);

module.exports = router;