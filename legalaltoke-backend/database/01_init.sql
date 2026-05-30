-- 1. Extensiones necesarias (para generar IDs seguros si lo deseas, o usar serial)
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    rol VARCHAR(20) DEFAULT 'cliente', -- 'cliente' o 'abogado'
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla para saber qué tipos de documentos manejamos
CREATE TABLE IF NOT EXISTS plantillas (
    id SERIAL PRIMARY KEY,
    nombre_tramite VARCHAR(100) NOT NULL, -- 'Contrato de Alquiler', 'Constitución de SAC', etc.
    codigo_tramite VARCHAR(50) UNIQUE NOT NULL, -- 'ALQUILER', 'SAC_CONSTITUCION', 'CARTA_NOTARIAL'
    precio DECIMAL(10,2) NOT NULL,
    activo BOOLEAN DEFAULT TRUE
);

-- 3. La tabla maestra: Aquí ocurre la magia híbrida
CREATE TABLE IF NOT EXISTS documentos (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id),
    plantilla_id INT REFERENCES plantillas(id),
    
    -- LA CLAVE: JSONB nos permite guardar las respuestas del formulario de React 
    -- sin importar si cambian las preguntas. Cero rigidez, full flexibilidad.
    datos_formulario JSONB NOT NULL, 
    
    -- Flujo del MVP: 'borrador', 'pendiente_revision', 'aprobado', 'observado'
    estado VARCHAR(30) DEFAULT 'borrador', 
    
    abogado_id INT REFERENCES usuarios(id), -- Abogado asignado a revisar
    comentarios_abogado TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);