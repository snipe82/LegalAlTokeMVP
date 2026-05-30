import React, { useState } from 'react';
import { apiClient } from '../../config/api';
import { X, MessageSquare, Bug, Lightbulb, HelpCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function FeedbackModal({ isOpen, onClose }) {
  const [tipo, setTipo] = useState('bug');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [ticketExitoso, setTicketExitoso] = useState(null);

  if (!isOpen) return null;

  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!mensaje.trim()) {
      setError('Por favor, describe detalladamente tu mensaje.');
      return;
    }

    setEnviando(true);
    setError(null);

    try {
      // Petición protegida (el backend leerá automáticamente las cookies de sesión activa)
      const respuesta = await apiClient.post('/soporte/feedback', {
        tipo,
        mensaje: mensaje.trim()
      });

      if (respuesta.data.success) {
        setTicketExitoso({
          id: respuesta.data.ticket_id,
          mensaje: respuesta.data.mensaje
        });
        setMensaje(''); // Limpieza del formulario requerida
      }
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo registrar el feedback. Verifica que estés autenticado.');
    } finally {
      setEnviando(false);
    }
  };

  const cerrarYReiniciar = () => {
    setTicketExitoso(null);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden animate-fade-in relative flex flex-col">
        
        {/* Cabecera del Modal */}
        <div className="bg-legal-900 text-white p-6 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-toke-500" />
            <h3 className="font-black text-lg">Centro de Soporte</h3>
          </div>
          <button onClick={cerrarYReiniciar} className="text-slate-300 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo del Modal */}
        <div className="p-6">
          {ticketExitoso ? (
            /* Vista de Éxito / Confirmación de Ticket */
            <div className="text-center py-6">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-black text-slate-800 mb-2">¡Feedback Registrado!</h4>
              <p className="text-sm text-slate-500 mb-4">{ticketExitoso.mensaje}</p>
              <div className="inline-block bg-slate-100 px-3 py-1.5 rounded text-xs font-mono font-bold text-slate-600 mb-6">
                TICKET_ID: #{ticketExitoso.id}
              </div>
              <button 
                onClick={cerrarYReiniciar}
                className="w-full py-3 bg-legal-900 text-white font-bold rounded-xl text-sm hover:bg-legal-800 transition-colors"
              >
                Entendido
              </button>
            </div>
          ) : (
            /* Formulario Base */
            <form onSubmit={manejarEnvio} className="space-y-5">
              {error && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Selector de tipo (Valores recomendados para el backend) */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">¿Qué deseas reportar?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'bug', texto: 'Bug', icono: Bug, color: 'text-red-500 bg-red-50 border-red-200' },
                    { id: 'sugerencia', texto: 'Idea', icono: Lightbulb, color: 'text-amber-500 bg-amber-50 border-amber-200' },
                    { id: 'duda', texto: 'Duda', icono: HelpCircle, color: 'text-blue-500 bg-blue-50 border-blue-200' }
                  ].map(item => {
                    const seleccionado = tipo === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTipo(item.id)}
                        className={`p-3 border rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-all ${seleccionado ? item.color + ' ring-2 ring-offset-1' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                      >
                        <item.icono className="w-4 h-4" />
                        {item.texto}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Caja de Texto para el Mensaje */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Tu Mensaje</label>
                <textarea
                  rows="4"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Describe de la forma más clara posible la situación para que el equipo técnico pueda ayudarte..."
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-legal-900 focus:ring-1 focus:ring-legal-900"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={enviando}
                className="w-full py-3.5 bg-toke-500 text-legal-900 font-black rounded-xl text-sm hover:bg-toke-400 transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {enviando ? (
                  <div className="animate-spin w-4 h-4 border-2 border-legal-900 border-t-transparent rounded-full"></div>
                ) : 'Enviar Reporte'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}