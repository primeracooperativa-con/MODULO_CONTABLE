import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const Core=require('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/core.js');
const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encuentra '+a);return html.slice(i,j)};
const purchaseForm=between('function newPurchase(sourceDocId){','function newReceipt(operationId){');
const receiptForm=between('function newReceipt(operationId){','function newArticle(editId){');
const purchaseItemForm=between('function newPurchaseItem(operationId){','function newReceipt(operationId){');
const purchaseDetail=between('function renderPurchaseDetail(){','function newDoc(){');
const submit=between('function handleSubmit(form){','function closeModal(){');
const docsForm=between('function newDoc(){','function newPurchase(sourceDocId){');
const receiptCore=Core.registerReceipt.toString();
function receiptFixture(){return {purchases:[{id:'OP-1',supplier:'Proveedor demo',items:[{name:'Artículo',ordered:10,received:0,unit:'unidad'}],docs:[],receipts:[],history:[],receipt:'Pendiente',status:'En curso'}]};}

test('la operación permite iniciarse antes de documentación o desde comprobante',()=>{
 assert.ok(purchaseForm.includes('Previo a la documentación'));
 assert.ok(purchaseForm.includes('Creada desde comprobante'));
 assert.ok(purchaseForm.includes('sourceDocId'));
 assert.ok(submit.includes('sourceDoc.operation=id'));
});
test('el alta de operación conserva proveedor, fecha, sectores y renglones documentados',()=>{
 assert.ok(purchaseForm.includes('Descripción|Cantidad|Unidad|Distribución'));
 assert.ok(submit.includes('ordered,received:0'));
 assert.ok(submit.includes('allocations=[{sector:sectorsList[0]'));
 assert.ok(submit.includes('status:"Esperando documentación"'));
});
test('la operación conserva relaciones de múltiples documentos',()=>{
 assert.ok(purchaseDetail.includes('x.docs.map'));
 assert.ok(submit.includes('op.docs.push(sourceDoc.id)'));
 assert.ok(submit.includes('sourceDoc.operation=id'));
});
test('recepción se informa por sector y espera revisión de Contabilidad',()=>{
 assert.ok(receiptForm.includes('Responsable / sector que informa'));
 assert.ok(receiptForm.includes('name="itemIndex"'));
 assert.ok(submit.includes('Core.registerReceipt'));
 assert.ok(html.includes('Core.applyReceiptDecision'));
});
test('se permiten recepciones parciales y acumuladas por artículo',()=>{
 const d=receiptFixture(),p=d.purchases[0];
 const one=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:4,condition:'Conforme',date:'2026-12-02',reportedBy:'Empaque'},'2026-12-02T10:00:00Z');
 assert.equal(one.ok,true);
 assert.equal(Core.applyReceiptDecision(d,'OP-1',one.receipt.id,'approve','Contabilidad','2026-12-02T11:00:00Z').ok,true);
 assert.equal(p.items[0].received,4);
 assert.equal(p.receipt,'Parcial');
 const two=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:6,condition:'Conforme',date:'2026-12-03',reportedBy:'Empaque'},'2026-12-03T10:00:00Z');
 assert.equal(Core.applyReceiptDecision(d,'OP-1',two.receipt.id,'approve','Contabilidad','2026-12-03T11:00:00Z').ok,true);
 assert.equal(p.items[0].received,10);
 assert.equal(p.receipt,'Completa');
 assert.ok(purchaseDetail.includes('x.receipts.map'));
});
test('faltantes, sobrantes y daños exigen observaciones',()=>{
 for(const value of ['Faltante','Sobrante','Dañado','Mixto / requiere observación'])assert.ok(receiptForm.includes(value));
 assert.ok(receiptCore.includes('Describí la diferencia y la acción inmediata'));
 assert.ok(receiptCore.includes('condition'));
});
test('una recepción devuelta no suma cantidades y mantiene historial',()=>{
 const d=receiptFixture(),p=d.purchases[0];
 const r=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:4,condition:'Dañado',date:'2026-12-02',reportedBy:'Empaque',notes:'Envase roto'});
 assert.equal(r.ok,true);
 assert.equal(Core.applyReceiptDecision(d,'OP-1',r.receipt.id,'return','Contabilidad').ok,true);
 assert.equal(p.items[0].received,0);
 assert.equal(r.receipt.status,'Devuelta al sector');
});
test('se puede registrar un faltante total sin declarar unidades recibidas',()=>{
 const d=receiptFixture();
 const r=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:0,condition:'Faltante',date:'2026-12-02',reportedBy:'Empaque',notes:'No llegó el artículo'});
 assert.equal(r.ok,true);
 const bad=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:0,condition:'Faltante',date:'2026-12-02',reportedBy:'Empaque',notes:''});
 assert.equal(bad.ok,false);
});
test('rechaza recepciones superiores a lo documentado sin clasificar sobrante',()=>{
 const d=receiptFixture();
 const r=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:11,condition:'Conforme',date:'2026-12-02',reportedBy:'Empaque'});
 assert.equal(r.ok,false);
 assert.ok(r.error.includes('supera lo documentado'));
});
test('notas de crédito y débito requieren factura original del mismo proveedor',()=>{
 assert.ok(docsForm.includes('Nota de crédito'));
 assert.ok(docsForm.includes('Nota de débito'));
 assert.ok(docsForm.includes('Factura original'));
 assert.ok(submit.includes('La nota de crédito/débito debe vincularse'));
 assert.ok(submit.includes('El proveedor debe coincidir con la factura original'));
 assert.ok(submit.includes('adjustsDocument'));
});
test('el detalle de compra muestra pestañas de documentos, artículos, recepciones e imputaciones',()=>{
 for(const tab of ['Documentación','Artículos','Recepciones','Imputaciones','Historial'])assert.ok(purchaseDetail.includes(tab));
 assert.ok(purchaseDetail.includes('new-receipt'));
});
test('cada renglón permite distribuir cantidades entre varios sectores',()=>{
 assert.ok(submit.includes('parts[3].split(",")'));
 assert.ok(submit.includes('allocations.reduce((sum,x)=>sum+x.quantity,0)-ordered'));
 assert.ok(purchaseDetail.includes('a.allocations'));
});
test('la distribución general de la operación conserva las tres modalidades de imputación',()=>{
 assert.ok(purchaseDetail.includes('detailTab==="Imputaciones"'));
 assert.ok(purchaseDetail.includes('new-imputation'));
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(html.includes(mode));
});
test('una operación creada sin renglones puede completarse después con artículos y sectores',()=>{
 assert.ok(purchaseDetail.includes('add-purchase-item'));
 assert.ok(purchaseItemForm.includes('Distribución sectorial'));
 assert.ok(submit.includes('if(action==="save-purchase-item")'));
 assert.ok(submit.includes('op.items.push'));
});
test('el JavaScript completo de la demo conserva sintaxis válida',()=>{
 const scripts=html.split('<script>').slice(1).map(x=>x.split('</script>')[0]).filter(x=>x.trim());
 assert.ok(scripts.length>0);for(const source of scripts)new vm.Script(source);
});
