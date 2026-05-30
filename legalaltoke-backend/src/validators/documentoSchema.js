const { z } = require('zod');

// 1. Validar la creación de un nuevo documento
const crearDocumentoSchema = z.object({
  usuario_id: z.number().int().positive('El ID de usuario debe ser un número válido.'),
  codigo_tramite: z.enum(['ALQUILER', 'SAC_CONSTITUCION', 'CARTA_NOTARIAL'], {
    errorMap: () => ({ message: 'El código de trámite no es válido o no existe en el sistema.' })
  }),
  // datos_formulario es un objeto. Aquí podríamos ser más estrictos por cada trámite luego.
  datos_formulario: z.record(z.any(), { required_error: 'Los datos del formulario son obligatorios.' }),
  con_revision: z.boolean().optional(),
  con_asesoria: z.boolean().optional()
});

// 2. Validar la revisión del abogado
const revisarDocumentoSchema = z.object({
  abogado_id: z.number().int().positive('ID de abogado requerido.'),
  nuevo_estado: z.enum(['aprobado', 'observado'], {
    errorMap: () => ({ message: 'El estado de revisión debe ser "aprobado" o "observado".' })
  }),
  comentarios_abogado: z.string().optional()
}).refine((data) => {
  // Regla de negocio inteligente: Si el abogado "observa", DEBE dejar un comentario sí o sí.
  if (data.nuevo_estado === 'observado' && (!data.comentarios_abogado || data.comentarios_abogado.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: 'Si el documento es observado, es obligatorio dejar un comentario.',
  path: ['comentarios_abogado']
});

// 3. Validar el ID en la URL (Sirve para descargar documentos o confirmar pagos)
const idParamSchema = z.object({
  // Convertimos el string de la URL a número y validamos que sea entero
  id: z.string().regex(/^\d+$/, 'El ID en la URL debe ser un número entero válido.')
});

module.exports = {
  crearDocumentoSchema,
  revisarDocumentoSchema,
  idParamSchema
};