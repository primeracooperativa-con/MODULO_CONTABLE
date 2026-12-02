import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encontro '+a);return html.slice(i,j)};
const editor=between('function newImputation(operation,editId,serviceId){','function supplierDetail(id){');
const submit=between(' if(action==="save-imputation"||action==="update-imputation"){','\n}\nfunction closeModal(){');
const actionHandler=html.slice(html.indexOf('if(act==="new-imputation")'),html.indexOf('if(act==="pick-reader-json")'));
test('la acción Editar abre el formulario con la imputación existente',()=>{
 assert.match(html,/data-action="edit-imputation" data-id=/);
 assert.match(actionHandler,/if\(act==="edit-imputation"\)newImputation\(null,a\.dataset\.id\)/);
 assert.match(editor,/existing\?\.rows/);
 assert.match(editor,/Editar imputación/);
});
test('la edición conserva ID, operación, servicio e historial',()=>{
 assert.match(editor,/op\.disabled=true/);
 assert.match(editor,/h\.name="operation"/);
 assert.match(submit,/data\.imputations\.find\(x=>x\.id===editingImputationId\)/);
 assert.match(submit,/serviceId:serviceId\|\|existing\.serviceId/);
 assert.match(submit,/action:"Distribución modificada"/);
});
test('valida las tres modalidades y suma contra la base correcta',()=>{
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(submit.includes('"'+mode+'"'));
 assert.match(submit,/mode==="Por porcentajes"\?100:mode==="Por importes"\?total:qty/);
 assert.match(submit,/Math\.abs\(sum-target\)>\.01/);
 assert.match(submit,/!Number\.isFinite\(value\)\|\|value<0/);
});
test('guarda cantidades, porcentajes e importes calculados por distribución',()=>{
 assert.match(submit,/quantityBase:qty/);
 assert.match(submit,/quantity\};/);
 assert.match(submit,/percent:mode==="Por porcentajes"/);
 assert.match(submit,/amount:mode==="Por importes"/);
});
test('no permite imputaciones sin operación ni servicio asociado',()=>{
 assert.match(submit,/if\(!operationId&&!serviceId\)/);
 assert.match(submit,/data\.purchases\.some/);
 assert.match(submit,/data\.services\.some/);
});
test('las cuentas y centros se validan contra catálogos provisionales',()=>{
 assert.match(submit,/data\.accounts\.some\(x=>x\.code===p\[1\]\)/);
 assert.match(submit,/data\.costCenters\.some\(x=>x\.code===p\[2\]\)/);
});
test('el JavaScript completo mantiene sintaxis válida',()=>{
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
 assert.ok(scripts.length);for(const source of scripts)new vm.Script(source);
});
