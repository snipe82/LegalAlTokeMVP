import React from 'react';
import { FileText, Building2, AlertOctagon, CheckCircle2, ArrowRight } from 'lucide-react';

const TRAMITES = [
  {
    codigo: 'ALQUILER',
    titulo: 'Contrato de Arrendamiento',
    descripcion: 'Asegura tu propiedad. Incluye blindaje legal para recuperación rápida del inmueble.',
    icono: FileText,
    beneficios: [
      'Cláusula de Allanamiento Futuro',
      'Desalojo Notarial (Ley N° 30933)',
      'Estructura 100% legalizada'
    ]
  },
  {
    codigo: 'SAC_CONSTITUCION',
    titulo: 'Constitución de Empresa (SAC)',
    descripcion: 'Formaliza tu negocio al instante. Minuta completa lista para elevar a Registros Públicos.',
    icono: Building2,
    beneficios: [
      'Pacto Social y Estatutos',
      'Régimen ágil sin Directorio (Art. 247°)',
      'Adaptado a la Ley General de Sociedades'
    ]
  },
  {
    codigo: 'CARTA_NOTARIAL',
    titulo: 'Requerimiento de Deuda',
    descripcion: 'Exige tus pagos de manera formal y prepara el camino para acciones judiciales.',
    icono: AlertOctagon,
    beneficios: [
      'Intimación en mora formal',
      'Plazo perentorio de 72 horas',
      'Sustento bajo Art. 1333° Código Civil'
    ]
  }
];

export default function CatalogoTramites({ onSeleccionarTramite }) {
  return (
    <div className="w-full max-w-6xl mx-auto py-8">
      <div className="text-center mb-12">
        <h2 className="text-2xl md:text-3xl font-bold text-legal-900 mb-4">
          Selecciona el trámite que necesitas
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Todos nuestros documentos son generados con estructuras legales blindadas bajo el marco normativo de la República del Perú[cite: 54].
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TRAMITES.map((tramite) => {
          const Icono = tramite.icono;
          return (
            <div 
              key={tramite.codigo} 
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-lg hover:border-legal-500 transition-all duration-300 flex flex-col h-full group cursor-pointer"
              onClick={() => onSeleccionarTramite(tramite.codigo)}
            >
              <div className="w-12 h-12 bg-legal-50 text-legal-700 rounded-xl flex items-center justify-center mb-6 group-hover:bg-legal-700 group-hover:text-white transition-colors">
                <Icono className="w-6 h-6" />
              </div>
              
              <h3 className="text-xl font-bold text-legal-900 mb-2">{tramite.titulo}</h3>
              <p className="text-sm text-slate-500 mb-6 flex-grow">{tramite.descripcion}</p>
              
              <div className="space-y-2 mb-8">
                {tramite.beneficios.map((beneficio, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-toke-accent mt-0.5 flex-shrink-0" />
                    <span className="text-xs font-medium text-slate-700 leading-tight">{beneficio}</span>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 text-legal-900 rounded-lg text-sm font-semibold group-hover:bg-toke-500 transition-colors">
                Iniciar Trámite <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}