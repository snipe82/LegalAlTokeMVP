-- Migración 03: Añadiendo control de acceso a usuarios
-- Fecha: 26 de Mayo de 2026

ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);