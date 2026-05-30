import React, { useState, useEffect } from 'react';
import { apiClient } from '../../config/api';
import { FileText, Eye, AlertCircle, Clock, CheckCircle } from 'lucide-react';

export default function MisTramites({ onVerTramite }) {
  const [tramites, setTramites] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarTramites = async () => {
      try {
        const respuesta = await apiClient.get('/documentos');
        const lista = Array.isArray(respuesta.data) ? respuesta.data : (respuesta.data.documentos || []);
        setTramites(lista);
      } catch (err) {
        setError('No se pudieron cargar tus trámites. Intenta nuevamente.');
      } finally {
        setCargando(false);
      }
    };

    cargarTramites();
  }, []);

  const renderEstadoLegal = (estado) => {
    switch (estado) {
      case 'aprobado':
        return <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-bold"><CheckCircle className="w-3 h-3" /> Aprobado</span>;
      case 'pendiente_revision':
        return <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full text-xs font-bold"><Clock className="w-3 h-3" /> En Revisión</span>;
      case 'observado':
        return <span className="flex items-center gap-1 bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-bold"><AlertCircle className="w-3 h-3" /> Observado</span>;
      default:
        return <span className="flex items-center gap-1 bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full text-xs font-bold">Borrador</span>;
    }
  };

  const renderEstadoPago = (estadoPago) => {
    return estadoPago === 'pagado' 
      ? <span className="text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Pagado</span>
      : <span className="text-amber-600 text-xs font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Pendiente</span>;
  };

  if (cargando) {
    return (
      <div className="w-full flex justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-legal-900 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
      <div className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div>
          <h2 className="text-xl font-black text-legal-900">Mis Trámites</h2>
          <p className="text-sm text-slate-500 mt-1">Historial de documentos legales generados.</p>
        </div>
      </div>

      {error ? (
        <div className="p-8 text-center text-red-500">{error}</div>
      ) : tramites.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center">
          <FileText className="w-12 h-12 text-slate-200 mb-4" />
          <p className="text-slate-500 font-medium">Aún no has ganado ningún documento.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Tipo de Trámite</th>
                <th className="px-6 py-4">Estado Legal</th>
                <th className="px-6 py-4">Pago</th>
                <th className="px-6 py-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tramites.map((tramite) => (
                <tr key={tramite.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-sm text-legal-700 font-bold">#{tramite.id}</td>
                  
                  {/* CORRECCIÓN INTERNA: Leemos directo la llave 'nombre_tramite' enviada por tu API */}
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">
                    {tramite.nombre_tramite || 'Trámite sin especificar'}
                  </td>
                  
                  <td className="px-6 py-4">{renderEstadoLegal(tramite.estado)}</td>
                  <td className="px-6 py-4">{renderEstadoPago(tramite.estado_pago)}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onVerTramite(tramite.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-legal-50 text-legal-700 hover:bg-legal-700 hover:text-white rounded text-sm font-semibold transition-colors"
                    >
                      <Eye className="w-4 h-4" /> Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}