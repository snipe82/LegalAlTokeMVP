import React, { useState } from 'react';
import LandingPage from './features/landing/LandingPage'; 
import CatalogoTramites from './features/catalogo/CatalogoTramites';
import WizardDinamico from './features/tramites/WizardDinamico';
import MisTramites from './features/tramites/MisTramites';
import AuthForm from './features/auth/AuthForm';
import PreviewPaywall from './features/checkout/PreviewPaywall';
import FeedbackModal from './features/soporte/FeedbackModal'; // NUEVO IMPORT
import { ArrowLeft, UserCircle, LogOut, FileText, MessageSquareIcon } from 'lucide-react';
import { apiClient } from './config/api';

function App() {
  const [usuario, setUsuario] = useState(null);
  const [mostrarAuth, setMostrarAuth] = useState(false);
  const [mostrarMisTramites, setMostrarMisTramites] = useState(false);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(false); 
  
  // NUEVO ESTADO: Controla la visibilidad del modal de feedback
  const [modalFeedbackAbierto, setModalFeedbackAbierto] = useState(false); 

  const [codigoTramiteSeleccionado, setCodigoTramiteSeleccionado] = useState(null);
  const [tramiteProcesado, setTramiteProcesado] = useState(null);

  const manejarAuthExitoso = (datosUsuario) => {
    setUsuario(datosUsuario);
    setMostrarAuth(false);
  };

  const cerrarSesion = async () => {
    try {
      await apiClient.post('/auth/logout');
      setUsuario(null);
      volverAlInicio();
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  };

  const intentarSeleccionarTramite = (codigo) => {
    if (!usuario) {
      setMostrarAuth(true);
    } else {
      setCodigoTramiteSeleccionado(codigo);
      setMostrarMisTramites(false);
    }
  };

  const volverAlInicio = () => {
    setCodigoTramiteSeleccionado(null);
    setTramiteProcesado(null);
    setMostrarMisTramites(false);
    setMostrarAuth(false);
    setMostrarCatalogo(false); 
  };

  const abrirMisTramites = () => {
    setCodigoTramiteSeleccionado(null);
    setTramiteProcesado(null);
    setMostrarMisTramites(true);
  };

  const verDetalleTramite = (id) => {
    setMostrarMisTramites(false);
    setTramiteProcesado({ id }); 
  };

  const esLanding = !mostrarAuth && !tramiteProcesado && !mostrarMisTramites && !codigoTramiteSeleccionado && !mostrarCatalogo;

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col ${esLanding ? '' : 'p-4 md:p-8'}`}>
      
      {/* HEADER GLOBAL */}
      <header className={`flex justify-between items-center w-full max-w-6xl mx-auto ${esLanding ? 'p-6 md:px-8 absolute top-0 left-0 right-0 z-50' : 'mb-8'}`}>
        <h1 
          className={`text-2xl md:text-3xl font-black tracking-tight cursor-pointer ${esLanding ? 'text-white drop-shadow-md' : 'text-legal-900'}`} 
          onClick={volverAlInicio}
        >
          Legal<span className="text-toke-500">AlToke</span>
        </h1>
        
        <div>
          {usuario ? (
            <div className="flex items-center gap-2 md:gap-4">
              {/* BOTÓN DE FEEDBACK: Solo visible para usuarios autenticados de forma defensiva */}
              <button
                onClick={() => setModalFeedbackAbierto(true)}
                className={`flex items-center gap-1.5 text-sm font-bold border px-3 py-1.5 rounded-lg transition-colors ${esLanding ? 'text-toke-400 border-toke-500/30 bg-toke-500/10 hover:bg-toke-500/20' : 'text-amber-700 border-amber-200 bg-amber-50 hover:bg-amber-100'}`}
              >
                <MessageSquareIcon className="w-4 h-4" /> <span>Reportar/Feedback</span>
              </button>

              <button 
                onClick={abrirMisTramites}
                className={`flex items-center gap-2 text-sm font-bold border px-3 py-1.5 rounded-lg transition-colors ${esLanding ? 'text-white border-white/30 bg-white/10 hover:bg-white/20' : 'text-slate-600 hover:text-legal-700 bg-white border-slate-200'}`}
              >
                <FileText className="w-4 h-4" /> <span className="hidden md:inline">Mis Trámites</span>
              </button>
              
              <span className={`text-sm font-medium hidden lg:inline border-l pl-4 ${esLanding ? 'text-slate-300 border-white/20' : 'text-slate-600 border-slate-200'}`}>
                Hola, {usuario.nombre || usuario.email}
              </span>
              
              <button onClick={cerrarSesion} className={`transition-colors p-2 ${esLanding ? 'text-slate-300 hover:text-red-400' : 'text-slate-400 hover:text-red-500'}`} title="Cerrar Sesión">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setMostrarAuth(true)}
              className={`flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg transition-colors ${esLanding ? 'text-white bg-white/10 border border-white/20 hover:bg-white/20' : 'text-legal-700 bg-legal-50 hover:bg-legal-100'}`}
            >
              <UserCircle className="w-5 h-5" /> Iniciar Sesión
            </button>
          )}
        </div>
      </header>

      <main className={`flex-grow flex flex-col w-full ${esLanding ? '' : 'items-center justify-start'}`}>
        {mostrarAuth ? (
          <div className="w-full relative max-w-6xl mx-auto">
            <button onClick={volverAlInicio} className="absolute -top-10 left-0 flex items-center gap-2 text-sm text-slate-500 hover:text-legal-900 mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Volver al inicio
            </button>
            <AuthForm onAuthExitoso={manejarAuthExitoso} />
          </div>
          
        ) : tramiteProcesado ? (
          <div className="w-full max-w-6xl">
            <PreviewPaywall 
              tramiteId={tramiteProcesado.id} 
              onVolver={volverAlInicio}
              onPagoExitoso={(resultado) => {
                console.log("Pago exitoso!", resultado);
              }}
            />
          </div>

        ) : mostrarMisTramites ? (
          <div className="w-full max-w-4xl flex flex-col items-start">
            <button onClick={volverAlInicio} className="flex items-center gap-2 text-sm text-slate-500 hover:text-legal-900 mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Volver al inicio
            </button>
            <MisTramites onVerTramite={verDetalleTramite} />
          </div>

        ) : codigoTramiteSeleccionado ? (
          <div className="w-full max-w-3xl">
            <button onClick={() => setCodigoTramiteSeleccionado(null)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-legal-900 mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Volver al catálogo
            </button>
            <WizardDinamico 
              codigoTramite={codigoTramiteSeleccionado} 
              usuarioId={usuario.id}
              onTramiteCreado={setTramiteProcesado} 
            />
          </div>
          
        ) : mostrarCatalogo ? (
          <div className="w-full max-w-6xl">
            <button onClick={volverAlInicio} className="flex items-center gap-2 text-sm text-slate-500 hover:text-legal-900 mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Volver al inicio
            </button>
            <CatalogoTramites onSeleccionarTramite={intentarSeleccionarTramite} />
          </div>

        ) : (
          <div className="w-full">
            <LandingPage onIniciarTramite={() => setMostrarCatalogo(true)} />
          </div>
        )}
      </main>

      {/* COMPONENTE GLOBAL MODAL DE SOPORTE */}
      <FeedbackModal 
        isOpen={modalFeedbackAbierto} 
        onClose={() => setModalFeedbackAbierto(false)} 
      />
    </div>
  );
}

export default App;