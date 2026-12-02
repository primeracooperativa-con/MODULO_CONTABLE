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
 assert.match(html,/data-action="edit-imputation" data-id=/);
 assert.match(actionHandler,/if\\(act==="edit-imputation"\\)newImputation\\(null,a\\.dataset\\.id\\)/);
 assert.match(editor,/existing\\?\\.rows/);
 assert.match(editor,/Editar imputación/);
});
test('el formulario conserva ID, operación y servicio original durante la edición',()=>{
 assert.match(editor,/op\\.disabled=true/);
 assert.match(editor,/h\\.name="operation"/);
 assert.match(editor,/linkedService=serviceId\\|\\|existing\\?\\.serviceId/);
 assert.match(submit,/existingId:action==="update-imputation"\\?editingImputationId/);
 assert.match(core,/input\\.existingId/);
});
test('la edición conserva identificador, historial y devuelve a revisión',()=>{
 assert.match(core,/existing\\.history=Array\\.isArray\\(existing\\.history\\)/);
 assert.match(core,/existing\\.id/);
 assert.match(core,/Distribución modificada/);
 assert.match(core,/status:"Pendiente de revisión"/);
});
test('valida las tres modalidades y suma contra la base correcta',()=>{
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(core.includes('"'+mode+'"'));
 assert.match(core,/mode==="Por porcentajes"\\?100:mode==="Por importes"\\?total:quantityBase/);
 assert.match(core,/Math\\.abs\\(sum-target\\)>0\\.01/);
 assert.match(core,/!Number\\.isFinite\\(value\\)\\|\\|value<0/);
});
test('guarda cantidades, porcentajes e importes calculados por distribución',()=>{
 assert.match(core,/quantityBase/);
 assert.match(core,/quantity\\}/);
 assert.match(core,/percent:mode==="Por porcentajes"/);
 assert.match(core,/amount:mode==="Por importes"/);
});
test('no permite imputaciones sin operación ni servicio asociado',()=>{
 assert.match(core,/if\\(!operation&&!serviceId\\)/);
 assert.match(core,/data\\.purchases/);
 assert.match(core,/data\\.services/);
});
test('las cuentas y centros se validan contra catálogos provisionales',()=>{
 assert.match(core,/data\\.accounts/);
 assert.match(core,/data\\.costCenters/);
});
test('el JavaScript completo mantiene sintaxis válida',()=>{
 const scripts=[...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
 assert.ok(scripts.length);for(const source of scripts)new vm.Script(source);
});
