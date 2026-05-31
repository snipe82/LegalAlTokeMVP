const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const fs = require('fs');
const path = require('path');

// ==============================================================================
// 🎯 INTERCEPTOR Y NORMALIZADOR DE DATOS (Mapea camelCase, snake_case y fallbacks)
// ==============================================================================
const normalizarDatosFormulario = (datos) => {
  if (!datos) return {};
  return {
    // 🏢 VARIABLES CONSTITUCIÓN S.A.C.
    empresa: datos.razon_social_sugerida || datos.razonSocialSugerida || datos.nombre_empresa || datos.nombreEmpresa || datos.empresa || 'EMPRESA EJEMPLO S.A.C.',
    capital: datos.capital_social_soles || datos.capitalSocialSoles || datos.capital || '22,222.00',
    gerente: datos.nombre_gerente || datos.nombreGerente || datos.gerente_general || datos.gerenteGeneral || '[NOMBRE DEL GERENTE]',
    dniGerente: datos.dni_gerente || datos.dniGerente || '[DNI DEL GERENTE]',
    
    // 🔑 VARIABLES CONTRATO DE ALQUILER
    arrendador: datos.nombre_arrendador || datos.nombreArrendador || datos.arrendador || datos.arrendador_nombre || datos.arrendadorNombre || datos.propietario || datos.nombre_propietario || '[NOMBRE ARRENDADOR]',
    arrendatario: datos.nombre_arrendatario || datos.nombreArrendatario || datos.arrendatario || datos.arrendatario_nombre || datos.arrendatarioNombre || datos.inquilino || datos.nombre_inquilino || '[NOMBRE ARRENDATARIO]',
    renta: datos.monto_renta || datos.montoRenta || datos.renta || datos.monto || '1,500.00',
    
    // ✉️ VARIABLES CARTA NOTARIAL (¡REPARADAS Y PRECISAS!)
    remitente: datos.remitente_nombre || datos.nombre_remitente || datos.nombreRemitente || datos.remitente || '[NOMBRE DEL REMITENTE]',
    
    // 🟢 Agregamos datos.deudor_nombre al inicio de la cadena
    destinatario: datos.deudor_nombre || datos.nombre_destinatario || datos.nombreDestinatario || datos.destinatario || datos.nombre_deudor || '[NOMBRE DEL DESTINATARIO]',
    
    // 🟢 Agregamos datos.monto_deuda_soles al inicio de la cadena
    monto: datos.monto_deuda_soles || datos.monto_deuda || datos.montoDeuda || datos.monto || '5,000.00'
  };
};

// ==========================================
// 1. MOTOR DE PLANTILLAS WORD (docxtemplater)
// ==========================================
const generarDocumentoDesdePlantilla = (nombrePlantilla, datosRaw) => {
  const rutaPlantilla = path.resolve(__dirname, `../templates/${nombrePlantilla}`);
  const contenido = fs.readFileSync(rutaPlantilla, 'binary');
  const zip = new PizZip(contenido);

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
  });

  const datosLimpios = normalizarDatosFormulario(datosRaw);
  doc.render(datosLimpios);

  return doc.getZip().generate({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  });
};

// ==========================================
// 2. GENERADOR DE CONTRATOS EN HTML (Web View)
// ==========================================
const renderizarContratoHTML = (codigo_tramite, datos_formulario, mostrarCompleto = false) => {
  let htmlContenido = '';

  const d = normalizarDatosFormulario(datos_formulario);

  // [PLANTILLA 1] CONSTITUCIÓN DE EMPRESA SAC
  if (codigo_tramite === 'SAC_CONSTITUCION') {
    if (mostrarCompleto) {
      htmlContenido = `
        <h3 style="text-align: center; text-transform: uppercase; color: #1a0dab;">Minuta de Constitución de Empresa (S.A.C.)</h3>
        <br/>
        <p style="text-align: justify; color: #555;"><strong>SEÑOR NOTARIO:</strong></p>
        <p style="text-align: justify; color: #555;">Sírvase extender en su registro de escrituras públicas una de Constitución de Sociedad Anónima Cerrada que otorgan los socios fundadores, en adelante "Los Otorgantes", bajo los términos y condiciones siguientes:</p>
        <br/>
        <p style="text-align: justify; color: #555;"><strong>PACTO SOCIAL:</strong></p>
        <p style="text-align: justify; color: #555;"><strong>PRIMERO.-</strong> Los Otorgantes manifiestan su libre voluntad de constituir una Sociedad Anónima Cerrada bajo la denominación de <strong>${d.empresa}</strong>.</p>
        <br/>
        <p style="text-align: justify; color: #555;"><strong>ESTATUTOS DE LA SOCIEDAD</strong></p>
        <p style="text-align: justify; color: #555;"><strong>ARTÍCULO 1°.- DENOMINACIÓN Y DOMICILIO:</strong> La sociedad se denomina <strong>${d.empresa}</strong>. El domicilio principal se fija en la ciudad de Lima.</p>
        <p style="text-align: justify; color: #555;"><strong>ARTÍCULO 2°.- OBJETO SOCIAL:</strong> La sociedad tiene por objeto principal dedicarse a la prestación de servicios de consultoría empresarial, desarrollo de software y comercio general.</p>
        <p style="text-align: justify; color: #555;"><strong>ARTÍCULO 3°.- CAPITAL SOCIAL:</strong> El capital de la sociedad es de <strong>S/. ${d.capital}</strong>, representado por acciones nominativas con un valor nominal de S/. 1.00 cada una.</p>
        <p style="text-align: justify; color: #555;"><strong>ARTÍCULO 4°.- RÉGIMEN DE LA GERENCIA:</strong> La sociedad no tendrá Directorio. La representación legal estará a cargo de un Gerente General.</p>
        <p style="text-align: justify; color: #555;"><strong>ARTÍCULO 5°.- NOMBRAMIENTO:</strong> Se designa como primer Gerente General de la sociedad a don/doña <strong>${d.gerente}</strong>, con DNI N° <strong>${d.dniGerente}</strong>.</p>
        <br/>
        <p style="text-align: right; color: #555;">Lima, Mayo de 2026.</p>
        
        <br/><br/><br/><br/>
        <div style="display: flex; justify-content: space-between; margin-top: 50px; padding: 0 30px;">
          <div style="text-align: center; width: 42%;">
            <div style="border-top: 1px solid #444; margin-bottom: 8px;"></div>
            <p style="margin: 0; font-size: 0.95em; color: #333; text-transform: uppercase;"><strong>${d.gerente}</strong></p>
            <p style="margin: 2px 0 0 0; font-size: 0.85em; color: #666;">DNI N° ${d.dniGerente}</p>
          </div>
          <div style="text-align: center; width: 42%;">
            <div style="border-top: 1px solid #444; margin-bottom: 8px;"></div>
            <p style="margin: 0; font-size: 0.95em; color: #333;"><strong>ABOG. AREA LEGAL ALTOKE</strong></p>
            <p style="margin: 2px 0 0 0; font-size: 0.85em; color: #666;">Reg. CAL N° 74892</p>
          </div>
        </div>
      `;
    } else {
      htmlContenido = `
        <h3 style="text-align: center; text-transform: uppercase; color: #1a0dab;">Minuta de Constitución de Empresa (S.A.C.)</h3>
        <p style="text-align: justify; color: #555;"><strong>SEÑOR NOTARIO:</strong> Sírvase extender una de Constitución de Sociedad Anónima Cerrada bajo la denominación de <strong>${d.empresa}</strong>...</p>
        <div style="margin-top: 15px; padding: 20px; background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,1) 30%, #fef2f2 100%); text-align: center; border: 1px dashed #f5c2c2; border-radius: 6px;">
            <h4 style="color: #d93025; margin-bottom: 5px;">🔒 Documento Bloqueado Prerevisión</h4>
        </div>
      `;
    }
  } 
  // [PLANTILLA 2] CONTRATO DE ALQUILER
  else if (codigo_tramite === 'ALQUILER') {
    if (mostrarCompleto) {
      htmlContenido = `
        <h3 style="text-align: center; text-transform: uppercase; color: #1a0dab;">Contrato de Arrendamiento de Inmueble Residencial</h3>
        <p style="text-align: justify; color: #555;">Conste por el presente documento el contrato de arrendamiento que celebran de una parte don/doña <strong>${d.arrendador}</strong> en calidad de EL ARRENDADOR, y de otra parte don/doña <strong>${d.arrendatario}</strong> en calidad de EL ARRENDATARIO, bajo los términos siguientes:</p>
        <p style="text-align: justify; color: #555;"><strong>PRIMERO.- OBJETO:</strong> EL ARRENDADOR cede en uso y posesión temporal el inmueble de su propiedad.</p>
        <p style="text-align: justify; color: #555;"><strong>SEGUNDO.- PLAZO:</strong> El plazo de duración es de un (01) año forzoso.</p>
        <p style="text-align: justify; color: #555;"><strong>TERCERO.- RENTA MENSUAL:</strong> Las partes fijan que el monto de la renta mensual será de <strong>S/. ${d.renta}</strong>.</p>
        
        <br/><br/><br/><br/>
        <div style="display: flex; justify-content: space-between; margin-top: 50px; padding: 0 30px;">
          <div style="text-align: center; width: 42%;">
            <div style="border-top: 1px solid #444; margin-bottom: 8px;"></div>
            <p style="margin: 0; font-size: 0.95em; color: #333; text-transform: uppercase;"><strong>${d.arrendador}</strong></p>
            <p style="margin: 2px 0 0 0; font-size: 0.85em; color: #888;">EL ARRENDADOR</p>
          </div>
          <div style="text-align: center; width: 42%;">
            <div style="border-top: 1px solid #444; margin-bottom: 8px;"></div>
            <p style="margin: 0; font-size: 0.95em; color: #333; text-transform: uppercase;"><strong>${d.arrendatario}</strong></p>
            <p style="margin: 2px 0 0 0; font-size: 0.85em; color: #888;">EL ARRENDATARIO</p>
          </div>
        </div>
      `;
    } else {
      htmlContenido = `
        <h3 style="text-align: center; text-transform: uppercase; color: #1a0dab;">Contrato de Arrendamiento de Inmueble Residencial</h3>
        <p style="text-align: justify; color: #555;">Conste por el presente documento el contrato de arrendamiento que celebran de una parte don/doña <strong>${d.arrendador}</strong> en calidad de EL ARRENDADOR...</p>
        <div style="margin-top: 15px; padding: 20px; background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,1) 30%, #fef2f2 100%); text-align: center; border: 1px dashed #f5c2c2; border-radius: 6px;">
            <h4 style="color: #d93025; margin-bottom: 5px;">🔒 Documento Bloqueado Prerevisión</h4>
        </div>
      `;
    }
  } 
  // 💎 [PLANTILLA 3] CARTA NOTARIAL (CORREGIDA AL 100% PARA MOSTRAR TODO)
  else if (codigo_tramite === 'CARTA_NOTARIAL') {
    if (mostrarCompleto) {
      // 🟢 TEXTO EXTENSO COMPLETO CUANDO EL DOCUMENTO YA ESTÁ PAGADO
      htmlContenido = `
        <h3 style="text-align: center; text-transform: uppercase; color: #1a0dab;">Carta Notarial de Requerimiento de Pago de Deuda</h3>
        <br/>
        <p style="text-align: justify; color: #555;">Lima, Mayo de 2026.</p>
        <br/>
        <p style="text-align: justify; color: #555;"><strong>SEÑOR(A):</strong><br/><strong>${d.destinatario}</strong><br/>Presente.-</p>
        <br/>
        <p style="text-align: justify; color: #555;">De mi consideración:</p>
        <p style="text-align: justify; color: #555;">Por medio de la presente acción notarial, le requiero formalmente y de manera irrevocable para que en el plazo perentorio de setenta y dos (72) horas de recibida la presente, se sirva cumplir con cancelar la suma líquida de <strong>S/. ${d.monto}</strong>, correspondiente al saldo deudor pendiente en favor de mi persona, don/doña <strong>${d.remitente}</strong>.</p>
        <p style="text-align: justify; color: #555;"><strong>PRIMERO.-</strong> El origen de la obligación se remonta al compromiso de pago y relación contractual formalizada previamente entre ambas partes, la cual se encuentra largamente vencida sin que se haya registrado abono o amortización alguna a la fecha de la presente.</p>
        <p style="text-align: justify; color: #555;"><strong>SEGUNDO.-</strong> En caso de persistir en su renuencia de cumplir con el pago de lo adeudado, procederé de inmediato a interponer las acciones judiciales correspondientes ante los juzgados civiles, solicitando medidas cautelares de embargo sobre sus bienes y retención de cuentas bancarias.</p>
        <p style="text-align: justify; color: #555;">Esperando que evite incurrir en mayores gastos judiciales, queda de usted.</p>
        <br/>
        <p style="text-align: justify; color: #555;">Atentamente,</p>
        
        <br/><br/><br/><br/>
        <div style="display: flex; justify-content: space-between; margin-top: 50px; padding: 0 30px;">
          <div style="text-align: center; width: 42%;">
            <div style="border-top: 1px solid #444; margin-bottom: 8px;"></div>
            <p style="margin: 0; font-size: 0.95em; color: #333; text-transform: uppercase;"><strong>${d.remitente}</strong></p>
            <p style="margin: 2px 0 0 0; font-size: 0.85em; color: #888;">REMITENTE / ACREEDOR</p>
          </div>
          <div style="text-align: center; width: 42%;">
            <div style="border-top: 1px solid #444; margin-bottom: 8px;"></div>
            <p style="margin: 0; font-size: 0.95em; color: #333;"><strong>ABOG. AREA LEGAL ALTOKE</strong></p>
            <p style="margin: 2px 0 0 0; font-size: 0.85em; color: #666;">Reg. CAL N° 74892</p>
          </div>
        </div>
      `;
    } else {
      // 🔴 BORRADOR PARCIAL PROTEGIDO (PRE-PAGO)
      htmlContenido = `
        <h3 style="text-align: center; text-transform: uppercase; color: #1a0dab;">Carta Notarial de Requerimiento de Pago de Deuda</h3>
        <p style="text-align: justify; color: #555;">Lima, Mayo de 2026.</p>
        <p style="text-align: justify; color: #555;"><strong>SEÑOR(A): ${d.destinatario}</strong></p>
        <p style="text-align: justify; color: #555;">Por medio de la presente acción notarial, le requiero de manera formal para que se sirva cumplir con cancelar la suma líquida de S/. ${d.monto} en favor de don/doña ${d.remitente}...</p>
        <div style="margin-top: 15px; padding: 20px; background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,1) 30%, #fef2f2 100%); text-align: center; border: 1px dashed #f5c2c2; border-radius: 6px;">
            <h4 style="color: #d93025; margin-bottom: 5px; font-size: 1.1em;">🔒 Documento Bloqueado Prerevisión</h4>
            <p style="font-size: 0.95em; color: #7f1d1d; margin: 0;">Procesa el pago de tu trámite para visualizar las advertencias procesales y plazos de ley establecidos.</p>
        </div>
      `;
    }
  } else {
    htmlContenido = `<p style="text-align: center; color: #555;">Generando previsualización del documento legal...</p>`;
  }

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; padding: 30px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #fff; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
      ${htmlContenido}
    </div>
  `;
};

module.exports = {
  generarDocumentoDesdePlantilla,
  renderizarContratoHTML
};