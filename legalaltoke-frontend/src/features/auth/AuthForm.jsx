import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, Mail, Lock, User, Phone } from 'lucide-react';
import { loginSchema, registroSchema } from './authSchema';
import { apiClient } from '../../config/api';

export default function AuthForm({ onAuthExitoso }) {
  const [esLogin, setEsLogin] = useState(true);
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(esLogin ? loginSchema : registroSchema),
    mode: 'onChange',
  });

  const alternarModo = () => {
    setEsLogin(!esLogin);
    setErrorServidor(null);
    reset(); // Limpia el formulario al cambiar de modo
  };

  const procesarAuth = async (data) => {
    setCargando(true);
    setErrorServidor(null);

    const endpoint = esLogin ? '/auth/login' : '/auth/registro';

    try {
      // Petición al backend. Axios se encarga de recibir e instalar la cookie HttpOnly
      const respuesta = await apiClient.post(endpoint, data);
      
      // Pasamos el usuario autenticado al componente padre
      onAuthExitoso(respuesta.data.usuario);
    } catch (error) {
      // 🕵️‍♂️ DIAGNÓSTICO: Abre la consola (F12) para auditar la estructura exacta del Backend
      console.log("🔴 RESPUESTA DEL BACKEND:", error.response);
      console.log("📦 DATA DEL BACKEND:", error.response?.data);

      // Evaluación exhaustiva de posibles propiedades del JSON
      const mensajeReal = 
        error.response?.data?.error ||        // Opción recomendada por el back
        error.response?.data?.message ||      // Estándar nativo en inglés
        error.response?.data?.mensaje ||      // Respaldo en español
        (typeof error.response?.data === 'string' ? error.response.data : null) || // En caso de texto plano
        'Error al conectar con el servidor.'; // Fallback final de seguridad

      setErrorServidor(mensajeReal);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-card p-6 md:p-8 border border-slate-100 mx-auto">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-legal-50 rounded-full flex items-center justify-center mx-auto mb-4 text-legal-700">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-legal-900">
          {esLogin ? 'Bienvenido de vuelta' : 'Crea tu cuenta gratis'}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {esLogin ? 'Ingresa para gestionar tus trámites.' : 'Documentos legales blindados al instante.'}
        </p>
      </div>

      {errorServidor && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg text-center font-medium animate-fade-in">
          {errorServidor}
        </div>
      )}

      <form onSubmit={handleSubmit(procesarAuth)} className="space-y-4">
        {!esLogin && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre Completo</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input 
                  type="text" 
                  {...register('nombre')}
                  className="w-full pl-10 pr-4 py-3 md:py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none text-[16px] md:text-sm"
                  placeholder="Ej. Juan Pérez"
                />
              </div>
              {errors.nombre && <p className="text-xs text-red-500 mt-1">{errors.nombre.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Celular</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-4 w-4 text-slate-400" />
                </div>
                <input 
                  type="text" 
                  maxLength={9}
                  {...register('telefono')}
                  className="w-full pl-10 pr-4 py-3 md:py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none text-[16px] md:text-sm"
                  placeholder="987654321"
                />
              </div>
              {errors.telefono && <p className="text-xs text-red-500 mt-1">{errors.telefono.message}</p>}
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Correo Electrónico</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-4 w-4 text-slate-400" />
            </div>
            <input 
              type="email" 
              {...register('email')}
              className="w-full pl-10 pr-4 py-3 md:py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none text-[16px] md:text-sm"
              placeholder="tu@correo.com"
            />
          </div>
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contraseña</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-4 w-4 text-slate-400" />
            </div>
            <input 
              type="password" 
              {...register('password')}
              className="w-full pl-10 pr-4 py-3 md:py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-legal-700 outline-none text-[16px] md:text-sm"
              placeholder="••••••••"
            />
          </div>
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>

        {!esLogin && (
          <div className="pt-2">
            <label className="flex items-start gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                {...register('acepta_tratamiento_datos')}
                className="mt-1 w-4 h-4 text-legal-700 border-slate-300 rounded focus:ring-legal-700"
              />
              <span className="text-xs text-slate-600 leading-tight">
                Acepto la Política de Privacidad y el tratamiento de mis datos personales según la Ley N° 29733.
              </span>
            </label>
            {errors.acepta_tratamiento_datos && <p className="text-xs text-red-500 mt-1">{errors.acepta_tratamiento_datos.message}</p>}
          </div>
        )}

        <button 
          type="submit" 
          disabled={cargando}
          className="w-full py-3 md:py-2.5 bg-legal-900 text-white rounded-lg text-sm font-bold hover:bg-legal-700 transition-colors shadow-sm mt-4 disabled:opacity-50"
        >
          {cargando ? 'Procesando...' : (esLogin ? 'Ingresar a mi cuenta' : 'Registrarme Gratis')}
        </button>
      </form>

      <div className="mt-6 text-center border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">
          {esLogin ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
          <button 
            type="button" 
            onClick={alternarModo}
            className="ml-1 text-legal-700 font-bold hover:underline"
          >
            {esLogin ? 'Regístrate aquí' : 'Inicia Sesión'}
          </button>
        </p>
      </div>
    </div>
  );
}