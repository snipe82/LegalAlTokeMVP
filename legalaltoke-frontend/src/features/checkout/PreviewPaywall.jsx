import React, { useState, useEffect, useRef } from 'react';
import { apiClient } from '../../config/api';
import { Lock, Unlock, CreditCard, ArrowLeft, CheckCircle, AlertTriangle, FileDown, Sparkles } from 'lucide-react';
import FormularioPasarela from './FormularioPasarela';

export default function PreviewPaywall({ tramiteId, onVolver, onPagoExitoso }) {
  const [documento, setDocumento] = useState(null); 
  const [htmlPreview, setHtmlPreview] = useState('');
  const [cargando, setCargando] = useState(true); // Controla solo la carga inicial del JSON elemental
  const [compilandoHtml, setCompilandoHtml] = useState(false); // Controla el esqueleto de espera del HTML
  const [descargando, setDescargando] = useState(false); 
  const [error, setError] = useState(null);

  const [datosSesionPago, setDatosSesionPago] = useState(null); 
  const [mostrarPasarela, setMostrarPasarela] = useState(false);
  const [montoSeleccionado, setMontoSeleccionado] = useState(0);

  const timerRef = useRef(null);

  // CONTROLADOR DE POLLING ASÍNCRONO AUTOMATIZADO CON LIBERACIÓN DE ESTRUCTURA
  useEffect(() => {
    let componenteActivo = true;

    const iniciarFlujoSincrono = async () => {
      try {
        // Paso 1: Recuperamos los metadatos base del trámite (ID, estados de pago)
        const resDoc = await apiClient.get(`/documentos/${tramiteId}`);
        if (!componenteActivo) return;
        
        setDocumento(resDoc.data);
        const estadoPagoActual = resDoc.data.estado_pago;

        // ¡CRÍTICO! Apagamos la carga inicial aquí para renderizar el layout y activar el esqueleto interno
        setCargando(false);

        // Paso 2: Bucle cíclico enfocado únicamente en la maduración del HTML
        const consultarEstatusHtml = async () => {
          if (!componenteActivo) return;

          try {
            const rutaHtml = estadoPagoActual === 'pagado'
              ? `/documentos/${tramiteId}/html-completo` 
              : `/documentos/${tramiteId}/preview`;      

            const resHtml = await apiClient.get(rutaHtml);

            // Escenario A: El backend responde 200 pero el documento sigue en la cola de compilación
            if (resHtml.data && resHtml.data.ready === false) {
              setCompilandoHtml(true);
              timerRef.current = setTimeout(consultarEstatusHtml, 4000);
              return;
            }

            // Escenario B: Compilación completada con éxito
            setHtmlPreview(resHtml.data.html || resHtml.data); 
            setCompilandoHtml(false);
            setError(null);

          } catch (err) {
            const status = err.response?.status;
            const dataError = err.response?.data;

            // Escenario C: El servidor responde con 202 (Accepted) o bandera ready en falso desde el catch
            if (status === 202 || (dataError && dataError.ready === false)) {
              setCompilandoHtml(true);
              timerRef.current = setTimeout(consultarEstatusHtml, 4000);
              return;
            }

            // Escenario D: Mitigación preventiva contra el Rate Limiter (HTTP 429)
            if (status === 429) {
              setCompilandoHtml(true);
              timerRef.current = setTimeout(consultarEstatusHtml, 5000);
              return;
            }

            // Errores críticos de red o seguridad real
            setError('No se pudo sincronizar la información contractual del documento.');
            setCompilandoHtml(false);
          }
        };

        // Arrancamos la verificación del documento
        consultarEstatusHtml();

      } catch (err) {
        setError('No se pudo recuperar el perfil del trámite seleccionado.');
        setCargando(false);
      }
    };

    iniciarFlujoSincrono();

    return () => {
      componenteActivo = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [tramiteId]); 

  // PASO 1 PASARELA: Solicitar Token de Sesión
  const iniciarFlujoPago = async (precio) => {
    setError(null);
    setMontoSeleccionado(precio);
    try {
      const respuesta = await apiClient.get(`/pagos/${tramiteId}/sesion`);
      setDatosSesionPago(respuesta.data);
      setMostrarPasarela(true);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al iniciar la sesión de pago.');
    }
  };

  // PASO 2 PASARELA: Confirmar transacción y conmutar al HTML liberado
  const procesarAutorizacionFinal = async (transactionToken) => {
    setMostrarPasarela(false);
    setCargando(true);
    try {
      const respuesta = await apiClient.post(`/pagos/${tramiteId}/autorizar`, {
        transactionToken: transactionToken
      });
      
      const resCompleto = await apiClient.get(`/documentos/${tramiteId}/html-completo`);
      setHtmlPreview(resCompleto.data.html || resCompleto.data);
      
      setDocumento(prev => ({ 
        ...prev, 
        estado_pago: 'pagado', 
        estado: respuesta.data.nuevo_estado || 'aprobado' 
      }));
      
      onPagoExitoso(respuesta.data);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'La transacción fue declinada por seguridad.');
    } finally {
      setCargando(false);
    }
  };

  // ACCIÓN DE DESCARGA: Descarga el buffer .docx original
  const manejarDescargaWord = async () => {
    setDescargando(true);
    setError(null);
    try {
      const respuesta = await apiClient.get(`/documentos/${tramiteId}/descargar`, {
        responseType: 'blob' 
      });

      const urlBlob = window.URL.createObjectURL(new Blob([respuesta.data]));
      const linkTemporal = document.createElement('a');
      linkTemporal.href = urlBlob;
      
      const nombreArchivo = documento?.nombre_tramite 
        ? `${documento.nombre_tramite.replace(/\s+/g, '_')}.docx` 
        : `Contrato_LegalAlToke_${tramiteId}.docx`;

      linkTemporal.setAttribute('download', nombreArchivo);
      document.body.appendChild(linkTemporal);
      linkTemporal.click();
      
      document.body.removeChild(linkTemporal);
      window.URL.revokeObjectURL(urlBlob);
    } catch (err) {
      setError('Error al procesar la descarga de la minuta. Intenta de nuevo.');
    } finally {
      setDescargando(false);
    }
  };

  if (cargando) {
    return (
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-card p-12 text-center border border-slate-100">
        <div className="animate-spin w-8 h-8 border-4 border-legal-900 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-500 font-medium">Estableciendo conexión segura...</p>
      </div>
    );
  }

  const esPagado = documento?.estado_pago === 'pagado';

  return (
    <div className="w-full max-w-4xl mx-auto">
      <button onClick={onVolver} className="flex items-center gap-2 text-sm text-slate-500 hover:text-legal-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      {error && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* VISOR DE DOCUMENTO */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-card border border-slate-200 overflow-hidden flex flex-col h-[600px]">
          <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {esPagado ? 'Contrato Integral Liberado' : 'Borrador Parcial Protegido'}
            </span>
            <span className="text-xs font-mono bg-white px-2 py-1 rounded text-slate-500">ID: #{tramiteId}</span>
          </div>
          
          <div className="flex-grow overflow-y-auto p-8 relative bg-white flex flex-col justify-stretch">
            {compilandoHtml ? (
              <div className="flex-grow flex flex-col justify-center items-center text-center p-8 animate-pulse">
                <div className="animate-spin w-6 h-6 border-2 border-legal-900 border-t-transparent rounded-full mb-3"></div>
                <h4 className="text-sm font-bold text-slate-700">Compilando cláusulas a la medida...</h4>
                <p className="text-xs text-slate-400 max-w-xs mt-1">Nuestra inteligencia legal está estructurando el documento en segundo plano. Tomará un par de segundos.</p>
              </div>
            ) : (
              <div 
                className={`prose prose-sm max-w-none text-slate-700 select-none ${!esPagado ? 'pointer-events-none' : ''}`}
                dangerouslySetInnerHTML={{ __html: htmlPreview }} 
              />
            )}
            
            {!compilandoHtml && !esPagado && (
              <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-white via-white/90 to-transparent flex flex-col items-center justify-end pb-8 z-10 backdrop-blur-[2px]">
                <div className="bg-legal-900 text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-lg mb-4">
                  <Lock className="w-5 h-5 text-toke-400" />
                  <span className="text-sm font-bold">Contenido protegido y firmas ocultas</span>
                </div>
              </div>
            )}

            {!compilandoHtml && esPagado && (
              <div className="absolute bottom-4 right-4 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold shadow-sm opacity-95">
                <Unlock className="w-4 h-4 text-emerald-600" /> Visualización Completa Disponible
              </div>
            )}
          </div>
        </div>

        {/* ACCIONES LATERALES */}
        <div className="space-y-6">
          {!esPagado ? (
            <>
              <div className="bg-white rounded-2xl shadow-card border border-legal-200 p-6 relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 bg-toke-500 text-slate-900 text-[10px] font-black uppercase px-3 py-1 rounded-bl-lg">
                  Automático
                </div>
                <h3 className="text-lg font-black text-legal-900 mb-2">Plan Básico</h3>
                <p className="text-sm text-slate-500 mb-4">Descarga inmediata de tu documento en formato Word original (.docx) listo para firmar.</p>
                <div className="text-3xl font-black text-legal-900 mb-6">S/ 29<span className="text-sm text-slate-400 font-medium">.90</span></div>
                
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2 text-sm text-slate-600"><CheckCircle className="w-4 h-4 text-toke-accent mt-0.5" /> Entrega digital inmediata</li>
                  <li className="flex items-start gap-2 text-sm text-slate-600"><CheckCircle className="w-4 h-4 text-toke-accent mt-0.5" /> Estructura blindada peruana</li>
                </ul>

                <button 
                  onClick={() => iniciarFlujoPago(29.90)}
                  disabled={compilandoHtml}
                  className="w-full py-3.5 bg-legal-900 text-white rounded-lg text-sm font-bold hover:bg-legal-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" /> Pagar Documento
                </button>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 text-left">
                <h3 className="text-lg font-black text-slate-800 mb-2">Plan Pro</h3>
                <p className="text-sm text-slate-500 mb-4">Un abogado colegiado de nuestro equipo auditará los datos y emitirá firmas en menos de 24h.</p>
                <div className="text-3xl font-black text-slate-800 mb-6">S/ 89<span className="text-sm text-slate-400 font-medium">.90</span></div>
                <button 
                  onClick={() => iniciarFlujoPago(89.90)}
                  disabled={compilandoHtml}
                  className="w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-100 transition-colors disabled:opacity-50"
                >
                  Solicitar Revisión Pro
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-legal-900 to-slate-900 text-white rounded-2xl shadow-xl p-6 text-left border border-slate-800 animate-fade-in">
              <div className="w-10 h-10 bg-toke-500/10 rounded-xl flex items-center justify-center mb-4 text-toke-500">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-black mb-1">¡Acceso Concedido!</h3>
              <p className="text-xs text-slate-300 mb-6">Tu pago ha sido validado de manera segura. Ya puedes leer y exportar la versión final.</p>
              
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 mb-6 space-y-2 text-xs font-medium text-slate-200">
                <div className="flex justify-between"><span>Condición Legal:</span> <span className="text-toke-400 font-bold uppercase">{documento?.estado}</span></div>
                <div className="flex justify-between"><span>Extensión:</span> <span className="font-mono">Editable (.docx)</span></div>
              </div>

              <button 
                onClick={manejarDescargaWord}
                disabled={descargando || compilandoHtml}
                className="w-full py-4 bg-toke-500 text-slate-950 rounded-xl text-sm font-black hover:bg-toke-400 transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
              >
                {descargando ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full"></div>
                    Descargando Minuta...
                  </>
                ) : (
                  <>
                    <FileDown className="w-5 h-5" /> Descargar Archivo Word
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {mostrarPasarela && datosSesionPago && (
        <FormularioPasarela 
          sessionToken={datosSesionPago.sessionToken}
          merchantId={datosSesionPago.merchantId}
          monto={montoSeleccionado}
          alCerrar={() => setMostrarPasarela(false)}
          alCompletar={procesarAutorizacionFinal}
        />
      )}
    </div>
  );
}