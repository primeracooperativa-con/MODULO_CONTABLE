(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.ContableDemoCore=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const DEFAULT_CATEGORIES=["Fletes y transporte","Servicios públicos","Mantenimiento y reparaciones","Servicios profesionales","Alquileres","Seguros","Impuestos y tasas","Otros gastos"];
 const COLLECTIONS=[
  ["suppliers","Proveedor"],["articles","Artículo"],["services","Servicio/gasto"],["docs","Comprobante"],
  ["purchases","Operación de compra"],["imputations","Imputación"],["serviceTemplates","Recurrencia"],
  ["accounts","Cuenta provisional"],["costCenters","Centro de costo"]
 ];
 function clone(value){return JSON.parse(JSON.stringify(value));}
 function normalizeDemoData(source,defaults){
  const data=clone(source&&typeof source==="object"?source:(defaults||{}));
  ["suppliers","articles","services","docs","purchases","imputations","serviceTemplates","accounts","costCenters","audit","receptionRules"].forEach(key=>{if(!Array.isArray(data[key]))data[key]=[]});
  if(!Array.isArray(data.expenseCategories))data.expenseCategories=DEFAULT_CATEGORIES.slice();
  data.services.forEach(x=>{if(!Array.isArray(x.history))x.history=[];if(!x.taxes||typeof x.taxes!=="object")x.taxes={};});
  data.docs.forEach(x=>{if(!Array.isArray(x.adjustments))x.adjustments=[];});
  data.purchases.forEach(x=>{if(!Array.isArray(x.docs))x.docs=[];if(!Array.isArray(x.items))x.items=[];if(!Array.isArray(x.receipts))x.receipts=[];if(!Array.isArray(x.history))x.history=[];});
  data.imputations.forEach(x=>{if(!Array.isArray(x.rows))x.rows=[];if(!Array.isArray(x.history))x.history=[];});
  data.serviceTemplates.forEach(x=>{if(!x.status)x.status="Activa";});
  return data;
 }
 function digits(value){return String(value==null?"":value).replace(/\D/g,"");}
 function normalizeText(value){return String(value==null?"":value).trim().toLocaleLowerCase("es");}
 function itemKey(item){return String(item&&typeof item==="object"?(item.id||item.code||item.name||"sin-id"):item);}
 function auditDetail(item){
  if(!item||typeof item!=="object")return String(item||"");
  const h=Array.isArray(item.history)&&item.history.length?item.history[0]:null;
  if(h&&typeof h==="object")return [h.action,h.detail].filter(Boolean).join(" · ");
  return item.name||item.concept||item.description||item.supplier||item.number||item.code||"Registro actualizado";
 }
 function buildAuditEvents(before,after,when){
  const previous=before||{},next=after||{},events=[],timestamp=when||new Date().toISOString();
  COLLECTIONS.forEach(([key,label])=>{
   const oldItems=Array.isArray(previous[key])?previous[key]:[],newItems=Array.isArray(next[key])?next[key]:[];
   const oldMap=new Map(oldItems.map(x=>[itemKey(x),x])),newMap=new Map(newItems.map(x=>[itemKey(x),x]));
   newItems.forEach(item=>{
    const id=itemKey(item),old=oldMap.get(id);
    if(!old||JSON.stringify(old)!==JSON.stringify(item)){
     events.push({action:old?"Modificación":"Alta",entity:label,entityId:id,detail:auditDetail(item)});
    }
   });
   oldItems.forEach(item=>{
    const id=itemKey(item);
    if(!newMap.has(id))events.push({action:"Eliminación",entity:label,entityId:id,detail:auditDetail(item)});
   });
  });
  if(JSON.stringify(previous.expenseCategories||[])!==JSON.stringify(next.expenseCategories||[]))events.push({action:"Modificación",entity:"Categorías de gasto",entityId:"CAT-DEMO",detail:"Se modificó la lista de categorías provisionales."});
  return events.map((event,index)=>({
   id:"AUD-"+String((Array.isArray(next.audit)?next.audit.length:0)+index+1).padStart(5,"0"),
   date:timestamp,actor:"Usuario de demostración",origin:"DEMO",...event
  }));
 }
 function recordAudit(data,action,entity,entityId,detail,when){
  if(!Array.isArray(data.audit))data.audit=[];
  const event={id:"AUD-"+String(data.audit.length+1).padStart(5,"0"),date:when||new Date().toISOString(),actor:"Usuario de demostración",origin:"DEMO",action,entity,entityId:String(entityId||""),detail:String(detail||"")};
  data.audit.unshift(event);
  data.audit=data.audit.slice(0,1000);
  return event;
 }
 function deriveDashboard(data,today){
  const d=data||{},dateToday=today||new Date().toISOString().slice(0,10);
  const docs=d.docs||[],purchases=d.purchases||[],imputations=d.imputations||[],services=d.services||[],suppliers=d.suppliers||[],articles=d.articles||[],templates=d.serviceTemplates||[];
  const alerts=[];
  const add=(severity,entityType,entityId,page,title,detail,date)=>alerts.push({severity,entityType,entityId,page,title,detail,date:date||""});
  docs.filter(x=>x.status==="Por revisar").forEach(x=>add("alta","document",x.id,"comprobantes","Comprobante por revisar",x.type+" "+x.number+" · "+x.supplier,x.date));
  purchases.forEach(x=>{
   const pendingReceipts=(x.receipts||[]).some(r=>r.status==="Informada")||["Pendiente","Parcial","Recepción informada","Con diferencias"].includes(x.receipt);
   if(pendingReceipts)add("alta","purchase",x.id,"compras","Recepción pendiente o con diferencias",x.id+" · "+x.supplier,x.date);
   const hasInvoice=(x.docs||[]).some(id=>docs.some(doc=>doc.id===id&&String(doc.type||"").startsWith("Factura")));
   if(!hasInvoice&&x.status!=="Conciliada documentalmente")add("media","purchase",x.id,"compras","Operación sin factura vinculada",x.id+" · "+x.supplier,x.date);
   if(x.imputation==="Pendiente")add("media","purchase",x.id,"imputaciones","Operación pendiente de imputación",x.id+" · "+x.description,x.date);
  });
  imputations.filter(x=>["Pendiente de revisión","Devuelta para corrección"].includes(x.status)).forEach(x=>add("media","imputation",x.id,"imputaciones",x.status==="Devuelta para corrección"?"Imputación devuelta":"Imputación pendiente de revisión",x.id+" · "+(x.concept||x.operation||x.serviceId||""),x.date||""));
  services.forEach(x=>{
   if(x.status==="Provisional · falta respaldo")add("alta","service",x.id,"servicios","Servicio/gasto provisional sin respaldo",x.name+" · "+x.provider,x.date);
   else if(["Pendiente de imputación","Pendiente de revisión","Devuelto para corrección"].includes(x.status))add("media","service",x.id,"servicios","Servicio/gasto pendiente",x.name+" · "+x.status,x.date);
  });
  suppliers.filter(x=>["Provisional","Pendiente de homologación","Modificación pendiente de revisión","Rechazado"].includes(x.status)).forEach(x=>add("media","supplier",x.id,"proveedores","Proveedor requiere seguimiento",x.name+" · "+x.status,""));
  articles.filter(x=>["Provisional","Genérico provisional","Pendiente de homologación","Modificación pendiente de revisión","Rechazado"].includes(x.status)).forEach(x=>add("media","article",x.id,"articulos","Artículo requiere seguimiento",x.name+" · "+x.status,""));
  templates.filter(x=>x.status==="Activa"&&x.nextDate&&x.nextDate<=dateToday).forEach(x=>add("alta","recurrence",x.id,"servicios","Vencimiento periódico alcanzado",x.name+" · "+x.provider,x.nextDate));
  const rank={alta:0,media:1,baja:2};
  alerts.sort((a,b)=>(rank[a.severity]-rank[b.severity])||String(a.date).localeCompare(String(b.date)));
  return {
   metrics:{
    pendingDocs:docs.filter(x=>x.status==="Por revisar").length,
    pendingReceipts:purchases.filter(x=>(x.receipts||[]).some(r=>r.status==="Informada")||["Pendiente","Parcial","Recepción informada","Con diferencias"].includes(x.receipt)).length,
    purchasesWithoutInvoice:purchases.filter(x=>!(x.docs||[]).some(id=>docs.some(doc=>doc.id===id&&String(doc.type||"").startsWith("Factura")))&&x.status!=="Conciliada documentalmente").length,
    pendingImputations:imputations.filter(x=>["Pendiente de revisión","Devuelta para corrección"].includes(x.status)).length,
    provisionalServices:services.filter(x=>x.status==="Provisional · falta respaldo").length,
    pendingSuppliers:suppliers.filter(x=>["Provisional","Pendiente de homologación","Modificación pendiente de revisión","Rechazado"].includes(x.status)).length,
    pendingArticles:articles.filter(x=>["Provisional","Genérico provisional","Pendiente de homologación","Modificación pendiente de revisión","Rechazado"].includes(x.status)).length,
    dueRecurrences:templates.filter(x=>x.status==="Activa"&&x.nextDate&&x.nextDate<=dateToday).length
   },
   alerts
  };
 }
 function inspectIntegrity(data){
  const d=data||{},findings=[];let seq=0;
  const add=(severity,entity,entityId,message,suggestion)=>findings.push({id:"INT-"+String(++seq).padStart(4,"0"),severity,entity,entityId:String(entityId||""),message,suggestion:suggestion||""});
  const collections=["suppliers","articles","services","docs","purchases","imputations","accounts","costCenters"];
  collections.forEach(key=>{
   const seen=new Set();
   (d[key]||[]).forEach(x=>{const id=itemKey(x);if(seen.has(id))add("error",key,id,"Identificador duplicado.","Revisar el registro duplicado sin eliminar información automáticamente.");seen.add(id)});
  });
  const supplierNames=new Map((d.suppliers||[]).map(x=>[normalizeText(x.name),x]));
  const cuitMap=new Map();
  (d.suppliers||[]).forEach(x=>{const tax=digits(x.tax);if(tax){if(cuitMap.has(tax))add("error","Proveedor",x.id,"CUIT duplicado con "+cuitMap.get(tax)+".","Revisar ambas fichas de proveedor.");else cuitMap.set(tax,x.id)}});
  const articleCodes=new Map();
  (d.articles||[]).forEach(x=>{const code=normalizeText(x.code);if(code){if(articleCodes.has(code))add("error","Artículo",x.id,"Código de artículo duplicado con "+articleCodes.get(code)+".","Revisar el maestro de artículos.");else articleCodes.set(code,x.id)}});
  const accountCodes=new Set((d.accounts||[]).map(x=>x.code)),centerCodes=new Set((d.costCenters||[]).map(x=>x.code));
  const purchaseMap=new Map((d.purchases||[]).map(x=>[x.id,x])),docMap=new Map((d.docs||[]).map(x=>[x.id,x])),serviceMap=new Map((d.services||[]).map(x=>[x.id,x]));
  const docKeys=new Map();
  (d.docs||[]).forEach(x=>{
   const key=[normalizeText(x.type),normalizeText(x.number),normalizeText(x.supplier)].join("|");
   if(docKeys.has(key))add("error","Comprobante",x.id,"Comprobante duplicado con "+docKeys.get(key)+".","Verificar tipo, número y proveedor.");
   else docKeys.set(key,x.id);
   if(!supplierNames.has(normalizeText(x.supplier)))add("warning","Comprobante",x.id,"El proveedor no figura en el maestro provisional.","Vincular o crear el proveedor correspondiente.");
   if(x.operation){
    const p=purchaseMap.get(x.operation);
    if(!p)add("error","Comprobante",x.id,"La operación vinculada "+x.operation+" no existe.","Corregir el vínculo documental.");
    else if(!(p.docs||[]).includes(x.id))add("warning","Comprobante",x.id,"El vínculo no está reflejado en la lista de documentos de la operación.","Sincronizar la relación desde la ficha de compra.");
   }
   if(x.adjustsDocument){
    const original=docMap.get(x.adjustsDocument);
    if(!original)add("error","Comprobante",x.id,"La factura original de la nota no existe.","Revisar el documento relacionado.");
    else if(normalizeText(original.supplier)!==normalizeText(x.supplier))add("error","Comprobante",x.id,"La nota y la factura original tienen proveedores distintos.","Corregir la relación antes de validar.");
    else if(!(original.adjustments||[]).includes(x.id))add("warning","Comprobante",x.id,"La factura original no conserva el vínculo inverso con esta nota.","Verificar la trazabilidad de la nota de ajuste.");
   }
  });
  (d.purchases||[]).forEach(p=>{
   if(!supplierNames.has(normalizeText(p.supplier)))add("warning","Compra",p.id,"El proveedor no figura en el maestro provisional.","Completar o vincular la ficha del proveedor.");
   (p.docs||[]).forEach(id=>{
    const doc=docMap.get(id);
    if(!doc)add("error","Compra",p.id,"Referencia a comprobante inexistente: "+id+".","Revisar los vínculos documentales.");
    else if(doc.operation&&doc.operation!==p.id)add("error","Compra",p.id,"El comprobante "+id+" está vinculado a otra operación.","Resolver el vínculo documental conflictivo.");
    else if(normalizeText(doc.supplier)!==normalizeText(p.supplier))add("error","Compra",p.id,"El proveedor del comprobante "+id+" no coincide con el proveedor de la operación.","Revisar proveedor y relación documental.");
   });
   (p.receipts||[]).forEach(r=>{
    if(!p.items||!p.items[r.itemIndex])add("error","Recepción",r.id,"La recepción apunta a un artículo inexistente.","Revisar el renglón asociado.");
   });
   (p.items||[]).forEach((item,index)=>{
    const confirmed=(p.receipts||[]).filter(r=>r.itemIndex===index&&r.status==="Confirmada").reduce((n,r)=>n+Number(r.quantity||0),0);
    if((p.receipts||[]).some(r=>r.itemIndex===index&&r.status==="Confirmada")&&Math.abs(confirmed-Number(item.received||0))>0.0001)add("error","Compra",p.id,"La cantidad recibida del artículo "+item.name+" no coincide con las recepciones confirmadas.","Conciliar cantidades sin modificar registros automáticamente.");
   });
  });
  (d.services||[]).forEach(x=>{
   if(x.docId){
    const doc=docMap.get(x.docId);
    if(!doc)add("error","Servicio/gasto",x.id,"El comprobante asociado no existe.","Revisar el vínculo documental.");
    else if(normalizeText(doc.supplier)!==normalizeText(x.provider))add("error","Servicio/gasto",x.id,"El proveedor no coincide con el comprobante asociado.","Corregir proveedor o documento vinculado.");
    else if(x.operationId&&doc.operation&&x.operationId!==doc.operation)add("error","Servicio/gasto",x.id,"El comprobante y el gasto apuntan a operaciones diferentes.","Revisar los vínculos de compra y gasto.");
   }else if(x.status==="Provisional · falta respaldo"&&!String(x.justification||"").trim())add("warning","Servicio/gasto",x.id,"Registro provisional sin comprobante ni justificación.","Completar respaldo o justificar la excepción antes de aprobar.");
   if(x.operationId&&!purchaseMap.has(x.operationId))add("error","Servicio/gasto",x.id,"La operación relacionada "+x.operationId+" no existe.","Revisar la relación con Compras.");
   if(x.category&&!(d.expenseCategories||[]).includes(x.category))add("warning","Servicio/gasto",x.id,"La categoría no existe en el catálogo actual.","Seleccionar o crear una categoría válida.");
  });
  (d.imputations||[]).forEach(x=>{
   if(!x.operation&&!x.serviceId)add("error","Imputación",x.id,"No está vinculada a una operación ni a un servicio/gasto.","Vincular el origen de la imputación.");
   if(x.operation&&!purchaseMap.has(x.operation))add("error","Imputación",x.id,"La operación vinculada no existe.","Revisar el origen.");
   if(x.serviceId&&!serviceMap.has(x.serviceId))add("error","Imputación",x.id,"El servicio/gasto vinculado "+x.serviceId+" no existe.","Revisar el origen.");
   (x.rows||[]).forEach(r=>{
    if(r.accountCode&&!accountCodes.has(r.accountCode))add("error","Imputación",x.id,"Cuenta inexistente en catálogo provisional: "+r.accountCode+".","Seleccionar una cuenta válida.");
    if(r.costCenterCode&&!centerCodes.has(r.costCenterCode))add("error","Imputación",x.id,"Centro de costo inexistente: "+r.costCenterCode+".","Seleccionar un centro válido.");
   });
   const mode=normalizeText(x.mode),sum=(x.rows||[]).reduce((n,r)=>n+(mode.includes("porcentaje")?Number(r.percent||0):mode.includes("cantidad")?Number(r.value??r.quantity??0):Number(r.amount||0)),0);
   const target=mode.includes("porcentaje")?100:mode.includes("cantidad")?Number(x.quantityBase||0):Number(x.total||0);
   if((x.rows||[]).length&&target>0&&Math.abs(sum-target)>0.01)add("error","Imputación",x.id,"La suma distribuida ("+sum+") no coincide con la base ("+target+").","Editar la distribución antes de aprobar.");
  });
  return findings.sort((a,b)=>(a.severity==="error"?0:1)-(b.severity==="error"?0:1));
 }
 function registerReceipt(data,operationId,input,when){
  const p=(data.purchases||[]).find(x=>x.id===operationId);
  if(!p)return {ok:false,error:"No se encontró la operación."};
  const itemIndex=Number(input.itemIndex),item=(p.items||[])[itemIndex],quantity=Number(input.quantity),condition=input.condition||"Conforme";
  if(!item||!Number.isFinite(quantity)||quantity<0||(quantity===0&&condition!=="Faltante")||!input.date||!String(input.reportedBy||"").trim())return {ok:false,error:"Completá artículo, cantidad recibida válida, fecha y responsable."};
  const allowed=["Conforme","Faltante","Sobrante","Dañado","Mixto / requiere observación"];
  if(!allowed.includes(condition))return {ok:false,error:"Seleccioná una condición válida."};
  if(Number(item.received||0)+quantity>Number(item.ordered||0)&&!["Sobrante","Mixto / requiere observación"].includes(condition))return {ok:false,error:"La cantidad supera lo documentado. Elegí Sobrante o Mixto y explicá la diferencia."};
  const notes=String(input.notes||"").trim();
  if(["Faltante","Sobrante","Dañado","Mixto / requiere observación"].includes(condition)&&!notes)return {ok:false,error:"Describí la diferencia y la acción inmediata."};
  p.receipts=Array.isArray(p.receipts)?p.receipts:[];
  const next=Math.max(0,...p.receipts.map(x=>Number(digits(x.id))||0))+1;
  const receipt={id:"RC-"+String(next).padStart(4,"0"),itemIndex,quantity,condition,date:input.date,reportedBy:String(input.reportedBy).trim(),notes,status:"Informada",reviewedBy:"",reviewDate:""};
  p.receipts.push(receipt);p.receipt="Recepción informada";
  p.history=Array.isArray(p.history)?p.history:[];
  p.history.unshift({date:when||new Date().toISOString(),action:"Recepción informada",detail:receipt.id+" · "+item.name+" · "+quantity+" "+item.unit});
  return {ok:true,receipt};
 }
 function applyReceiptDecision(data,operationId,receiptId,decision,reviewer,when){
  const p=(data.purchases||[]).find(x=>x.id===operationId);
  if(!p)return {ok:false,error:"No se encontró la operación."};
  const receipt=(p.receipts||[]).find(x=>x.id===receiptId);
  if(!receipt||receipt.status!=="Informada")return {ok:false,error:"La recepción ya fue revisada o no existe."};
  const item=(p.items||[])[receipt.itemIndex];
  if(!item)return {ok:false,error:"No se encontró el renglón."};
  p.history=Array.isArray(p.history)?p.history:[];
  if(decision==="approve"){
   item.received=Number(item.received||0)+Number(receipt.quantity||0);
   receipt.status="Confirmada";receipt.reviewedBy=reviewer||"Contabilidad Demo";receipt.reviewDate=when||new Date().toISOString();
   const outstanding=p.items.some(x=>Number(x.received||0)<Number(x.ordered||0));
   const differences=p.receipts.some(x=>["Faltante","Sobrante","Dañado","Mixto / requiere observación"].includes(x.condition));
   p.receipt=outstanding?"Parcial":differences?"Con diferencias":"Completa";
   p.status=differences?"Con diferencias":outstanding?"Parcialmente recibida":"Recepción completa";
   p.history.unshift({date:when||new Date().toISOString(),action:"Recepción confirmada por Contabilidad",detail:receipt.id});
  }else if(decision==="return"){
   receipt.status="Devuelta al sector";receipt.reviewedBy=reviewer||"Contabilidad Demo";receipt.reviewDate=when||new Date().toISOString();
   p.history.unshift({date:when||new Date().toISOString(),action:"Recepción devuelta al sector",detail:receipt.id+" · "+(receipt.notes||"Requiere corrección")});
  }else return {ok:false,error:"Decisión de revisión no válida."};
  return {ok:true,receipt,purchase:p};
 }
 function createImputation(data,input,when){
  const mode=input.mode,total=Number(input.total),quantityBase=Number(input.quantity);
  if(!["Por porcentajes","Por importes","Por cantidades"].includes(mode))return {ok:false,error:"Seleccioná una modalidad válida."};
  if(!Number.isFinite(total)||total<0||!Number.isFinite(quantityBase)||quantityBase<0)return {ok:false,error:"La base debe ser numérica y no negativa."};
  const operation=input.operationId||"",serviceId=input.serviceId||"";
  if(!operation&&!serviceId)return {ok:false,error:"Vinculá la imputación a una operación o a un servicio/gasto."};
  if(operation&&!(data.purchases||[]).some(x=>x.id===operation))return {ok:false,error:"La operación seleccionada no existe."};
  if(serviceId&&!(data.services||[]).some(x=>x.id===serviceId))return {ok:false,error:"El servicio/gasto seleccionado no existe."};
  let rows=[];
  try{
   rows=(input.allocations||[]).map((r,index)=>{
    const value=Number(r.value),quantity=Number(r.quantity||0);
    if(!r.sector||!Number.isFinite(value)||value<0||!Number.isFinite(quantity)||quantity<0)throw new Error("Valores inválidos en la distribución "+(index+1)+".");
    if(r.accountCode&&!(data.accounts||[]).some(x=>x.code===r.accountCode))throw new Error("La cuenta "+r.accountCode+" no existe en el catálogo provisional.");
    if(r.costCenterCode&&!(data.costCenters||[]).some(x=>x.code===r.costCenterCode))throw new Error("El centro "+r.costCenterCode+" no existe en el catálogo provisional.");
    return {sector:r.sector,accountCode:r.accountCode||"",costCenterCode:r.costCenterCode||"",value,quantity};
   });
  }catch(error){return {ok:false,error:error.message}}
  if(!rows.length)return {ok:false,error:"Ingresá al menos una distribución."};
  const sum=rows.reduce((n,x)=>n+x.value,0),target=mode==="Por porcentajes"?100:mode==="Por importes"?total:quantityBase;
  if(target<=0||Math.abs(sum-target)>0.01)return {ok:false,error:"La suma distribuida ("+sum+") no coincide con la base ("+target+")."};
  const calculated=rows.map(x=>({...x,percent:mode==="Por porcentajes"?x.value:mode==="Por importes"?(total?x.value/total*100:0):(quantityBase?x.value/quantityBase*100:0),amount:mode==="Por importes"?x.value:total*(mode==="Por porcentajes"?x.value/100:(quantityBase?x.value/quantityBase:0))}));
  if(input.existingId){
   const existing=(data.imputations||[]).find(x=>x.id===input.existingId);
   if(!existing)return {ok:false,error:"No se encontró la imputación."};
   existing.history=Array.isArray(existing.history)?existing.history:[];
   existing.history.push({date:when||new Date().toISOString(),action:"Distribución modificada",previousMode:existing.mode,previousTotal:existing.total});
   Object.assign(existing,{mode,total,quantityBase,rows:calculated,serviceId:serviceId||existing.serviceId||"",operation:operation||existing.operation||"",status:"Pendiente de revisión"});
   return {ok:true,imputation:existing,updated:true};
  }
  const nextId="IM-"+String(Math.max(0,...(data.imputations||[]).map(x=>Number(digits(x.id))||0))+1).padStart(3,"0");
  const imputation={id:nextId,operation,serviceId,concept:serviceId?"Imputación de servicio/gasto":"Distribución de operación",mode,total,quantityBase,rows:calculated,status:"Pendiente de revisión",history:[{date:when||new Date().toISOString(),action:"Imputación creada"}]};
  data.imputations=data.imputations||[];data.imputations.push(imputation);
  return {ok:true,imputation,updated:false};
 }
 function applyImputationDecision(data,id,decision,when){
  const m=(data.imputations||[]).find(x=>x.id===id);
  if(!m||m.status!=="Pendiente de revisión")return {ok:false,error:"La imputación no está pendiente de revisión."};
  m.history=Array.isArray(m.history)?m.history:[];
  if(decision==="approve"){
   m.status="Aprobada en demo";m.history.unshift({date:when||new Date().toISOString(),action:"Aprobada por Contabilidad en demo"});
   if(m.serviceId){const service=(data.services||[]).find(x=>x.id===m.serviceId);if(service){service.status="Aprobado en demo";service.history=Array.isArray(service.history)?service.history:[];service.history.unshift({date:when||new Date().toISOString(),action:"Imputación aprobada",detail:m.id+" aprobada en la demo."});}}
  }else if(decision==="return"){
   m.status="Devuelta para corrección";m.history.unshift({date:when||new Date().toISOString(),action:"Devuelta por Contabilidad para corrección"});
   if(m.serviceId){const service=(data.services||[]).find(x=>x.id===m.serviceId);if(service){service.status="Devuelto para corrección";service.history=Array.isArray(service.history)?service.history:[];service.history.unshift({date:when||new Date().toISOString(),action:"Imputación devuelta",detail:m.id+" requiere corrección."});}}
  }else return {ok:false,error:"Decisión de revisión no válida."};
  return {ok:true,imputation:m};
 }
 function getReportData(data,filters){
  const f=filters||{},from=f.from||"",to=f.to||"",status=f.status||"",sector=f.sector||"",provider=normalizeText(f.provider||""),category=f.category||"";
  const inRange=x=>(!from||String(x.date||"")>=from)&&(!to||String(x.date||"")<=to);
  const isApproved=x=>["Aprobada en demo","Aprobado en demo","Confirmada","Validado","Vinculado","Conciliada documentalmente"].includes(x.status);
  const stateMatch=x=>!status||(status==="approved"?isApproved(x):!isApproved(x));
  const sectorMatch=x=>!sector||String(x.sector||"").split(/\s*\/\s*/).includes(sector)||(x.sectors||[]).includes(sector);
  const serviceRows=(data.services||[]).filter(x=>inRange(x)&&stateMatch(x)&&sectorMatch(x)&&(!provider||normalizeText(x.provider).includes(provider))&&(!category||x.category===category));
  const docRows=(data.docs||[]).filter(x=>inRange(x)&&stateMatch(x)&&sectorMatch(x)&&(!provider||normalizeText(x.supplier).includes(provider)));
  const imputationRows=(data.imputations||[]).filter(x=>{
   const linkedService=(data.services||[]).find(z=>z.id===x.serviceId),linkedPurchase=(data.purchases||[]).find(z=>z.id===x.operation);
   const relatedDate=linkedService?.date||linkedPurchase?.date||x.date||"";
   const relatedProvider=linkedService?.provider||linkedPurchase?.supplier||"";
   const inLinkedRange=(!from&&!to)||(!!relatedDate&&(!from||relatedDate>=from)&&(!to||relatedDate<=to));
   return stateMatch(x)&&inLinkedRange&&(!provider||normalizeText(relatedProvider).includes(provider))&&(!category||(!!linkedService&&linkedService.category===category))&&(!sector||x.rows.some(r=>r.sector===sector));
  });
  return {services:serviceRows,docs:docRows,imputations:imputationRows};
 }
 return {DEFAULT_CATEGORIES,normalizeDemoData,buildAuditEvents,recordAudit,deriveDashboard,inspectIntegrity,registerReceipt,applyReceiptDecision,createImputation,applyImputationDecision,getReportData};
});
