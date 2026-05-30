import React, { useState } from 'react';
import { ShieldCheck, CreditCard, X, Lock } from 'lucide-react';

export default function FormularioPasarela({ sessionToken, merchantId, monto, alCompletar, alCerrar }) {
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvv, setCvv] = useState('');
  const [nombre, setNombre] = useState('');
  const [procesando, setProcesando] = useState(false);

  const manejarPago = (e) => {
    e.preventDefault();
    setProcesando(true);

    // Simulación de latencia de red segura del Procesador de Pagos
    setTimeout(() => {
      const mockTransactionToken = `mock_token_tarjeta_${Math.floor(100000 + Math.random() * 900000)}`;
      setProcesando(false);
      alCompletar(mockTransactionToken);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white w-full md:max-w-md rounded-t-2xl md:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up max-h-[90vh]">
        
        {/* Cabecera Agnóstica */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-tight text-toke-400">Pago Seguro</span>
            <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono">MOCK</span>
          </div>
          <button onClick={alCerrar} className="text-slate-400 hover:text-white transition-colors p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-50 border-b border-slate-100 p-3 flex items-center gap-2 text-[11px] text-slate-500 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Conectado al Comercio ID: <span className="font-mono font-bold text-slate-700">{merchantId}</span></span>
        </div>

        <form onSubmit={manejarPago} className="p-5 space-y-4 overflow-y-auto text-left">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-bold text-slate-700 uppercase">Importe a pagar:</label>
            <span className="text-xl font-black text-slate-900">S/. {monto}</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Número de Tarjeta</label>
            <div className="relative">
              <input 
                type="text" 
                required
                maxLength={16}
                value={numeroTarjeta}
                onChange={(e) => setNumeroTarjeta(e.target.value.replace(/\D/g, ''))}
                placeholder="4557 •••• •••• ••••"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg text-[16px] outline-none focus:ring-2 focus:ring-slate-900"
              />
              <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Expiración</label>
              <input 
                type="text" 
                required
                maxLength={5}
                value={expiracion}
                onChange={(e) => setExpiracion(e.target.value)}
                placeholder="MM/AA"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg text-[16px] text-center outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">CVV</label>
              <input 
                type="password" 
                required
                maxLength={3}
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                placeholder="•••"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg text-[16px] text-center outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Nombre del Titular</label>
            <input 
              type="text" 
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. JUAN PEREZ Q"
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-[16px] uppercase outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={procesando}
            className="w-full py-3.5 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 mt-6"
          >
            {procesando ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                Procesando Pago Seguro...
              </>
            ) : (
              `Pagar S/. ${monto}`
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-2">
            <Lock className="w-3 h-3" />
            <span>Pagos cifrados de extremo a extremo de forma segura.</span>
          </div>
        </form>
      </div>
    </div>
  );
}