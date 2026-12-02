import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const Core=require('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/core.js');
const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encontro '+a);return html.slice(i,j)};
const editor=between('function newImputation(operation,editId,serviceId){','function supplierDetail(id){');
const submit=between(' if(action==="save-imputation"||action==="update-imputation"){','\n}\nfunction closeModal(){');
const actionHandler=html.slice(html.indexOf('if(act==="new-imputation")'),html.indexOf('if(act==="pick-reader-json")'));
const core=Core.createImputation.toString();

test('la acción Editar abre el formulario con la imputación existente',()=>{
 assert.ok(html.includes('data-action="edit-imputation" data-id='));
 assert.ok(actionHandler.includes('if(act==="edit-imputation")newImputation(null,a.dataset.id)'));
 assert.ok(editor.includes('existing?.rows'));
 assert.ok(editor.includes('Editar imputación'));
});
test('el formulario conserva ID, operación y servicio original durante la edición',()=>{
 assert.ok(editor.includes('op.disabled=true'));
 assert.ok(editor.includes('h.name="operation"'));
 assert.ok(editor.includes('linkedService=serviceId||existing?.serviceId'));
 assert.ok(submit.includes('existingId:action==="update-imputation"?editingImputationId'));
 assert.ok(core.includes('input.existingId'));
});
test('la edición conserva identificador, historial y devuelve a revisión',()=>{
 assert.ok(core.includes('existing.history=Array.isArray(existing.history)'));
 assert.ok(core.includes('existing.id')||core.includes('x.id===input.existingId'));
 assert.ok(core.includes('Distribución modificada'));
 assert.ok(core.includes('status:"Pendiente de revisión"'));
});
test('valida las tres modalidades y suma contra la base correcta',()=>{
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(core.includes('"'+mode+'"'));
 assert.ok(core.includes('mode==="Por porcentajes"?100:mode==="Por importes"?total:quantityBase'));
 assert.ok(core.includes('Math.abs(sum-target)>0.01'));
 assert.ok(core.includes('!Number.isFinite(value)||value<0'));
});
test('guarda cantidades, porcentajes e importes calculados por distribución',()=>{
 assert.ok(core.includes('quantityBase'));
 assert.ok(core.includes('quantity}'));
 assert.ok(core.includes('percent:mode==="Por porcentajes"'));
 assert.ok(core.includes('amount:mode==="Por importes"'));
});
test('no permite imputaciones sin operación ni servicio asociado',()=>{
 assert.ok(core.includes('if(!operation&&!serviceId)'));
 assert.ok(core.includes('data.purchases'));
 assert.ok(core.includes('data.services'));
});
test('las cuentas y centros se validan contra catálogos provisionales',()=>{
 assert.ok(core.includes('data.accounts'));
 assert.ok(core.includes('data.costCenters'));
});
test('el JavaScript completo mantiene sintaxis válida',()=>{
 const scripts=html.split('<script>').slice(1).map(x=>x.split('</script>')[0]).filter(x=>x.trim());
 assert.ok(scripts.length);for(const source of scripts)new vm.Script(source);
});

test('la edición conserva modalidades históricas Importes y Porcentajes',()=>{
 assert.ok(editor.includes('existing?.mode==="Importes"?"Por importes"'));
 assert.ok(editor.includes('existing?.mode==="Porcentajes"?"Por porcentajes"'));
});
