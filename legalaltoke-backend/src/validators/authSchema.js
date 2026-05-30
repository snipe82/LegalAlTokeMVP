const { z } = require('zod');

// Reglas para el registro actualizadas con la Ley de Datos Personales
const registroSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Debe ser un correo electrónico válido.'),
  telefono: z.string().min(9, 'El teléfono debe tener al menos 9 dígitos.'),
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres.'),
  rol: z.enum(['cliente', 'abogado']).optional(),
  // ¡NUEVO CANDADO LEGAL! Solo acepta explícitamente el valor `true`
  acepta_tratamiento_datos: z.literal(true, {
    errorMap: () => ({ message: 'Es obligatorio aceptar la política de tratamiento de datos personales para registrarte.' })
  })
});

const loginSchema = z.object({
  email: z.string().email('Debe ser un correo electrónico válido.'),
  password: z.string().min(1, 'La contraseña es obligatoria.')
});

module.exports = {
  registroSchema,
  loginSchema
};