const express = require('express');
const router = express.Router();
const documentoController = require('../controllers/documentoController');

const { verificarAutenticacion } = require('../middlewares/authMiddleware');
const { validarParametros, validarDatos } = require('../validators/validadorZod');
const { idParamSchema, crearDocumentoSchema, revisarDocumentoSchema } = require('../validators/documentoSchema');

// Rutas base corporativas
router.post('/', verificarAutenticacion, validarDatos(crearDocumentoSchema), documentoController.crearDocumento);
router.get('/', verificarAutenticacion, documentoController.obtenerDocumentos);

// GET /:id -> Cargar metadatos del trámite (incluye estado_pago)
router.get('/:id', verificarAutenticacion, validarParametros(idParamSchema), documentoController.obtenerDocumentoPorId);

// GET /:id/preview -> Devuelve SIEMPRE el HTML parcial con candado visual (Pre-pago)
router.get('/:id/preview', verificarAutenticacion, validarParametros(idParamSchema), documentoController.obtenerVistaPrevia);

// GET /:id/html-completo -> Devuelve el HTML íntegro (Protección estricta Paywall Post-pago)
router.get('/:id/html-completo', verificarAutenticacion, validarParametros(idParamSchema), documentoController.obtenerHtmlCompleto);

// GET /:id/descargar -> Descargar el binario físico .docx (Protección Paywall)
router.get('/:id/descargar', verificarAutenticacion, validarParametros(idParamSchema), documentoController.descargarWord);

// PATCH /:id/revision -> Gestión interna del Staff de Abogados
router.patch('/:id/revision', verificarAutenticacion, validarParametros(idParamSchema), validarDatos(revisarDocumentoSchema), documentoController.revisarDocumento);

module.exports = router;