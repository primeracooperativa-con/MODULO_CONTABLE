import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encuentra '+a);return html.slice(i,j)};
const supplierForm=between('function newSupplier(editId){','function normalizarCUIT(valor){');
const supplierDetail=between('function supplierDetail(id){','function suggestions(docId){');
const articleForm=between('function newArticle(editId){','function parsePresentations');
const articleParser=between('function parsePresentations','function articleHistory');
const articleDetail=between('function articleDetail(id){','function newSupplier(editId){');
const submit=between('function handleSubmit(form){','function closeModal(){');
const actions=html.slice(html.indexOf('if(act==="request-supplier-review")'),html.indexOf('if(act==="back-purchases")'));

test('CUIT puede quedar vacio en alta provisional, pero si se informa se valida',()=>{
 assert.match(submit,/if\(v\.tax&&!validarCUIT\(tax\)\)/);
 assert.match(supplierForm,/CUIT/);
});
test('la ficha incluye referencias de CUIT, Ingresos Brutos y CBU',()=>{
 assert.match(supplierForm,/makeDoc\("cuit"/);assert.match(supplierForm,/makeDoc\("iibb"/);assert.match(supplierForm,/makeDoc\("bank"/);
 assert.match(supplierDetail,/Constancia CUIT \/ ARCA/);
 assert.match(supplierDetail,/Ingresos Brutos/);
 assert.match(supplierDetail,/CBU \/ constancia bancaria/);
});
test('proveedor puede editarse y la homologacion requiere CUIT valido',()=>{
 assert.match(supplierDetail,/data-action="edit-supplier"/);
 assert.match(supplierDetail,/validarCUIT\(s\.tax\)/);
 assert.match(actions,/!\["Provisional","Rechazado"\]\.includes\(supplier\.status\)/);
 assert.match(actions,/Pendiente de homologación/);
});
test('Contabilidad puede aprobar o rechazar solicitudes en la demo',()=>{
 assert.match(supplierDetail,/data-action="approve-supplier"/);
 assert.match(supplierDetail,/data-action="reject-supplier"/);
 assert.match(actions,/Homologado en demo/);
 assert.match(actions,/Solicitud rechazada en demo/);
 assert.match(supplierDetail,/No crea ni modifica registros del Maestro Central/);
});
test('cambios en proveedor homologado requieren revision y pueden restaurarse',()=>{
 assert.match(submit,/Modificación pendiente de revisión/);
 assert.match(submit,/previousApproved/);
 assert.match(actions,/Modificación rechazada en demo/);
});
test('articulo nuevo es provisional y tiene unidad base y sectores',()=>{
 assert.match(articleForm,/Unidad base/);
 assert.match(articleForm,/Sectores usuarios/);
 assert.match(submit,/status:"Provisional"/);
});
test('presentaciones admiten varias equivalencias positivas y rechazan errores',()=>{
 const fn=new Function(articleParser+';return parsePresentations;')();
 assert.deepEqual(fn('Caja=12, Pack=6','unidad'),[
  {name:'Caja',factor:12,unit:'unidad'},{name:'Pack',factor:6,unit:'unidad'}
 ]);
 assert.throws(()=>fn('Caja=0','unidad'),/mayor que cero/);
 assert.throws(()=>fn('Caja=12, Caja=6','unidad'),/No repitas/);
 assert.throws(()=>fn('Caja doce','unidad'),/Formato/);
});
test('códigos de proveedor tienen formato Proveedor|Código',()=>{
 assert.match(articleForm,/Códigos por proveedor/);
 assert.match(submit,/Cada código de proveedor debe tener formato Proveedor\|Código/);
});
test('artículos tienen ficha, edición e historial',()=>{
 assert.match(html,/data-action="article-detail"/);
 assert.match(articleDetail,/data-action="edit-article"/);
 assert.match(articleDetail,/Historial/);
 assert.match(articleDetail,/Presentaciones/);
 assert.match(articleDetail,/Códigos de proveedor/);
});
test('artículos permiten solicitud, aprobación y rechazo por Contabilidad',()=>{
 assert.match(articleDetail,/request-article-review/);
 assert.match(articleDetail,/approve-article/);
 assert.match(articleDetail,/reject-article/);
 assert.match(actions,/Homologado en demo/);
});
test('cambios de artículo homologado requieren revisión y el rechazo conserva la versión homologada',()=>{
 assert.match(submit,/existing\.status==="Homologado en demo"/);
 assert.match(submit,/previousApproved/);
 assert.match(actions,/Modificación rechazada en demo/);
});
test('las altas y homologaciones siguen siendo locales, sin conexión productiva',()=>{
 assert.match(supplierDetail,/no se suben a un servidor|No crea ni modifica registros del Maestro Central/);
 assert.match(articleDetail,/no actualizan el Maestro Central/);
 assert.doesNotMatch(supplierForm,/fetch\(/);
});

test('el JavaScript completo de la demo conserva sintaxis valida',()=>{
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
 assert.ok(scripts.length>0);
 for(const source of scripts)new vm.Script(source);
});
