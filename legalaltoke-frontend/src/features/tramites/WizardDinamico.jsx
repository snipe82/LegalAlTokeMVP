import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { TRAMITES_CONFIG } from './configTramites';
import { apiClient } from '../../config/api';

// 1. AÑADIMOS usuarioId A LAS PROPIEDADES QUE RECIBE EL COMPONENTE
export default function WizardDinamico({ codigoTramite, usuarioId, onTramiteCreado }) {
  const config = TRAMITES_CONFIG[codigoTramite];
  const [pasoActual, setPasoActual] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState(null);

  const { register, handleSubmit, trigger, formState: { errors } } = useForm({
    resolver: zodResolver(config.schema),
    mode: 'onChange',
  });

  const pasoActivo = config.pasos.find(p => p.id === pasoActual);
  const nombresCamposPasoActual = pasoActivo.campos.map(c => c.name);

  const avanzarPaso = async () => {
    const camposValidos = await trigger(nombresCamposPasoActual);
    if (camposValidos) setPasoActual((prev) => Math.min(prev + 1, config.pasos.length));
  };

  const retrocederPaso = () => setPasoActual((prev) => Math.max(prev - 1, 1));

  const alEnviarFormulario = async (data) => {
    setCargando(true);
    setErrorServidor(null);
    
    // 2. AHORA INYECTAMOS EL ID REAL DEL USUARIO LOGUEADO
    const payload = {
      usuario_id: usuarioId, // ID real que viene desde App.jsx
      codigo_tramite: codigoTramite,
      datos_formulario: data,
      con_revision: false
    };

    try {
      const respuesta = await apiClient.post('/documentos', payload);
      onTramiteCreado(respuesta.data.documento || respuesta.data);
    } catch (error) {
      setErrorServidor(error.response?.data?.mensaje || 'Error al conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    // Agregamos pb-24 (padding bottom) en móviles para que los botones fijos no tapen el último input
    <div className="w-full bg-white rounded-2xl shadow-card p-5 md:p-8 border border-slate-100 relative pb-24 md:pb-8">
      
      {/* Indicador de Pasos optimizado para que no se rompa en pantallas pequeñas */}
      <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4 overflow-x-auto">
        {config.pasos.map((p) => (
          <div key={p.id} className="flex items-center space-x-2 md:space-x-3 shrink-0 mr-4 md:mr-0">
            <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center font-bold text-xs md:text-sm transition-colors ${
              pasoActual === p.id ? 'bg-legal-900 text-white' : pasoActual > p.id ? 'bg-toke-accent text-white' : 'bg-slate-100 text-slate-400'
            }`}>
              {p.id}
            </div>
            <p className={`text-[10px] md:text-xs font-semibold uppercase tracking-wider ${pasoActual >= p.id ? 'text-legal-900' : 'text-slate-400'}`}>
              {p.titulo}
            </p>
          </div>
        ))}
      </div>

      {errorServidor && <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-lg">{errorServidor}</div>}

      <form onSubmit={handleSubmit(alEnviarFormulario)} className="space-y-5 text-left">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pasoActivo.campos.map((campo) => (
            <div key={campo.name} className={`${campo.type === 'text' && campo.name.includes('nombre') ? 'md:col-span-2' : ''}`}>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{campo.label}</label>
              {/* Inputs más altos (py-3) para que sean fáciles de tocar con el dedo (Touch Targets) */}
              <input 
                type={campo.type} 
                maxLength={campo.maxLength}
                placeholder={campo.placeholder}
                {...register(campo.name, { valueAsNumber: campo.type === 'number' })} 
                className="w-full px-4 py-3 md:py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none text-[16px] md:text-sm" 
              />
              {errors[campo.name] && <p className="text-xs text-red-500 mt-1">{errors[campo.name].message}</p>}
            </div>
          ))}
        </div>

        {/* AJUSTE MOBILE: Contenedor de Botones Fijo en la parte inferior para celulares, estático en Desktop */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:relative md:bottom-auto md:left-auto md:right-auto md:p-0 md:bg-transparent md:border-none md:pt-6 flex items-center justify-between z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:shadow-none">
          <button type="button" onClick={retrocederPaso} disabled={pasoActual === 1 || cargando} className="flex items-center gap-2 px-4 py-3 md:py-2 rounded-lg text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50">
            <ArrowLeft className="w-4 h-4" /> <span className="hidden md:inline">Anterior</span>
          </button>
          
          {pasoActual < config.pasos.length ? (
            <button type="button" onClick={avanzarPaso} className="flex items-center gap-2 px-6 py-3 md:py-2.5 bg-legal-900 text-white rounded-lg text-sm font-semibold hover:bg-legal-700 w-full md:w-auto ml-4 justify-center">
              Siguiente <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="submit" disabled={cargando} className="flex items-center gap-2 px-6 py-3 md:py-2.5 bg-toke-500 text-slate-950 rounded-lg text-sm font-bold hover:bg-toke-400 shadow-sm disabled:opacity-50 w-full md:w-auto ml-4 justify-center">
              {cargando ? 'Generando...' : 'Generar Al Toke'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}