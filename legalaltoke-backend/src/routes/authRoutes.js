const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Importamos el límite estricto de seguridad
const { authLimiter } = require('../middlewares/rateLimiter');

// Importamos nuestras herramientas de validación de Zod
const { validarDatos } = require('../validators/validadorZod');
const { registroSchema, loginSchema } = require('../validators/authSchema');

// Le aplicamos el limitador y luego el validador ANTES de llegar al controlador
router.post('/registro', authLimiter, validarDatos(registroSchema), authController.registro);
router.post('/login', authLimiter, validarDatos(loginSchema), authController.login);
router.post('/logout', authController.logout);

module.exports = router;