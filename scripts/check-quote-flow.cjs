const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM}=require(process.env.QUOTE_JSDOM_PATH||'jsdom');
const root=path.resolve(__dirname,'..');
async function open(query='',locations=true){
  const dom=new JSDOM(fs.readFileSync(path.join(root,'cotizador.html'),'utf8'),{url:`https://esquisolar.com/cotizador.html${query}`,runScripts:'outside-only'});
  const {window}=dom;window.opened=[];window.open=(...args)=>window.opened.push(args);
  window.eval(fs.readFileSync(path.join(root,'js/app.js'),'utf8'));
  if(locations)window.eval(fs.readFileSync(path.join(root,'js/ubicaciones.js'),'utf8'));
  window.eval(fs.readFileSync(path.join(root,'js/cotizacion.js'),'utf8'));
  await new Promise(resolve=>window.document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  return dom;
}
(async()=>{
  const picker=await open();
  const links=[...picker.window.document.querySelectorAll('.quote-option')];
  assert.equal(links.length,4);assert.equal(picker.window.document.querySelectorAll('[data-system-request]').length,0);
  const cases=[['atado-a-la-red','Sistema atado a la red'],['hibrido','Sistema híbrido'],['aislado','Sistema aislado'],['bombeo-solar','Bombeo solar']];
  for(const [key,name] of cases){
    assert.ok(links.some(a=>new URL(a.href).searchParams.get('sistema')===key));
    const dom=await open(`?sistema=${key}#cotizacion`),{window:w}=dom,d=w.document,form=d.querySelector('form[data-system-request]');
    assert.ok(form);assert.equal(d.querySelector('[data-system-picker]').hidden,true);
    assert.equal(d.querySelector('[data-system-details]').hidden,false);
    assert.equal(form.elements['Tipo de sistema'].value,name);
    assert.equal(new Set([...d.querySelectorAll('[id]')].map(x=>x.id)).size,d.querySelectorAll('[id]').length,'Unique ids');
    form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(w.opened.length,0,'Required fields must block submission');
    form.elements.Nombre.value='Cliente de prueba';form.elements['Teléfono'].value='55551234';
    form.elements.Departamento.value='Chiquimula';form.elements.Departamento.dispatchEvent(new w.Event('change'));
    assert.equal(form.elements.Municipio.disabled,false);form.elements.Municipio.value='Esquipulas';
    if(key==='atado-a-la-red'||key==='hibrido'){d.querySelector('#consumo').value='450';assert.ok(!d.querySelector('#potencia-bomba'))}
    if(key==='hibrido'||key==='aislado'){d.querySelector('input[name="Equipo"]').checked=true;d.querySelector('#otros-equipos').value='6 focos de 10 W';assert.ok(d.querySelector('#horas-uso'))}
    if(key==='aislado'){assert.ok(!d.querySelector('#consumo'));assert.ok(!d.querySelector('#distribuidora'));assert.ok(d.querySelector('#autonomia'))}
    if(key==='atado-a-la-red'){assert.ok(!d.querySelector('#horas-respaldo'));assert.ok(!d.querySelector('#otros-equipos'))}
    if(key==='bombeo-solar'){d.querySelector('#potencia-bomba').value='3.5';assert.ok(!d.querySelector('#consumo'));assert.ok(d.querySelector('#corriente-bomba'))}
    form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(w.opened.length,1);
    const wa=new URL(w.opened[0][0]),message=wa.searchParams.get('text');
    assert.equal(wa.origin,'https://wa.me');assert.equal(wa.pathname,'/50236529128');
    for(const text of [name,'Cliente de prueba','55551234','Chiquimula','Esquipulas'])assert.ok(message.includes(text),`${key}: ${text}`);
    if(key==='bombeo-solar')assert.ok(message.includes('3.5'));
    dom.window.close();console.log(`PASS: ${key}, required fields, locations, relevant fields and WhatsApp request`);
  }
  for(const key of ['incorrecto','__proto__']){const dom=await open(`?sistema=${key}`);assert.equal(dom.window.document.querySelectorAll('[data-system-request]').length,0);dom.window.close()}
  const fallback=await open('?sistema=aislado',false);assert.equal(fallback.window.document.querySelector('#departamento').tagName,'INPUT');assert.equal(fallback.window.document.querySelector('#municipio').tagName,'INPUT');fallback.window.close();
  const contact=new JSDOM(fs.readFileSync(path.join(root,'contacto.html'),'utf8'),{url:'https://esquisolar.com/contacto',runScripts:'outside-only'});
  contact.window.eval(fs.readFileSync(path.join(root,'js/app.js'),'utf8'));
  await new Promise(resolve=>contact.window.document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  assert.equal(contact.window.document.querySelector('main h1').textContent,'Contacto');
  assert.equal(contact.window.document.querySelectorAll('main form,main [data-system-picker],main [data-system-form]').length,0);
  const navigation=contact.window.document.querySelector('.nav-links');
  assert.ok(navigation.querySelector('a[href="cotizador.html"]'));
  assert.equal(navigation.querySelector('a[aria-current="page"]').textContent,'Contacto');
  assert.ok(!navigation.textContent.includes('Nosotros'));
  assert.equal(contact.window.document.querySelector('.nav-actions .btn-primary').getAttribute('href'),'cotizador.html#cotizacion');
  for(const text of ['3652 9128','esquisolar@gmail.com','4-59 zona 1','8:00 a. m.','Todo el país'])assert.ok(contact.window.document.querySelector('main').textContent.includes(text));
  const home=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'));
  assert.equal(home.window.document.querySelector('.home-hero-actions .btn-green').getAttribute('href'),'cotizador.html#cotizacion');
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.ok(sitemap.includes('https://esquisolar.com/cotizador'));assert.ok(!sitemap.includes('https://esquisolar.com/nosotros'));
  contact.window.close();home.window.close();picker.window.close();console.log('PASS: separate Contacto and Cotizador, navigation, homepage CTA, four shareable links, sitemap, unknown system fallback and manual location fallback.');
})().catch(error=>{console.error(error);process.exitCode=1});
