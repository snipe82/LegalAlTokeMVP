import React, { useState, useEffect } from 'react';
import { apiClient } from '../../config/api';
import { Shield, FileText, Clock, ArrowRight, CheckCircle, Scale, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function LandingPage({ onIniciarTramite }) {
  const [faqs, setFaqs] = useState([]);
  const [faqsCargando, setFaqsCargando] = useState(true);
  const [faqAbiertoId, setFaqAbiertoId] = useState(null);

  // CONSUMO VIVO DE PREGUNTAS FRECUENTES (POSTGRESQL)
  useEffect(() => {
    const obtenerFaqs = async () => {
      try {
        const respuesta = await apiClient.get('/soporte/faqs');
        setFaqs(respuesta.data);
      } catch (err) {
        console.error("Error al consultar el módulo de soporte/faqs:", err);
      } finally {
        setFaqsCargando(false);
      }
    };
    obtenerFaqs();
  }, []);

  const toggleFaq = (id) => {
    setFaqAbiertoId(faqAbiertoId === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* 1. HERO SECTION: El Gancho Comercial */}
      <section className="relative bg-legal-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-toke-500 rounded-full blur-3xl opacity-20"></div>
        
        <div className="max-w-6xl mx-auto px-6 py-24 md:py-32 relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-3/5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-toke-400 text-xs font-bold uppercase tracking-wide mb-6">
              <Shield className="w-4 h-4" /> Válido en todo el Perú
            </div>
            <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
              Tus documentos legales listos en <span className="text-toke-500">minutos</span>, no en semanas.
            </h1>
            <p className="text-lg text-slate-300 mb-8 max-w-xl mx-auto md:mx-0">
              Crea contratos de alquiler, constituciones SAC y cartas notariales blindadas por abogados expertos. A una fracción del costo tradicional.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              <button 
                onClick={onIniciarTramite}
                className="w-full sm:w-auto px-8 py-4 bg-toke-500 text-legal-900 font-black rounded-xl text-lg hover:bg-toke-400 transition-transform transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg shadow-toke-500/30"
              >
                Crear mi Documento <ArrowRight className="w-5 h-5" />
              </button>
              <span className="text-sm text-slate-400 font-medium">Desde solo S/ 29.90</span>
            </div>
          </div>
          
          <div className="md:w-2/5 w-full">
            <div className="bg-white p-6 rounded-2xl shadow-2xl transform rotate-2 hover:rotate-0 transition-all duration-300 border border-slate-200">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-700">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Generado por IA</div>
                  <div className="text-sm font-black text-slate-800">Documento Legal a Medida</div>
                </div>
              </div>
              
              <div className="mb-6 relative">
                <p className="text-xs text-slate-500 leading-relaxed text-justify font-serif">
                  <span className="font-bold text-slate-700">Conste por el presente documento privado</span>, que celebran libre y voluntariamente las partes abajo firmantes, debidamente identificadas con sus respectivos documentos de identidad y domicilios legales.<br/><br/>
                  <span className="opacity-60">Ambas partes declaran tener la capacidad civil y legal necesaria para contratar y obligarse de acuerdo a las cláusulas estipuladas en el marco de la legislación peruana vigente...</span>
                </p>
                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent"></div>
              </div>

              <div className="bg-amber-50 text-amber-900 p-3 rounded-lg flex items-center gap-2 text-xs font-bold border border-amber-200">
                <Shield className="w-4 h-4 text-amber-600 shadow-sm" />
                Estructura 100% válida para notarías
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CÓMO FUNCIONA */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-black text-legal-900 mb-12">Obtén seguridad legal en 3 simples pasos</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6">
              <div className="w-16 h-16 bg-legal-50 rounded-2xl flex items-center justify-center text-legal-600 mx-auto mb-6 text-2xl font-black">1</div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Responde un formulario</h3>
              <p className="text-slate-500 text-sm">Olvídate del lenguaje enredado. Te hacemos preguntas simples y directas sobre tu caso.</p>
            </div>
            <div className="p-6 relative">
              <div className="hidden md:block absolute top-12 -left-4 w-8 h-0.5 bg-slate-200"></div>
              <div className="w-16 h-16 bg-toke-50 rounded-2xl flex items-center justify-center text-toke-600 mx-auto mb-6 text-2xl font-black">2</div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">La IA redacta por ti</h3>
              <p className="text-slate-500 text-sm">Nuestro motor legal estructura el contrato al instante aplicando la normativa peruana vigente.</p>
            </div>
            <div className="p-6 relative">
              <div className="hidden md:block absolute top-12 -left-4 w-8 h-0.5 bg-slate-200"></div>
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-6 text-2xl font-black">3</div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Descarga o pide revisión</h3>
              <p className="text-slate-500 text-sm">Baja tu Word listo para firmar o solicita que un abogado humano lo audite en menos de 24h.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRICING */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-legal-900 mb-4">Precios claros, sin honorarios ocultos</h2>
            <p className="text-slate-500">Paga solo por lo que necesitas. Tú eliges el nivel de soporte.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl p-8 shadow-card border border-slate-200 flex flex-col">
              <div className="mb-8">
                <span className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Plan Automático</span>
                <h3 className="text-3xl font-black text-slate-800 mt-4 mb-2">Básico</h3>
                <p className="text-slate-500 text-sm h-10">Perfecto para trámites estándar que requieren urgencia.</p>
                <div className="text-5xl font-black text-legal-900 mt-6">S/ 29<span className="text-2xl text-slate-400">.90</span></div>
              </div>
              <ul className="space-y-4 mb-8 flex-grow">
                <li className="flex items-start gap-3 text-slate-600"><CheckCircle className="w-5 h-5 text-toke-500 shrink-0" /> Documento generado al instante</li>
                <li className="flex items-start gap-3 text-slate-600"><CheckCircle className="w-5 h-5 text-toke-500 shrink-0" /> Descarga en Word (.docx) editable</li>
                <li className="flex items-start gap-3 text-slate-600"><CheckCircle className="w-5 h-5 text-toke-500 shrink-0" /> Estructura legal peruana (Ley 30933, etc.)</li>
              </ul>
              <button onClick={onIniciarTramite} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors">
                Generar Documento
              </button>
            </div>

            <div className="bg-legal-900 rounded-3xl p-8 shadow-2xl border border-legal-700 flex flex-col relative transform md:-translate-y-4">
              <div className="absolute top-0 right-8 transform -translate-y-1/2">
                <span className="bg-toke-500 text-legal-900 text-xs font-black px-4 py-2 rounded-full uppercase tracking-wider shadow-lg">Más Recomendado</span>
              </div>
              <div className="mb-8 text-white">
                <span className="bg-white/10 text-toke-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Plan Premium</span>
                <h3 className="text-3xl font-black mt-4 mb-2">Revisión Pro</h3>
                <p className="text-slate-300 text-sm h-10">Un abogado real de nuestro equipo auditará tu documento.</p>
                <div className="text-5xl font-black text-white mt-6">S/ 89<span className="text-2xl text-slate-400">.90</span></div>
              </div>
              <ul className="space-y-4 mb-8 flex-grow">
                <li className="flex items-start gap-3 text-slate-200"><CheckCircle className="w-5 h-5 text-toke-400 shrink-0" /> Todo lo del Plan Básico</li>
                <li className="flex items-start gap-3 text-slate-200"><CheckCircle className="w-5 h-5 text-toke-400 shrink-0" /> Revisión manual por abogado colegiado</li>
                <li className="flex items-start gap-3 text-slate-200"><CheckCircle className="w-5 h-5 text-toke-400 shrink-0" /> Emisión de firma y sello digital</li>
                <li className="flex items-start gap-3 text-slate-200"><CheckCircle className="w-5 h-5 text-toke-400 shrink-0" /> Entrega garantizada en menos de 24h</li>
              </ul>
              <button onClick={onIniciarTramite} className="w-full py-4 bg-toke-500 text-legal-900 rounded-xl font-black hover:bg-toke-400 transition-colors shadow-lg">
                Proteger mi Trámite
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECCIÓN DE ACORDEÓN DE PREGUNTAS FRECUENTES (NUEVO) */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-toke-50 text-toke-600 rounded-xl mb-3">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-black text-legal-900">Preguntas Frecuentes</h2>
            <p className="text-slate-500 mt-2 text-sm">Todo lo que necesitas saber sobre el respaldo legal de nuestra plataforma.</p>
          </div>

          {faqsCargando ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3].map(n => (
                <div key={n} className="h-16 bg-slate-100 rounded-xl"></div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq) => {
                const estaAbierto = faqAbiertoId === faq.id;
                return (
                  <div 
                    key={faq.id} 
                    className={`border rounded-xl transition-all duration-200 bg-white overflow-hidden ${estaAbierto ? 'border-toke-400 shadow-md shadow-toke-500/5' : 'border-slate-200 hover:border-slate-300'}`}
                  >
                    <button
                      onClick={() => toggleFaq(faq.id)}
                      className="w-full px-6 py-5 text-left flex justify-between items-center gap-4 font-bold text-slate-800 hover:text-legal-900 transition-colors"
                    >
                      <span className="text-sm md:text-base">{faq.pregunta}</span>
                      {estaAbierto ? <ChevronUp className="w-5 h-5 text-toke-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
                    </button>
                    
                    <div 
                      className={`transition-all duration-300 ease-in-out ${estaAbierto ? 'max-h-40 border-t border-slate-100 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}
                    >
                      <p className="p-6 text-sm text-slate-600 leading-relaxed text-justify bg-slate-50/50">
                        {faq.respuesta}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-center border-t border-slate-800">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Scale className="w-6 h-6 text-toke-500" />
          <span className="text-xl font-black text-white tracking-tight">Legal<span className="text-toke-500">AlToke</span></span>
        </div>
        <p className="text-sm">Democratizando el acceso a la justicia en el Perú.</p>
      </footer>
    </div>
  );
}