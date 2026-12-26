const QUOTE_SYSTEMS={
  'atado-a-la-red':{name:'Sistema atado a la red',description:'Ahorro estimado de 75% a 90% en su recibo de luz, según su consumo, el diseño y las condiciones de instalación.'},
  hibrido:{name:'Sistema híbrido',description:'Ahorro en su factura de luz más respaldo con baterías para los equipos seleccionados durante los apagones.'},
  aislado:{name:'Sistema aislado',description:'Energía solar con baterías para lugares donde no hay luz eléctrica.'},
  'bombeo-solar':{name:'Bombeo solar',description:'Energía del sol para extraer agua, regar y abastecer su proyecto.'}
};
function quoteInput(id,label,name,{type='text',required=false,placeholder='',help='',min='0',step='any',autocomplete=''}={}){
  return `<div class="field"><label for="${id}">${label}${required?' *':''}</label><input id="${id}" name="${name}" type="${type}" ${required?'required':''} ${autocomplete?`autocomplete="${autocomplete}"`:''} ${type==='number'?`min="${min}" step="${step}" inputmode="decimal"`:''} placeholder="${placeholder}">${help?`<small>${help}</small>`:''}</div>`;
}
function quoteSelect(id,label,name,options,{required=false}={}){
  return `<div class="field"><label for="${id}">${label}${required?' *':''}</label><select id="${id}" name="${name}" ${required?'required':''}><option value="">Seleccione</option>${options.map(value=>`<option>${value}</option>`).join('')}</select></div>`;
}
function quoteSection(title,fields,help=''){
  return `<fieldset class="full form-section"><legend>${title}</legend>${help?`<p class="field-help">${help}</p>`:''}<div class="form-grid compact-grid">${fields}</div></fieldset>`;
}
function quoteElectricalFields(){
  return quoteSelect('voltaje','Voltaje del servicio o de los equipos','Voltaje',['120 V','240 V','120/240 V','Otro','No lo sé'])+
    quoteSelect('fases','Número de fases','Fases',['Monofásico','Trifásico','No lo sé']);
}
function quoteConsumptionFields(){
  return quoteSection('Su recibo de luz',
    quoteInput('consumo','Consumo mensual (kWh)','Consumo mensual en kWh',{type:'number',placeholder:'Ej. 450'})+
    quoteInput('factura','Monto mensual (Q)','Monto mensual en quetzales',{type:'number',placeholder:'Ej. 850'})+
    quoteSelect('distribuidora','Empresa eléctrica','Empresa eléctrica',['EEGSA','Energuate','Empresa eléctrica municipal','Otra','No lo sé'])+
    quoteSelect('horario-consumo','Cuándo consume más energía','Horario de mayor consumo',['Durante el día','Durante la noche','Día y noche','No lo sé']),
    'Complete los datos que tenga. Al abrir WhatsApp puede adjuntar una fotografía de su recibo.');
}
function quoteLoadFields(isolated){
  const appliances=['Iluminación','Refrigeradora','Televisor','Internet y router','Computadoras','Bomba de agua','Aire acondicionado','Cámaras de seguridad'];
  return quoteSection(isolated?'Equipos que necesita utilizar':'Equipos que desea respaldar',
    `<div class="full appliance-grid">${appliances.map(value=>`<label class="check-card"><input type="checkbox" name="Equipo" value="${value}"><span>${value}</span></label>`).join('')}</div><div class="field full"><label for="otros-equipos">Cantidades, potencia y otros equipos</label><textarea id="otros-equipos" name="Detalle de equipos" placeholder="Ej. 6 focos de 10 W, 1 refrigeradora y 1 televisor; indique sus horas de uso si las conoce"></textarea></div>`+
    quoteInput('horas-uso','Horas de uso diario','Horas de uso diario',{type:'number',placeholder:'Ej. 8',help:'De los equipos indicados. Puede detallar horarios distintos en comentarios.'})+
    (isolated?quoteInput('autonomia','Días de autonomía deseados','Días de autonomía con baterías',{type:'number',placeholder:'Ej. 1',help:'Tiempo que desea cubrir con baterías cuando no haya suficiente sol.'}):quoteInput('horas-respaldo','Horas de respaldo deseadas','Horas de respaldo con baterías',{type:'number',placeholder:'Ej. 4'})));
}
function quotePumpFields(){
  return quoteSection('El agua y su proyecto',
    quoteSelect('uso-agua','Uso del agua','Uso del agua',['Riego','Consumo doméstico','Ganado','Otro'])+
    quoteSelect('fuente-agua','Origen del agua','Origen del agua',['Pozo','Río o nacimiento','Cisterna o depósito','Otro'])+
    quoteInput('profundidad','Profundidad del pozo (m)','Profundidad del pozo en metros',{type:'number'})+
    quoteInput('nivel-agua','Profundidad hasta el nivel del agua (m)','Nivel del agua en metros',{type:'number'})+
    quoteInput('distancia','Distancia horizontal hasta la descarga (m)','Distancia horizontal en metros',{type:'number'})+
    quoteInput('altura','Altura vertical desde el agua hasta la descarga (m)','Altura vertical total en metros',{type:'number'})+
    quoteInput('caudal','Agua requerida por día (m³)','Agua requerida por día en m3',{type:'number',help:'1 m³ equivale a 1,000 litros.'})+
    quoteInput('horas-bombeo','Horas de bombeo por día','Horas de bombeo diario',{type:'number'})+
    quoteInput('tuberia','Diámetro y material de tubería','Tubería',{placeholder:'Ej. PVC de 1 pulgada'}),
    'Si no conoce una medida, déjela vacía. Un asesor le ayudará a definirla.')+
    quoteSection('Datos de la bomba',
    quoteSelect('bomba-existente','¿Ya tiene bomba?','Bomba existente',['Sí, ya tengo bomba','No, también necesito la bomba'])+
    quoteInput('potencia-bomba','Potencia de la bomba (HP)','Potencia de bomba en HP',{type:'number'})+
    quoteSelect('voltaje-bomba','Voltaje de la bomba','Voltaje de bomba',['120 V','220 V','240 V','380 V','440 V','Otro','No lo sé'])+
    quoteSelect('fases-bomba','Fases de la bomba','Fases de bomba',['Monofásica','Trifásica','No lo sé'])+
    quoteInput('corriente-bomba','Corriente de la bomba (A)','Corriente de bomba en amperios',{type:'number'}),
    'Si ya tiene una bomba, puede adjuntar la foto de su placa al enviar la solicitud en WhatsApp.');
}
function buildQuoteForm(key){
  const system=QUOTE_SYSTEMS[key];if(!system)return '';
  const common=quoteInput('nombre','Nombre','Nombre',{required:true,autocomplete:'name'})+
    quoteInput('telefono','Teléfono','Teléfono',{type:'tel',required:true,autocomplete:'tel'})+
    `<div class="field"><label for="departamento">Departamento *</label><select id="departamento" name="Departamento" autocomplete="address-level1" required><option value="">Seleccione un departamento</option></select></div><div class="field"><label for="municipio">Municipio *</label><select id="municipio" name="Municipio" autocomplete="address-level2" required disabled><option value="">Primero seleccione un departamento</option></select></div>`+
    quoteInput('ubicacion','Dirección o referencia del proyecto','Ubicación o referencia',{placeholder:'Aldea, barrio, finca o una referencia'});
  const solar=quoteSection('Lugar de instalación',
    quoteSelect('tipo-propiedad','Tipo de propiedad','Tipo de propiedad',['Vivienda','Comercio','Industria','Finca','Otro'])+
    quoteSelect('tipo-techo','Tipo de techo o superficie','Tipo de instalación',['Lámina','Terraza de concreto','Teja','Estructura en suelo','Otro','No lo sé'])+
    quoteElectricalFields());
  return `<span class="eyebrow">Formulario de cotización</span><h2>${system.name}</h2><p>${system.description}</p><p class="field-help">Los campos con * son obligatorios.</p><form class="form-grid" data-system-request><input type="hidden" name="Tipo de sistema" value="${system.name}">${common}${key==='bombeo-solar'?quotePumpFields():solar+(key==='aislado'?'':quoteConsumptionFields())+(key==='hibrido'||key==='aislado'?quoteLoadFields(key==='aislado'):'')}<div class="field full"><label for="comentarios">Comentarios y necesidades especiales</label><textarea id="comentarios" name="Comentarios"></textarea></div><p class="full field-help">Se abrirá WhatsApp con su solicitud lista para enviar a EsquiSolar. La página no guarda los datos del formulario.</p><button class="btn btn-green full" type="submit">Enviar solicitud por WhatsApp</button><p class="full quote-form-status" role="status" data-quote-status></p></form>`;
}
document.addEventListener('DOMContentLoaded',()=>{
  const key=new URLSearchParams(location.search).get('sistema');
  if(!Object.prototype.hasOwnProperty.call(QUOTE_SYSTEMS,key))return;
  const host=document.querySelector('[data-system-form]');if(!host)return;
  host.innerHTML=buildQuoteForm(key);
  document.querySelector('[data-system-picker]').hidden=true;
  document.querySelector('[data-system-details]').hidden=false;
  document.querySelector('.page-hero h1').textContent=`Cotice su ${QUOTE_SYSTEMS[key].name.toLowerCase()}`;
  document.title=`${QUOTE_SYSTEMS[key].name} · Cotización | EsquiSolar`;
  const form=host.querySelector('form'),department=host.querySelector('#departamento'),municipality=host.querySelector('#municipio');
  const locations=window.GT_LOCATIONS;
  if(Array.isArray(locations)&&locations.length){
    locations.forEach(item=>department.add(new Option(item.departamento,item.departamento)));
    department.addEventListener('change',()=>{
      const selected=locations.find(item=>item.departamento===department.value);
      municipality.innerHTML='<option value="">Seleccione un municipio</option>';
      municipality.disabled=!selected;
      if(selected)selected.municipios.forEach(name=>municipality.add(new Option(name,name)));
    });
  }else{
    department.outerHTML='<input id="departamento" name="Departamento" autocomplete="address-level1" placeholder="Escriba su departamento" required>';
    municipality.outerHTML='<input id="municipio" name="Municipio" autocomplete="address-level2" placeholder="Escriba su municipio" required>';
  }
  form.addEventListener('submit',event=>{event.preventDefault();sendQuote(form,QUOTE_SYSTEMS[key].name)});
});
