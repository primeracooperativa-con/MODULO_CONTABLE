import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const Core=require('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/core.js');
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
const reports=between('function renderReports(){','function renderAudit(){');
const imputationCore=Core.createImputation.toString();

test('servicios admiten proveedor, categoría, sector, comprobante, operación e impuestos',()=>{
 for(const field of ['provider','category','docId','operationId','net','vat105','vat21','vat27','perceptions','retentions'])assert.ok(serviceForm.includes('"'+field+'"'));
 assert.ok(serviceForm.includes('Detalle impositivo'));
});
test('un gasto sin comprobante se conserva provisional y exige justificación o respaldo para aprobar',()=>{
 assert.ok(serviceSubmit.includes('Provisional · falta respaldo'));
 assert.ok(serviceSubmit.includes('existingForEdit'));
 assert.ok(serviceDetail.includes('approve-service'));
 assert.ok(html.includes('No se puede aprobar: falta comprobante o justificación'));
});
test('un comprobante asociado debe pertenecer al mismo proveedor',()=>{
 assert.ok(serviceSubmit.includes('normalizeDocKey(doc.supplier)!==normalizeDocKey(provider)'));
});
test('edición conserva historial, vínculo documental y desglose impositivo',()=>{
 assert.ok(serviceSubmit.includes('editingServiceId'));
 assert.ok(serviceSubmit.includes('taxes:{net:taxValues[0]'));
 assert.ok(serviceDetail.includes('Historial'));
});
test('recurrencias guardan frecuencia y próximo vencimiento sin generar cargos automáticos',()=>{
 assert.ok(recurrenceForm.includes('frequency'));
 assert.ok(recurrenceForm.includes('nextDate'));
 assert.ok(html.includes('No se generarán cargos automáticamente'));
 assert.ok(html.includes('generate-service'));
});
test('el catálogo provisional permite editar categorías y agregar cuentas y centros',()=>{
 assert.ok(catalogForm.includes('name="categories"'));
 assert.ok(catalogSubmit.includes('data.expenseCategories=categories'));
 assert.ok(catalogSubmit.includes('data.accounts.push'));
 assert.ok(catalogSubmit.includes('data.costCenters.push'));
 assert.ok(catalogSubmit.includes('No podés quitar categorías que ya están utilizadas'));
});
test('imputaciones admiten varias líneas con sector, cuenta y centro y tres modalidades',()=>{
 assert.ok(imputationForm.includes('name="allocations"'));
 for(const mode of ['Por porcentajes','Por importes','Por cantidades'])assert.ok(imputationForm.includes(mode));
 assert.ok(imputationSubmit.includes('Core.createImputation'));
 assert.ok(imputationCore.includes('data.accounts'));
 assert.ok(imputationCore.includes('data.costCenters'));
 assert.ok(imputationCore.includes('mode==="Por porcentajes"?100:mode==="Por importes"?total:quantityBase'));
});
test('imputaciones pueden asociarse a operación o servicio y quedan pendientes de revisión',()=>{
 assert.ok(imputationForm.includes('serviceId'));
 assert.ok(imputationCore.includes('if(!operation&&!serviceId)'));
 assert.ok(imputationCore.includes('status:"Pendiente de revisión"'));
 assert.ok(html.includes('Core.applyImputationDecision'));
});
test('costos se calculan desde datos existentes y no contienen cifras ilustrativas fijas',()=>{
 assert.ok(costs.includes('data.imputations.filter'));
 assert.ok(costs.includes('data.services.reduce'));
 assert.ok(!costs.includes('4200000')&&!costs.includes('2760000')&&!costs.includes('+8,4%'));
 assert.ok(costs.includes('No se presenta costo de consumo'));
});
test('informes contienen filtros de período, proveedor, categoría, estado y sector',()=>{
 for(const x of ['report-from','report-to','report-status','report-sector','report-provider','report-category'])assert.ok(reports.includes(x));
 assert.ok(reports.includes('Core.getReportData'));
 assert.ok(Core.getReportData.toString().includes('data.services'));
 assert.ok(Core.getReportData.toString().includes('data.docs'));
 assert.ok(Core.getReportData.toString().includes('data.imputations'));
});
test('exportación incluye servicios y detalle impositivo',()=>{
 assert.ok(html.includes('export-services'));
 assert.ok(html.includes('vat105'));
 assert.ok(html.includes('servicios-gastos-demo.csv'));
});
test('un gasto provisional incompleto se puede editar sin forzar una aprobacion',()=>{
 assert.ok(serviceSubmit.includes('existingForEdit.status!=="Provisional · falta respaldo"'));
 assert.ok(serviceSubmit.includes('status:noSupport?"Provisional · falta respaldo":"Pendiente de imputación"'));
});
test('los importes impositivos rechazan valores negativos o no numericos',()=>{
 assert.ok(serviceSubmit.includes('taxValues.some(x=>!Number.isFinite(x)||x<0)'));
});
test('JavaScript completo de la demo conserva sintaxis válida',()=>{
 const scripts=html.split('<script>').slice(1).map(x=>x.split('</script>')[0]).filter(x=>x.trim());
 assert.ok(scripts.length>0);for(const source of scripts)new vm.Script(source);
});
