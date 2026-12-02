import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const Core=require('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/core.js');
const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');

function fixture(){
 return {
  suppliers:[{id:'PR-1',name:'Proveedor Demo',tax:'30-70000111-8',status:'Identificado'}],
  articles:[],
  services:[{id:'SG-1',name:'Servicio eléctrico',provider:'Proveedor Demo',date:'2026-12-02',amount:1000,currency:'ARS',category:'Servicios públicos',sector:'Empaque',status:'Pendiente de imputación',docId:'DC-1',operationId:'',taxes:{},history:[]}],
  docs:[{id:'DC-1',type:'Factura A',number:'0001-00000001',date:'2026-12-02',supplier:'Proveedor Demo',total:1000,currency:'ARS',status:'Validado',sector:'Empaque',operation:'OP-1',items:0,adjustments:[]}],
  purchases:[{id:'OP-1',supplier:'Proveedor Demo',date:'2026-12-02',sectors:['Empaque'],docs:['DC-1'],status:'En curso',receipt:'Pendiente',imputation:'Pendiente',description:'Compra demo',items:[{name:'Insumo demo',ordered:10,received:0,unit:'unidad'}],receipts:[],history:[]}],
  imputations:[],accounts:[{code:'A1',name:'Cuenta demo',status:'Provisional'}],
  costCenters:[{code:'C1',name:'Centro demo',status:'Provisional'}],
  expenseCategories:['Servicios públicos'],serviceTemplates:[],audit:[]
 };
}

test('normalización conserva datos anteriores y completa colecciones nuevas',()=>{
 const normalized=Core.normalizeDemoData({services:[{id:'SG-1'}]},fixture());
 assert.equal(normalized.services.length,1);
 assert.equal(normalized.services[0].history.length,0);
 for(const key of ['suppliers','articles','docs','purchases','imputations','accounts','costCenters','audit','serviceTemplates'])assert.ok(Array.isArray(normalized[key]));
 assert.ok(normalized.expenseCategories.includes('Servicios públicos'));
});
test('auditoría detecta altas, modificaciones y eliminaciones sin registrar el propio log',()=>{
 const before={suppliers:[{id:'PR-1',name:'Antes'}],articles:[{id:'AR-1',name:'A'}],audit:[]};
 const after={suppliers:[{id:'PR-1',name:'Después'},{id:'PR-2',name:'Nuevo'}],articles:[],audit:[]};
 const events=Core.buildAuditEvents(before,after,'2026-12-02T12:00:00.000Z');
 assert.deepEqual(events.map(x=>x.action).sort(),['Alta','Eliminación','Modificación']);
 assert.ok(events.every(x=>x.origin==='DEMO'));
});
test('el tablero calcula métricas y alertas a partir de los registros',()=>{
 const d=fixture();
 d.docs.push({id:'DC-2',type:'Remito R',number:'R-2',supplier:'Proveedor Demo',date:'2026-12-02',status:'Por revisar'});
 d.services[0].status='Provisional · falta respaldo';d.services[0].docId='';
 d.suppliers.push({id:'PR-2',name:'Otro proveedor',status:'Pendiente de homologación'});
 d.articles.push({id:'AR-1',name:'Artículo pendiente',status:'Pendiente de homologación'});
 d.serviceTemplates=[{id:'RT-1',name:'Luz',provider:'Proveedor Demo',status:'Activa',nextDate:'2026-12-01'}];
 const board=Core.deriveDashboard(d,'2026-12-02');
 assert.equal(board.metrics.pendingDocs,1);
 assert.equal(board.metrics.provisionalServices,1);
 assert.equal(board.metrics.pendingSuppliers,1);
 assert.equal(board.metrics.pendingArticles,1);
 assert.equal(board.metrics.dueRecurrences,1);
 assert.ok(board.alerts.some(x=>x.entityType==='document'&&x.entityId==='DC-2'));
 assert.ok(board.alerts.some(x=>x.entityType==='recurrence'&&x.entityId==='RT-1'));
});
test('control de integridad detecta duplicados y referencias inválidas',()=>{
 const d=fixture();
 d.docs.push({...d.docs[0],id:'DC-2'});
 d.purchases[0].docs.push('DC-INEXISTENTE');
 d.services[0].operationId='OP-INEXISTENTE';
 d.imputations.push({id:'IM-1',operation:'OP-INEXISTENTE',mode:'Por porcentajes',total:100,rows:[{sector:'Empaque',value:100,percent:100,amount:100,accountCode:'NO-EXISTE'}],status:'Pendiente de revisión'});
 const findings=Core.inspectIntegrity(d);
 assert.ok(findings.some(x=>x.severity==='error'&&x.message.includes('Comprobante duplicado')));
 assert.ok(findings.some(x=>x.message.includes('DC-INEXISTENTE')));
 assert.ok(findings.some(x=>x.message.includes('OP-INEXISTENTE')));
 assert.ok(findings.some(x=>x.message.includes('NO-EXISTE')));
});
test('una recepción parcial se registra, confirma y acumula hasta completar la cantidad',()=>{
 const d=fixture(),p=d.purchases[0];
 const first=Core.registerReceipt(d,p.id,{itemIndex:0,quantity:4,condition:'Conforme',date:'2026-12-02',reportedBy:'Sector Empaque'},'2026-12-02T10:00:00.000Z');
 assert.equal(first.ok,true);
 assert.equal(first.receipt.status,'Informada');
 assert.equal(p.items[0].received,0);
 assert.equal(Core.applyReceiptDecision(d,p.id,first.receipt.id,'approve','Contabilidad','2026-12-02T11:00:00.000Z').ok,true);
 assert.equal(p.items[0].received,4);
 assert.equal(p.receipt,'Parcial');
 const second=Core.registerReceipt(d,p.id,{itemIndex:0,quantity:6,condition:'Conforme',date:'2026-12-03',reportedBy:'Sector Empaque'},'2026-12-03T10:00:00.000Z');
 assert.equal(second.ok,true);
 assert.equal(Core.applyReceiptDecision(d,p.id,second.receipt.id,'approve','Contabilidad','2026-12-03T11:00:00.000Z').ok,true);
 assert.equal(p.items[0].received,10);
 assert.equal(p.receipt,'Completa');
 assert.equal(p.status,'Recepción completa');
});
test('una recepción con faltante total admite cero unidades pero exige observación',()=>{
 const d=fixture(),p=d.purchases[0];
 const missing=Core.registerReceipt(d,p.id,{itemIndex:0,quantity:0,condition:'Faltante',date:'2026-12-02',reportedBy:'Empaque',notes:'No llegó el artículo'},'2026-12-02T10:00:00.000Z');
 assert.equal(missing.ok,true);
 const bad=Core.registerReceipt(d,p.id,{itemIndex:0,quantity:0,condition:'Faltante',date:'2026-12-02',reportedBy:'Empaque',notes:''});
 assert.equal(bad.ok,false);
 assert.match(bad.error,/acción inmediata/);
});
test('la recepción devuelta no acumula cantidades y queda trazada',()=>{
 const d=fixture(),p=d.purchases[0];
 const r=Core.registerReceipt(d,p.id,{itemIndex:0,quantity:4,condition:'Dañado',date:'2026-12-02',reportedBy:'Empaque',notes:'Envase roto'},'2026-12-02T10:00:00.000Z');
 const result=Core.applyReceiptDecision(d,p.id,r.receipt.id,'return','Contabilidad','2026-12-02T11:00:00.000Z');
 assert.equal(result.ok,true);
 assert.equal(p.items[0].received,0);
 assert.equal(r.receipt.status,'Devuelta al sector');
 assert.match(p.history[0].action,/devuelta/i);
});
test('rechaza recepciones superiores a lo documentado sin clasificar sobrante',()=>{
 const d=fixture();
 const r=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:11,condition:'Conforme',date:'2026-12-02',reportedBy:'Empaque'});
 assert.equal(r.ok,false);
 assert.match(r.error,/supera lo documentado/);
});
test('imputación porcentual distribuye entre sectores, cuentas y centros',()=>{
 const d=fixture();
 const result=Core.createImputation(d,{mode:'Por porcentajes',total:1000,quantity:0,serviceId:'SG-1',allocations:[
  {sector:'Empaque',accountCode:'A1',costCenterCode:'C1',value:60,quantity:0},
  {sector:'Frigorífico',accountCode:'A1',costCenterCode:'C1',value:40,quantity:0}
 ]},'2026-12-02T12:00:00.000Z');
 assert.equal(result.ok,true);
 assert.equal(result.imputation.rows.length,2);
 assert.equal(result.imputation.rows[0].amount,600);
 assert.equal(result.imputation.rows[1].amount,400);
 assert.equal(result.imputation.status,'Pendiente de revisión');
});
test('imputación por importes y cantidades valida la suma contra su base',()=>{
 const d=fixture();
 const money=Core.createImputation(d,{mode:'Por importes',total:1000,quantity:0,serviceId:'SG-1',allocations:[
  {sector:'Empaque',value:700,quantity:0},{sector:'Frigorífico',value:300,quantity:0}
 ]});
 assert.equal(money.ok,true);
 const quantity=Core.createImputation(d,{mode:'Por cantidades',total:1000,quantity:10,operationId:'OP-1',allocations:[
  {sector:'Empaque',value:6,quantity:6},{sector:'Frigorífico',value:4,quantity:4}
 ]});
 assert.equal(quantity.ok,true);
 assert.equal(quantity.imputation.rows.reduce((n,x)=>n+x.value,0),10);
 const invalid=Core.createImputation(d,{mode:'Por cantidades',total:1000,quantity:10,operationId:'OP-1',allocations:[{sector:'Empaque',value:9,quantity:9}]});
 assert.equal(invalid.ok,false);
});
test('imputación rechaza cuentas y centros inexistentes y vínculos ausentes',()=>{
 const d=fixture();
 const bad=Core.createImputation(d,{mode:'Por importes',total:10,quantity:0,serviceId:'SG-1',allocations:[{sector:'Empaque',accountCode:'BAD',value:10,quantity:0}]});
 assert.equal(bad.ok,false);
 assert.match(bad.error,/cuenta BAD/);
 const noLink=Core.createImputation(d,{mode:'Por importes',total:10,quantity:0,allocations:[{sector:'Empaque',value:10,quantity:0}]});
 assert.equal(noLink.ok,false);
});
test('editar imputación conserva ID, agrega historial y vuelve a revisión',()=>{
 const d=fixture();
 const first=Core.createImputation(d,{mode:'Por importes',total:1000,quantity:0,serviceId:'SG-1',allocations:[{sector:'Empaque',value:1000,quantity:0}]});
 const id=first.imputation.id;
 const updated=Core.createImputation(d,{mode:'Por porcentajes',total:1200,quantity:0,serviceId:'SG-1',existingId:id,allocations:[{sector:'Empaque',value:100,quantity:0}]});
 assert.equal(updated.ok,true);
 assert.equal(updated.imputation.id,id);
 assert.equal(updated.imputation.status,'Pendiente de revisión');
 assert.ok(updated.imputation.history.some(x=>x.action==='Distribución modificada'));
});
test('Contabilidad puede aprobar o devolver una imputación y actualiza el servicio asociado',()=>{
 const d=fixture();
 const a=Core.createImputation(d,{mode:'Por importes',total:1000,quantity:0,serviceId:'SG-1',allocations:[{sector:'Empaque',value:1000,quantity:0}]});
 assert.equal(Core.applyImputationDecision(d,a.imputation.id,'approve','2026-12-02T12:00:00.000Z').ok,true);
 assert.equal(a.imputation.status,'Aprobada en demo');
 assert.equal(d.services[0].status,'Aprobado en demo');
 const b=Core.createImputation(d,{mode:'Por importes',total:500,quantity:0,serviceId:'SG-1',allocations:[{sector:'Empaque',value:500,quantity:0}]});
 assert.equal(Core.applyImputationDecision(d,b.imputation.id,'return','2026-12-02T12:00:00.000Z').ok,true);
 assert.equal(b.imputation.status,'Devuelta para corrección');
 assert.equal(d.services[0].status,'Devuelto para corrección');
});
test('informes respetan período, proveedor, sector, categoría y estado',()=>{
 const d=fixture();
 Core.createImputation(d,{mode:'Por importes',total:1000,quantity:0,serviceId:'SG-1',allocations:[{sector:'Empaque',value:1000,quantity:0}]});
 const result=Core.getReportData(d,{from:'2026-12-01',to:'2026-12-31',provider:'proveedor',sector:'Empaque',category:'Servicios públicos',status:'pending'});
 assert.equal(result.services.length,1);
 assert.equal(result.docs.length,0);
 assert.equal(result.imputations.length,1);
 const wrong=Core.getReportData(d,{sector:'Frigorífico',category:'Servicios públicos'});
 assert.equal(wrong.services.length,0);
 assert.equal(wrong.imputations.length,0);
});
test('flujo integrado compra, recepción, imputación, aprobación, tablero y auditoría',()=>{
 const d=fixture(),before=structuredClone(d);
 const receipt=Core.registerReceipt(d,'OP-1',{itemIndex:0,quantity:10,condition:'Conforme',date:'2026-12-02',reportedBy:'Empaque'},'2026-12-02T10:00:00.000Z');
 assert.equal(receipt.ok,true);
 assert.equal(Core.applyReceiptDecision(d,'OP-1',receipt.receipt.id,'approve','Contabilidad','2026-12-02T11:00:00.000Z').ok,true);
 const imp=Core.createImputation(d,{mode:'Por importes',total:1000,quantity:0,operationId:'OP-1',allocations:[{sector:'Empaque',accountCode:'A1',costCenterCode:'C1',value:1000,quantity:0}]});
 assert.equal(imp.ok,true);
 assert.equal(Core.applyImputationDecision(d,imp.imputation.id,'approve','2026-12-02T12:00:00.000Z').ok,true);
 const events=Core.buildAuditEvents(before,d,'2026-12-02T12:01:00.000Z');
 assert.ok(events.some(x=>x.entity==='Operación de compra'&&x.action==='Modificación'));
 assert.ok(events.some(x=>x.entity==='Imputación'&&x.action==='Alta'));
 assert.equal(Core.deriveDashboard(d,'2026-12-02').metrics.pendingReceipts,0);
 assert.equal(Core.deriveDashboard(d,'2026-12-02').metrics.pendingImputations,0);
 assert.equal(Core.inspectIntegrity(d).filter(x=>x.severity==='error').length,0);
});
test('el tablero, la auditoría y el control de integridad están conectados en la interfaz',()=>{
 assert.match(html,/<script src="\.\.\/core\.js"><\/script>|<script src="\.\/core\.js"><\/script>/);
 assert.match(html,/Core\.deriveDashboard/);
 assert.match(html,/Core\.buildAuditEvents/);
 assert.match(html,/Core\.inspectIntegrity/);
 assert.match(html,/function renderAudit\(\)/);
 assert.match(html,/function renderIntegrity\(\)/);
 assert.match(html,/data-page="integridad"/);
 assert.match(html,/data-page="auditoria"/);
});
test('todos los botones de acción declarados tienen un manejador y las rutas tienen render',()=>{
 const handler=html.slice(html.indexOf('document.addEventListener("click"'),html.indexOf('document.addEventListener("submit"'));
 const actions=[...new Set([...html.matchAll(/data-action="([a-z-]+)"/g)].map(x=>x[1]))];
 const unhandled=actions.filter(x=>!handler.includes('act==="'+x+'"')&&!handler.includes('act==="approve-imputation"||act==="return-imputation"') );
 assert.deepEqual(unhandled,[]);
 const pages=[...new Set([...html.matchAll(/data-page="([a-z-]+)"/g)].map(x=>x[1]))];
 for(const page of pages)assert.ok(html.includes('case"'+page+'"'),"Falta render para la ruta "+page);
});
test('restablecer demo normaliza colecciones nuevas y no deja pantallas sin datos',()=>{
 assert.match(html,/data=Core\.normalizeDemoData\(seed,seed\)/);
 assert.equal(typeof Core.normalizeDemoData,'function');
});

test('el control detecta discrepancias entre proveedor de compra y proveedor del comprobante',()=>{
 const d=fixture();
 d.docs[0].supplier='Proveedor diferente';
 const findings=Core.inspectIntegrity(d);
 assert.ok(findings.some(x=>x.message.includes('no coincide con el proveedor de la operación')));
});
test('los informes por período excluyen imputaciones sin fecha de origen',()=>{
 const d=fixture();
 d.imputations.push({id:'IM-SIN-FECHA',operation:'OP-NO-EXISTE',mode:'Por importes',total:100,rows:[{sector:'Empaque',amount:100,value:100,percent:100}],status:'Pendiente de revisión'});
 const all=Core.getReportData(d,{});
 assert.equal(all.imputations.length,1);
 const ranged=Core.getReportData(d,{from:'2026-12-01',to:'2026-12-31'});
 assert.equal(ranged.imputations.length,0);
});
test('el total de imputaciones del informe respeta el sector seleccionado',()=>{
 assert.ok(html.includes('totalImputations=imps.reduce((n,m)=>(n+(m.rows||[]).filter(r=>!activeReportFilters.sector||r.sector===activeReportFilters.sector).reduce((sum,r)=>sum+Number(r.amount||0),0)),0)')||html.includes('totalImputations=imps.reduce((n,m)=>n+(m.rows||[]).filter(r=>!activeReportFilters.sector||r.sector===activeReportFilters.sector).reduce((sum,r)=>sum+Number(r.amount||0),0),0)'));
});
test('el tablero no contiene alertas fijas y deriva sus pendientes del modelo',()=>{
 const home=html.slice(html.indexOf('function renderHome(){'),html.indexOf('function renderPurchases(){'));
 assert.ok(home.includes('Core.deriveDashboard(data'));
 assert.ok(!home.includes('OP-0043'));
 assert.ok(!home.includes('Distribución por revisar'));
});

test('cada acceso rápido construido con btn tiene un manejador',()=>{
 const handler=html.slice(html.indexOf('document.addEventListener("click"'),html.indexOf('document.addEventListener("submit"'));
 const buttonActions=[...new Set([...html.matchAll(/btn\("[^"]*","([a-z-]+)"/g)].map(x=>x[1]))];
 const missing=buttonActions.filter(x=>!handler.includes('act==="'+x+'"'));
 assert.deepEqual(missing,[]);
});
test('guardar cambios produce auditoría automática y la auditoría se puede exportar',()=>{
 const save=html.slice(html.indexOf('function save(){'),html.indexOf('\nfunction money(',html.indexOf('function save(){')));
 assert.ok(save.includes('Core.buildAuditEvents'));
 assert.ok(save.includes('data.audit='));
 assert.ok(html.includes('Exportar auditoría'));
 assert.ok(html.includes('if(act==="export-audit")exportCSV("audit")'));
 assert.ok(html.includes('function renderAudit()'));
});
test('el control de integridad exporta hallazgos sin corregir datos automáticamente',()=>{
 const integrity=html.slice(html.indexOf('function renderIntegrity()'),html.indexOf('function documentDetail(',html.indexOf('function renderIntegrity()')));
 assert.ok(integrity.includes('Core.inspectIntegrity(data)'));
 assert.ok(integrity.includes('data-action="export-integrity"'));
 assert.ok(integrity.includes('no corrige ni elimina datos automáticamente'));
});
