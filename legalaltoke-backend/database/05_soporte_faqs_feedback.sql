-- ==============================================================================
-- VERSIÓN 05: Módulo de Soporte (FAQs estáticas y Tabla de Feedbacks)
-- Autor: Equipo Backend LegalAlToke
-- Fecha: Mayo 2026
-- ==============================================================================

-- 1. Tabla para las Preguntas Frecuentes (FAQs)
CREATE TABLE IF NOT EXISTS faqs (
    id SERIAL PRIMARY KEY,
    pregunta VARCHAR(255) NOT NULL,
    respuesta TEXT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla para recibir el Feedback y reportes de los usuarios
CREATE TABLE IF NOT EXISTS feedbacks (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    tipo VARCHAR(50) NOT NULL, -- Valores esperados: 'bug', 'sugerencia', 'duda'
    mensaje TEXT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Datos iniciales (Seed) para la tabla de FAQs
INSERT INTO faqs (pregunta, respuesta) VALUES 
(
  '¿Cómo funciona LegalAlToke?', 
  'Es súper sencillo: eliges el trámite que necesitas, respondes un cuestionario dinámico adaptado a tu caso y nuestro sistema automatizado redactará el documento con estándares legales peruanos en segundos. Tras procesar el pago, podrás visualizarlo y descargarlo.'
),
(
  '¿Los documentos generados tienen validez legal en el Perú?', 
  'Sí, totalmente. Todas nuestras plantillas base han sido estructuradas, revisadas y visadas por abogados colegiados. Ten en cuenta que ciertos trámites (como la Constitución de una SAC) generan una "minuta" que luego deberás firmar y llevar a una notaría para elevarla a Escritura Pública.'
),
(
  '¿Puedo modificar el documento después de descargarlo?', 
  '¡Por supuesto! Al realizar el pago, el sistema te da acceso a la descarga del archivo en formato Word (.docx) completamente abierto y editable, para que tú o tu abogado de confianza puedan hacer los ajustes manuales que consideren necesarios.'
),
(
  '¿Qué pasa si el sistema se queda cargando al generar mi documento?', 
  'Nuestro motor compila documentos complejos en segundo plano. El sistema cuenta con un mecanismo automático que refresca la pantalla cada pocos segundos. Si experimentas una espera inusual, puedes usar el formulario de Feedback para reportarlo y nuestro equipo técnico lo resolverá de inmediato.'
);