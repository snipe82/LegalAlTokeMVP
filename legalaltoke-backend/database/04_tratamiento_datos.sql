-- Migración 04: Control de aceptación de política de datos personales
-- Fecha: 28 de Mayo de 2026

ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS acepta_tratamiento_datos BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS fecha_aceptacion_datos TIMESTAMP;