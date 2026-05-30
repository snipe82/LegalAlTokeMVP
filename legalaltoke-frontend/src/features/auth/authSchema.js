import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export const registroSchema = z.object({
  nombre: z.string().min(3, 'Tu nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Ingresa un correo electrónico válido'),
  telefono: z.string().min(9, 'Ingresa un celular válido (ej. 987654321)'),
  password: z.string().min(6, 'Usa una contraseña de al menos 6 caracteres'),
  // CRÍTICO: Requisito legal obligatorio del backend
  acepta_tratamiento_datos: z.literal(true, {
    errorMap: () => ({ message: 'Debes aceptar los términos (Ley N° 29733)' })
  })
});