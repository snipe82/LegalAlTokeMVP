import { z } from 'zod';

export const alquilerSchema = z.object({
  arrendador_nombre: z.string().min(3, 'Mínimo 3 caracteres'),
  arrendador_dni: z.string().length(8, 'Debe tener 8 dígitos').regex(/^\d+$/, 'Solo números'),
  arrendador_domicilio: z.string().min(10, 'Ingresa una dirección válida'),
  inquilino_nombre: z.string().min(3, 'Mínimo 3 caracteres'),
  inquilino_dni: z.string().length(8, 'Debe tener 8 dígitos').regex(/^\d+$/, 'Solo números'),
  inmueble_direccion: z.string().min(10, 'Ingresa la dirección exacta'),
  monto_alquiler_soles: z.number({ invalid_type_error: 'Debe ser número' }).positive('Debe ser mayor a 0'),
  duracion_meses: z.number({ invalid_type_error: 'Debe ser número' }).int('Número entero').min(1, 'Mínimo 1 mes'),
});