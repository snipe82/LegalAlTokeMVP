import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, ArrowLeft, ShieldCheck, HelpCircle } from 'lucide-react';
import { alquilerSchema } from './alquilerSchema';
import { apiClient } from '../../config/api';

const PASOS = [
  { id: 1, titulo: 'Arrendador', descripcion: 'Datos del propietario' },
  { id: 2, titulo: 'Inquilino', descripcion: 'Datos del arrendatario' },
  { id: 3, titulo: 'Inmueble', descripcion: 'Condiciones y pago' }
];

export default function WizardAlquiler({ onTramiteCreado }) {
  const [pasoActual, setPasoActual] = useState(1);
  const [errorServidor, setErrorServidor] = useState(null);
  const [cargando, setCargando] = useState(false);

  const { register, handleSubmit, trigger, formState: { errors } } = useForm({
    resolver: zodResolver(alquilerSchema),
    mode: 'onChange',
  });

  const camposPorPaso = {
    1: ['arrendador_nombre', 'arrendador_dni', 'arrendador_domicilio'],
    2: ['inquilino_nombre', 'inquilino_dni'],
    3: ['inmueble_direccion', 'monto_alquiler_soles', 'duracion_meses']
  };

  const avanzarPaso = async () => {
    const camposValidos = await trigger(camposPorPaso[pasoActual]);
    if (camposValidos) setPasoActual((prev) => Math.min(prev + 1, PASOS.length));
  };

  const retrocederPaso = () => setPasoActual((prev) => Math.max(prev - 1, 1));

  const alEnviarFormulario = async (data) => {
    setCargando(true);
    setErrorServidor(null);

    const payload = {
      codigo_tramite: 'ALQUILER',
      datos_formulario: data,
      con_revision: false
    };

    try {
      const respuesta = await apiClient.post('/documentos', payload);
      onTramiteCreado(respuesta.data.documento || respuesta.data);
    } catch (error) {
      setErrorServidor(error.response?.data?.mensaje || 'Ocurrió un error en el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-card p-6 md:p-8 border border-slate-100">
      <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
        {PASOS.map((p) => (
          <div key={p.id} className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
              pasoActual === p.id ? 'bg-legal-900 text-white' : pasoActual > p.id ? 'bg-toke-accent text-white' : 'bg-slate-100 text-slate-400'
            }`}>
              {p.id}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{p.titulo}</p>
              <p className="text-xs text-slate-400">{p.descripcion}</p>
            </div>
          </div>
        ))}
      </div>

      {errorServidor && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">{errorServidor}</div>}

      <form onSubmit={handleSubmit(alEnviarFormulario)} className="space-y-6">
        {pasoActual === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-legal-900 flex items-center gap-2">
              <ShieldCheck className="text-toke-accent w-5 h-5" /> Datos del Propietario (Arrendador)
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre Completo</label>
              <input type="text" {...register('arrendador_nombre')} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
              {errors.arrendador_nombre && <p className="text-xs text-red-500 mt-1">{errors.arrendador_nombre.message}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">DNI</label>
                <input type="text" maxLength={8} {...register('arrendador_dni')} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
                {errors.arrendador_dni && <p className="text-xs text-red-500 mt-1">{errors.arrendador_dni.message}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Domicilio Legal</label>
                <input type="text" {...register('arrendador_domicilio')} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
                {errors.arrendador_domicilio && <p className="text-xs text-red-500 mt-1">{errors.arrendador_domicilio.message}</p>}
              </div>
            </div>
          </div>
        )}

        {pasoActual === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-legal-900 flex items-center gap-2">
              <ShieldCheck className="text-toke-accent w-5 h-5" /> Datos del Inquilino (Arrendatario)
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre Completo</label>
              <input type="text" {...register('inquilino_nombre')} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
              {errors.inquilino_nombre && <p className="text-xs text-red-500 mt-1">{errors.inquilino_nombre.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">DNI</label>
              <input type="text" maxLength={8} {...register('inquilino_dni')} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
              {errors.inquilino_dni && <p className="text-xs text-red-500 mt-1">{errors.inquilino_dni.message}</p>}
            </div>
          </div>
        )}

        {pasoActual === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-legal-900 flex items-center gap-2">
              <ShieldCheck className="text-toke-accent w-5 h-5" /> Condiciones Contractuales
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Dirección del Inmueble</label>
              <input type="text" {...register('inmueble_direccion')} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
              {errors.inmueble_direccion && <p className="text-xs text-red-500 mt-1">{errors.inmueble_direccion.message}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Mensual (S/.)</label>
                <input type="number" {...register('monto_alquiler_soles', { valueAsNumber: true })} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
                {errors.monto_alquiler_soles && <p className="text-xs text-red-500 mt-1">{errors.monto_alquiler_soles.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Duración (Meses)</label>
                <input type="number" {...register('duracion_meses', { valueAsNumber: true })} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none" />
                {errors.duracion_meses && <p className="text-xs text-red-500 mt-1">{errors.duracion_meses.message}</p>}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button type="button" onClick={retrocederPaso} disabled={pasoActual === 1 || cargando} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${pasoActual === 1 ? 'border-slate-100 text-slate-300 cursor-not-allowed' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <ArrowLeft className="w-4 h-4" /> Anterior
          </button>
          {pasoActual < PASOS.length ? (
            <button type="button" onClick={avanzarPaso} className="flex items-center gap-2 px-5 py-2.5 bg-legal-900 text-white rounded-lg text-sm font-semibold hover:bg-legal-700 transition-colors shadow-sm">
              Siguiente <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="submit" disabled={cargando} className="flex items-center gap-2 px-6 py-2.5 bg-toke-500 text-slate-950 rounded-lg text-sm font-bold hover:bg-toke-400 transition-colors shadow-sm disabled:opacity-50">
              {cargando ? 'Generando...' : 'Generar Documento Al Toke'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}