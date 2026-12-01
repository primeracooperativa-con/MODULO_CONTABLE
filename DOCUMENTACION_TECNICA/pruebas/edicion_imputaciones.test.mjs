import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const extract=(startText,endText)=>{const a=html.indexOf(startText),b=html.indexOf(endText,a);assert.ok(a>=0&&b>a,'No se encontro '+startText);return html.slice(a,b)};
const editor=extract('function newImputation(operation,editId){','function supplierDetail(id){');
const submit=extract(' if(action==="save-imputation"||action==="update-imputation"){','\n}\nfunction closeModal(){');
const actionHandler=html.slice(html.indexOf('if(act==="new-imputation")'),html.indexOf('if(act==="pick-reader-json")'));
const modalState=html.includes('editingImputationId=null');

test('la accion Editar abre el mismo formulario con los datos existentes',()=>{
 assert.match(html,/data-action="edit-imputation" data-id=/);
 assert.match(actionHandler,/if\(act==="edit-imputation"\)newImputation\(null,a\.dataset\.id\)/);
 assert.match(editor,/existing\?\.rows/);
 assert.match(editor,/Editar imputación/);
});
test('el formulario conserva ID y operación original durante la edición',()=>{
 assert.match(editor,/operationSelect\.disabled=true/);
 assert.match(editor,/hidden\.name="operation"/);
 assert.match(submit,/data\.imputations\.find\(x=>x\.id===editingImputationId\)/);
 assert.match(submit,/Object\.assign\(existing,\{mode,total,quantityBase:qty,rows,status:"Pendiente de revisión",history\}\)/);
 assert.match(submit,/const history=Array\.isArray\(existing\.history\)/);
});
test('acepta las tres modalidades y rechaza números negativos o no finitos',()=>{
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(submit.includes('"'+mode+'"'));
 assert.match(submit,/vals\.some\(n=>!Number\.isFinite\(n\)\|\|n<0\)/);
 assert.match(submit,/Math\.abs\(sum-target\)>\.01/);
});
test('guarda cantidad base y cantidad por sector para la modalidad cantidades',()=>{
 assert.match(submit,/quantityBase:qty/);
 assert.match(submit,/quantity:mode==="Por cantidades"\?n/);
 assert.match(editor,/existing\.quantityBase/);
});
test('una modificación vuelve a Pendiente de revisión y agrega historial',()=>{
 assert.match(submit,/status:"Pendiente de revisión"/);
 assert.match(submit,/action:"Distribución modificada"/);
 assert.match(submit,/previousMode:existing\.mode/);
 assert.match(submit,/previousTotal:existing\.total/);
});
test('la creación conserva su propio ID nuevo y no pisa registros existentes',()=>{
 assert.match(submit,/Math\.max\(0,\.\.\.data\.imputations\.map/);
 assert.match(submit,/data\.imputations\.push\(\{id:nextId/);
 assert.match(submit,/action:"Imputación creada"/);
});
test('la V0.2 mantiene las tres modalidades descritas y no incorpora cuentas ficticias',()=>{
 assert.match(editor,/Las cuentas y centros de costo oficiales todavía deben homologarse/);
 assert.match(html,/Por porcentajes/);
 assert.match(html,/Por importes/);
 assert.match(html,/Por cantidades/);
});
