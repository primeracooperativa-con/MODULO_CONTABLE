import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const html=await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html',import.meta.url),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,'No se encuentra '+a);return html.slice(i,j)};
const serviceForm=between('function newService(editId){','function newServiceTemplate(){');
const serviceDetail=between('function serviceDetail(id){','function renderImputations(){');
const serviceSubmit=between(' if(action==="save-service"){',' if(action==="save-imputation"||action==="update-imputation"){');
const recurrenceForm=between('function newServiceTemplate(){','function manageFinanceCatalogs(){');
const catalogForm=between('function manageFinanceCatalogs(){','function advanceDate(');
const catalogSubmit=between(' if(action==="save-finance-catalog"){',' if(action==="save-service"){');
const imputationForm=between('function newImputation(operation,editId,serviceId){','function supplierDetail(id){');
const imputationSubmit=between(' if(action==="save-imputation"||action==="update-imputation"){','\n}\nfunction closeModal(){');
const costs=between('function renderCosts(){','function renderReports(){');
const reports=between('function renderReports(){','function modal(');

test('servicios admiten proveedor, categoría, sector, comprobante, operación e impuestos',()=>{
 for(const field of ['provider','category','docId','operationId','net','vat105','vat21','vat27','perceptions','retentions'])assert.ok(serviceForm.includes('"'+field+'"'));
 assert.match(serviceForm,/Detalle impositivo/);
});
test('un gasto sin comprobante se conserva provisional y exige justificación o respaldo para aprobar',()=>{
 assert.match(serviceSubmit,/Provisional · falta respaldo/);
 assert.match(serviceSubmit,/if\(!doc&&!String\(v\.justification/);
 assert.match(serviceDetail,/approve-service/);
 assert.match(html,/No se puede aprobar: falta comprobante o justificación/);
});
test('un comprobante asociado debe pertenecer al mismo proveedor',()=>{
 assert.match(serviceSubmit,/normalizeDocKey\(doc\.supplier\)!==normalizeDocKey\(provider\)/);
});
test('edición conserva historial, vínculo documental y desglose impositivo',()=>{
 assert.match(serviceSubmit,/editingServiceId/);
 assert.match(serviceSubmit,/taxes:\{net:Number\(v\.net/);
 assert.match(serviceDetail,/Historial/);
});
test('recurrencias guardan frecuencia y próximo vencimiento sin generar cargos automáticos',()=>{
 assert.match(recurrenceForm,/frequency/);
 assert.match(recurrenceForm,/nextDate/);
 assert.match(html,/No se generarán cargos automáticamente/);
 assert.match(html,/generate-service/);
});
test('el catálogo provisional permite editar categorías y agregar cuentas y centros',()=>{
 assert.match(catalogForm,/name="categories"/);
 assert.match(catalogSubmit,/data\.expenseCategories=categories/);
 assert.match(catalogSubmit,/data\.accounts\.push/);
 assert.match(catalogSubmit,/data\.costCenters\.push/);
 assert.match(catalogSubmit,/No podés quitar categorías que ya están utilizadas/);
});
test('imputaciones admiten varias líneas con sector, cuenta y centro y tres modalidades',()=>{
 assert.match(imputationForm,/name="allocations"/);
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(imputationForm.includes(mode));
 assert.match(imputationSubmit,/data\.accounts\.some/);
 assert.match(imputationSubmit,/data\.costCenters\.some/);
 assert.match(imputationSubmit,/mode==="Por porcentajes"\?100:mode==="Por importes"\?total:qty/);
});
test('imputaciones pueden asociarse a operación o servicio y quedan pendientes de revisión',()=>{
 assert.match(imputationForm,/serviceId/);
 assert.match(imputationSubmit,/if\(!operationId&&!serviceId\)/);
 assert.match(imputationSubmit,/status:"Pendiente de revisión"/);
 assert.match(html,/approve-imputation/);
});
test('costos se calculan desde datos existentes y no contienen cifras ilustrativas fijas',()=>{
 assert.match(costs,/data\.imputations\.filter/);
 assert.match(costs,/data\.services\.reduce/);
 assert.doesNotMatch(costs,/4200000|2760000|\+8,4%/);
 assert.match(costs,/No se presenta costo de consumo/);
});
test('informes contienen filtros de período, estado y sector y tablas dinámicas',()=>{
 for(const x of ['report-from','report-to','report-status','report-sector'])assert.ok(reports.includes(x));
 assert.match(reports,/data\.services\.filter/);
 assert.match(reports,/data\.docs\.filter/);
 assert.match(reports,/data\.imputations\.filter/);
});
test('exportación incluye servicios y detalle impositivo',()=>{
 assert.match(html,/export-services/);
 assert.match(html,/vat105/);
 assert.match(html,/servicios-gastos-demo\.csv/);
});
test('JavaScript completo de la demo conserva sintaxis válida',()=>{
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
 assert.ok(scripts.length>0);for(const source of scripts)new vm.Script(source);
});

test('un gasto provisional incompleto se puede editar sin forzar una aprobacion',()=>{
 assert.match(serviceSubmit,/existingForEdit\.status!=="Provisional · falta respaldo"/);
 assert.match(serviceSubmit,/status:noSupport\?"Provisional · falta respaldo":"Pendiente de imputación"/);
});
test('los importes impositivos rechazan valores negativos o no numericos',()=>{
 assert.match(serviceSubmit,/taxValues\.some\(x=>!Number\.isFinite\(x\)\|\|x<0\)/);
});
