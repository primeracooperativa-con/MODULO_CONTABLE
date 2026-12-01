import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encuentra '+a);return html.slice(i,j)};
const validation=between('function normalizarCUIT(valor){','function supplierHistory(');
const save=between(' if(action==="save-supplier"||action==="update-supplier"){','\n if(action==="save-service")');
const detail=between('function supplierDetail(id){','function suggestions(docId){');
const action=between(' if(act==="request-supplier-review"){','\n if(act==="back-purchases")');
const evaluate=new Function(validation+'; return {normalizarCUIT,validarCUIT};')();

test('normaliza CUIT y valida digito verificador',()=>{
 assert.equal(evaluate.normalizarCUIT('30-71185877-2'),'30711858772');
 assert.equal(evaluate.validarCUIT('30-71185877-2'),true);
 assert.equal(evaluate.validarCUIT('30-71185877-0'),false);
 assert.equal(evaluate.validarCUIT('123'),false);
});
test('alta provisional exige razon social y CUIT valido cuando se informa',()=>{
 assert.match(save,/if\(!name\)/);
 assert.match(save,/if\(v\.tax&&!validarCUIT\(tax\)\)/);
 assert.match(save,/status:"Provisional"/);
});
test('alta evita duplicar CUIT y genera ID incremental estable',()=>{
 assert.match(save,/data\.suppliers\.some\(x=>x\.id!==editingSupplierId&&normalizarCUIT\(x\.tax\)===tax\)/);
 assert.match(save,/Math\.max\(0,\.\.\.data\.suppliers\.map/);
 assert.match(save,/supplierHistory\(supplier,"Alta provisional"/);
});
test('ficha ofrece solicitud solo para provisional con CUIT valido',()=>{
 assert.match(detail,/\(s\.status==="Provisional"\|\|s\.status==="Rechazado"\)&&validarCUIT\(s\.tax\)/);
 assert.match(detail,/esc\(s\.status\)/);
 assert.match(detail,/Historial/);
 assert.match(detail,/No crea ni modifica registros del Maestro Central/);
});
test('solicitud exige proveedor provisional y CUIT valido, conserva registro local',()=>{
 assert.match(action,/!\["Provisional","Rechazado"\]\.includes\(supplier\.status\)/);
 assert.match(action,/validarCUIT\(supplier\.tax\)/);
 assert.match(action,/supplier\.status="Pendiente de homologación"/);
 assert.match(action,/supplierHistory\(supplier,"Solicitud de homologación"/);
 assert.match(action,/save\(\)/);
});
test('no se simula la creacion en Maestro Central',()=>{
 assert.doesNotMatch(html,/Alta central simulada/);
 assert.doesNotMatch(html,/centralize-supplier/);
 assert.match(html,/sin alta en Maestro Central/);
});
