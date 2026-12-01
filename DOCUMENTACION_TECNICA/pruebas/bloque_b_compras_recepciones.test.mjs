import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encuentra '+a);return html.slice(i,j)};
const purchaseForm=between('function newPurchase(sourceDocId){','function newReceipt(operationId){');
const receiptForm=between('function newReceipt(operationId){','function newPurchaseItem(operationId){');
const purchaseItemForm=between('function newPurchaseItem(operationId){','function newReceipt(operationId){');
const purchaseDetail=between('function renderPurchaseDetail(){','function newDoc(){');
const submit=between('function handleSubmit(form){','function closeModal(){');
const actions=html.slice(html.indexOf('if(act==="new-receipt")'),html.indexOf('if(act==="back-purchases")'));
const docsForm=between('function newDoc(){','function newPurchase(sourceDocId){');

test('la operación permite iniciarse antes de documentación o desde comprobante',()=>{
 assert.match(purchaseForm,/Previo a la documentación/);
 assert.match(purchaseForm,/Creada desde comprobante/);
 assert.match(purchaseForm,/sourceDocId/);
 assert.match(submit,/Comprobante inicial vinculado/);
});
test('el alta de operación conserva proveedor, fecha, sectores y renglones documentados',()=>{
 assert.match(purchaseForm,/Descripción\|Cantidad\|Unidad\|Distribución/);
 assert.match(submit,/ordered,received:0/);
 assert.match(submit,/allocations=\[\{sector:sectorsList\[0\]/);
 assert.match(submit,/status:"Esperando documentación"/);
});
test('la operación conserva relaciones de múltiples documentos',()=>{
 assert.match(purchaseDetail,/x\.docs\.map/);
 assert.match(submit,/op\.docs\.push\(sourceDoc\.id\)/);
 assert.match(submit,/sourceDoc\.operation=id/);
});
test('recepción se informa por sector y espera revisión de Contabilidad',()=>{
 assert.match(receiptForm,/Responsable \/ sector que informa/);
 assert.match(receiptForm,/name="itemIndex"/);
 assert.match(submit,/status:"Informada"/);
 assert.match(actions,/review-receipt/);
 assert.match(actions,/Confirmada/);
 assert.match(actions,/Devuelta al sector/);
});
test('se permiten recepciones parciales y acumuladas por artículo',()=>{
 assert.match(submit,/op\.receipts\.push\(receipt\)/);
 assert.match(actions,/item\.received=Number\(item\.received\|\|0\)\+receipt\.quantity/);
 assert.match(actions,/Parcialmente recibida/);
 assert.match(purchaseDetail,/x\.receipts\.map/);
});
test('faltantes, sobrantes y daños exigen observaciones',()=>{
 for(const value of ['Faltante','Sobrante','Dañado','Mixto / requiere observación'])assert.ok(receiptForm.includes(value));
 assert.match(submit,/Describí la diferencia y la acción inmediata/);
 assert.match(submit,/condition/);
});
test('notas de crédito y débito requieren factura original del mismo proveedor',()=>{
 assert.match(docsForm,/Nota de crédito/);
 assert.match(docsForm,/Nota de débito/);
 assert.match(docsForm,/Factura original/);
 assert.match(submit,/La nota de crédito\/débito debe vincularse/);
 assert.match(submit,/El proveedor debe coincidir con la factura original/);
 assert.match(submit,/adjustsDocument/);
});
test('el detalle de compra muestra pestañas de documentos, artículos, recepciones e imputaciones',()=>{
 for(const tab of ['Documentación','Artículos','Recepciones','Imputaciones','Historial'])assert.ok(purchaseDetail.includes(tab));
 assert.match(purchaseDetail,/new-receipt/);
});
test('el JavaScript completo de la demo conserva sintaxis válida',()=>{
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
 assert.ok(scripts.length>0);
 for(const source of scripts)new vm.Script(source);
});

test('cada renglon permite distribuir cantidades entre varios sectores',()=>{
 assert.match(submit,/parts\[3\]\.split\(","\)/);
 assert.match(submit,/allocations\.reduce\(\(sum,x\)=>sum\+x\.quantity,0\)-ordered/);
 assert.match(submit,/allocations=\[\{sector:sectorsList\[0\]/);
 assert.match(purchaseDetail,/a\.allocations/);
});
test('la distribución general de la operación sigue usando el circuito de imputaciones existente',()=>{
 assert.match(purchaseDetail,/detailTab==="Imputaciones"/);
 assert.match(purchaseDetail,/new-imputation/);
 assert.match(html,/Por porcentajes/);
 assert.match(html,/Por importes/);
 assert.match(html,/Por cantidades/);
});

test('una operación creada sin renglones puede completarse después con artículos y sectores',()=>{
 assert.match(purchaseDetail,/add-purchase-item/);
 assert.match(purchaseItemForm,/Distribución sectorial/);
 assert.match(submit,/if\(action==="save-purchase-item"\)/);
 assert.match(submit,/op\.items\.push/);
});
test('se puede registrar un faltante total sin declarar unidades recibidas',()=>{
 assert.match(submit,/quantity===0&&condition!=="Faltante"/);
 assert.match(submit,/Describí la diferencia y la acción inmediata/);
});
