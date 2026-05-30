const express = require('express');
const router = express.Router();
const soporteController = require('../controllers/soporteController');
const { verificarAutenticacion } = require('../middlewares/authMiddleware');

// Endpoint Público para la sección de Ayuda/FAQ
router.get('/faqs', soporteController.obtenerFaqs);

// Endpoint Protegido para enviar sugerencias o reportar bugs
router.post('/feedback', verificarAutenticacion, soporteController.enviarFeedback);

module.exports = router;