import { z } from 'zod';

// 1. ESQUEMAS DE VALIDACIÓN ZOD (Reglas de Negocio)
const alquilerSchema = z.object({
  arrendador_nombre: z.string().min(3, 'Requerido'),
  arrendador_dni: z.string().length(8, 'Debe tener 8 dígitos').regex(/^\d+$/, 'Solo números'),
  inquilino_nombre: z.string().min(3, 'Requerido'),
  monto_alquiler_soles: z.number({ invalid_type_error: 'Debe ser número' }).positive('Mayor a 0'),
});

const sacSchema = z.object({
  razon_social: z.string().min(4, 'Ej. Mi Empresa SAC'),
  capital_social_soles: z.number({ invalid_type_error: 'Debe ser número' }).positive('Mayor a 0'),
  gerente_nombre: z.string().min(3, 'Requerido'),
  gerente_dni: z.string().length(8, 'Debe tener 8 dígitos'),
});

const cartaNotarialSchema = z.object({
  remitente_nombre: z.string().min(3, 'Requerido'),
  deudor_nombre: z.string().min(3, 'Requerido'),
  monto_deuda_soles: z.number({ invalid_type_error: 'Debe ser número' }).positive('Mayor a 0'),
  motivo_deuda: z.string().min(10, 'Detalla el motivo (ej. Préstamo impago)'),
});

// 2. MAPEO VISUAL (Cómo se pintan los formularios en la pantalla)
export const TRAMITES_CONFIG = {
  ALQUILER: {
    schema: alquilerSchema,
    pasos: [
      {
        id: 1, titulo: 'Partes',
        campos: [
          { name: 'arrendador_nombre', label: 'Nombre del Propietario', type: 'text', placeholder: 'Juan Pérez' },
          { name: 'arrendador_dni', label: 'DNI del Propietario', type: 'text', maxLength: 8 },
          { name: 'inquilino_nombre', label: 'Nombre del Inquilino', type: 'text', placeholder: 'María López' },
        ]
      },
      {
        id: 2, titulo: 'Contrato',
        campos: [
          { name: 'monto_alquiler_soles', label: 'Monto de Alquiler Mensual (S/.)', type: 'number', placeholder: '1500' },
        ]
      }
    ]
  },
  SAC_CONSTITUCION: {
    schema: sacSchema,
    pasos: [
      {
        id: 1, titulo: 'La Empresa',
        campos: [
          { name: 'razon_social', label: 'Razón Social (Sin incluir "S.A.C.")', type: 'text', placeholder: 'Inversiones Globales' },
          { name: 'capital_social_soles', label: 'Capital Social (S/.)', type: 'number', placeholder: '1000' },
        ]
      },
      {
        id: 2, titulo: 'Gerencia',
        campos: [
          { name: 'gerente_nombre', label: 'Nombre del Gerente General', type: 'text' },
          { name: 'gerente_dni', label: 'DNI del Gerente', type: 'text', maxLength: 8 },
        ]
      }
    ]
  },
  CARTA_NOTARIAL: {
    schema: cartaNotarialSchema,
    pasos: [
      {
        id: 1, titulo: 'Involucrados',
        campos: [
          { name: 'remitente_nombre', label: 'Tu Nombre (Acreedor)', type: 'text' },
          { name: 'deudor_nombre', label: 'Nombre del Deudor', type: 'text' },
        ]
      },
      {
        id: 2, titulo: 'La Deuda',
        campos: [
          { name: 'monto_deuda_soles', label: 'Monto Adeudado (S/.)', type: 'number' },
          { name: 'motivo_deuda', label: 'Motivo / Concepto', type: 'text', placeholder: 'Factura N° 001-456 impaga' },
        ]
      }
    ]
  }
};