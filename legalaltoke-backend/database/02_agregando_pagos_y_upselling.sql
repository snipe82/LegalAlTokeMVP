-- Migración 02: Añadiendo control de pagos y servicios adicionales (Upselling)
-- Fecha: 26 de Mayo de 2026

ALTER TABLE documentos 
ADD COLUMN IF NOT EXISTS estado_pago VARCHAR(20) DEFAULT 'pendiente', 
ADD COLUMN IF NOT EXISTS con_revision BOOLEAN DEFAULT false, 
ADD COLUMN IF NOT EXISTS con_asesoria BOOLEAN DEFAULT false;