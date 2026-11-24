// Lector experimental para comprobantes argentinos - sin conexiones a sistemas contables.
const simplify = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const moneyRe = '[+-]?(?:\\d{1,3}(?:[.,]\\d{3})+|\\d+)(?:[.,]\\d{2})?';
export function numberValue(value) {
  const raw = String(value ?? '').replace(/[^0-9,.-]/g,'').trim();
  if (!raw || raw === '-') return null;
  let v=raw;
  const c=v.lastIndexOf(','), d=v.lastIndexOf('.');
  if(c>=0 && d>=0) v = c>d ? v.replace(/\./g,'').replace(',','.') : v.replace(/,/g,'');
  else if(c>=0) {
    const n=v.length-c-1;
    v = n===3 && c>0 ? v.replace(/,/g,'') : v.replace(',','.');
  } else if(d>=0){
    const n=v.length-d-1;
    if(n===3 && d>0 && v.indexOf('.')===d) v=v.replace('.','');
  }
  const x=Number(v);return Number.isFinite(x)?x:null;
}
function lineMatch(lines, rx, {last=false}={}) {
  const a=last?[...lines].reverse():lines;
  for(const l of a){const m=l.match(rx);if(m)return m;}
  return null;
}
function readNumber(lines, key) {
  const rx = new RegExp('\\b'+key+'\\s*[:$]?\\s*('+moneyRe+')\\s*$','i');
  const m=lineMatch(lines,rx,{last:true});
  return m?numberValue(m[1]):null;
}
function findArticles(lines, docType){
  let inside=false, rows=[];
  const units='UNI|UNID(?:AD(?:ES)?)?|U|PZAS?|PCS|KG|KGS|GR|G|L|LT|LTS|LITROS?|MTS?|M|ROLLOS?|CAJAS?|BOLSAS?|PACKS?';
  const fullRx=new RegExp('^\\s*(?:([A-Z0-9./-]{1,12})\\s+)?(\\d+(?:[.,]\\d{1,3})?)\\s+('+units+')\\s+(.+?)\\s+('+moneyRe+')\\s+('+moneyRe+')\\s*$','i');
  const partialRx=new RegExp('^\\s*(?:([A-Z0-9./-]{1,12})\\s+)?(\\d+(?:[.,]\\d{1,3})?)\\s+('+units+')\\s+(.+?)\\s*$','i');
  for(const raw of lines){
    const line=raw.replace(/\s+/g,' ').trim();
    if(/\b(?:CODIGO|CÓDIGO|CANTIDAD|DETALLE|DESCRIPCION|DESCRIPCIÓN)\b/i.test(line)&&/\b(?:PRECIO|MED|IMPORTE|DETALLE)\b/i.test(line)){inside=true;continue;}
    if(/\b(?:DISCRIMINACI[OÓ]N|SUBTOTAL|IVA\s*21|IMPORTE\s+IVA|CA[EÉ]|COMPROBANTE\s+AUTORIZADO|SON\s+PESOS|NETO|TOTAL\s+A\s+PAGAR)\b/i.test(line)) {if(inside)inside=false;continue;}
    let m=line.match(fullRx);
    if(m && m[4].length>=3 && !/^(FACTURA|TOTAL|REMITO|IVA)\b/i.test(m[4])){
      const q=numberValue(m[2]), unit=numberValue(m[5]), sum=numberValue(m[6]);
      if(q!==null && unit!==null && sum!==null){rows.push({codigo_proveedor:m[1]||'',cantidad:q,unidad:m[3],descripcion:m[4].trim(),precio_unitario:unit,importe:sum,sector:'',identificacion:'Pendiente',codigo_generico:''});continue;}
    }
    if(inside||docType==='Remito'){
      m=line.match(partialRx);
      if(m && m[4].length>2 && !/^\b(FACTURA|REMITO|TOTAL|CUIT|NETO)\b/i.test(m[4])) {
        const q=numberValue(m[2]);if(q!==null)rows.push({codigo_proveedor:m[1]||'',cantidad:q,unidad:m[3],descripcion:m[4].trim(),precio_unitario:null,importe:null,sector:'',identificacion:'Pendiente',codigo_generico:''});
      }
    }
  }
  return rows.slice(0,100);
}
export function interpretarComprobante(text, name='') {
  const original=String(text||'').replace(/\r/g,'');
  const lines=original.split(/\n/).map(s=>s.trim()).filter(Boolean);
  const nlines=lines.map(s=>s.replace(/\s{2,}/g,' '));
  const normalized=simplify(original);
  let tipo=/NOTA\s+DE\s+CREDITO/.test(normalized)?'Nota de crédito':/NOTA\s+DE\s+DEBITO/.test(normalized)?'Nota de débito':/FACTURA/.test(normalized)?'Factura':/REMITO/.test(normalized)?'Remito':/TICKET|TIKET|TICKET FISCAL/.test(normalized)?'Ticket':'No determinado';
  // La palabra 'Remito' dentro de una factura no anula su tipo principal.
  let letter='';
  const lh=original.match(/\b([ABCM E])\s+FACTURA\b|\bFACTURA\s+([ABCM E])\b|\bFAC\s+\d{4}\s+([ABCM E])\s+\d+/i);
  if(lh) letter=(lh[1]||lh[2]||lh[3]||'').trim().toUpperCase();
  let fecha=(original.match(/\b(?:FECHA(?:\s+DE\s+EMISION)?|EMISION)\s*[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{4})/i)||[])[1]||'';
  if(!fecha)fecha=(original.match(/\b(\d{2}[/-]\d{2}[/-]\d{4})\b/)||[])[1]||'';
  let nro='';
  const pv=(original.match(/\bPTO\.?\s*VENTA\s*[:\s]*(\d{1,5})/i)||[])[1];
  const nn=(original.match(/\b(?:CPBTE|COMPROBANTE)\s*(?:NRO|N[°º.]|NUMERO)?\s*[:\s]*(\d{4,12})/i)||[])[1];
  if(pv && nn)nro=pv.padStart(4,'0')+'-'+nn.padStart(8,'0');
  if(!nro){const m=original.match(/\bFAC\s+(\d{1,5})\s+[ABCM E]\s+(\d{4,12})/i);if(m)nro=m[1].padStart(4,'0')+'-'+m[2].padStart(8,'0');}
  if(!nro)nro=(original.match(/\b(?:N[°º.]|NUMERO|NRO|TICKET|REMITO)\s*[:#\s]*(\d{4,5}\s*[-/]\s*\d{4,12}|\d{4,12})/i)||[])[1]||'';
  const cuis=[...original.matchAll(/\b(?:CUIT|C\.?U\.?I\.?T\.?)\s*[:\s]*((?:\d[\s-]?){11})\b/gi)].map(m=>m[1].replace(/\D/g,''));
  // PDF.js puede unir el nombre del proveedor con "A FACTURA" en una misma línea.
  let proveedor='';
  for(const raw of nlines.slice(0,14)) {
    const clean=raw.split(/\b(?:FACTURA|REMITO|TICKET|ORIGINAL|FECHA)\b/i)[0]
      .replace(/\b[ABCME]\s*$/i,'').trim();
    if(/[A-ZÁÉÍÓÚÑ]{4}/.test(clean) && !/^(?:CUIT|RESPONSABLE|CODIGO|PTO\.? VENTA|IVA|GENERAL ROCA|CPBTE|NRO|NUMERO|CLIENTE|FECHA)\b/i.test(clean)) {proveedor=clean.slice(0,100);break;}
  }
  const total=readNumber(nlines,'TOTAL(?:\s*\$)?');
  const iva=readNumber(nlines,'IVA');
  const neto=readNumber(nlines,'NETO');
  const cae=(original.match(/\bCAE\s*[:\s]*(\d{10,18})/i)||[])[1]||'';
  const condition=(original.match(/\b(?:CONTADO|CUENTA CORRIENTE|TARJETA|TRANSFERENCIA)\b/i)||[])[0]||'';
  const articulos=findArticles(nlines,tipo);
  const alertas=[];
  if(tipo==='No determinado')alertas.push('No se identificó con certeza el tipo de comprobante.');
  if(!proveedor)alertas.push('No se identificó el proveedor.');
  if(!fecha)alertas.push('No se identificó la fecha.');
  if(!nro)alertas.push('No se identificó el número del documento.');
  if(articulos.length===0)alertas.push('No se identificaron renglones con suficiente seguridad. Revisá el texto y agregá los artículos manualmente si corresponde.');
  if(total!==null&&neto!==null&&iva!==null&&Math.abs(neto+iva-total)>.06)alertas.push('Neto + IVA no coincide con total: pueden existir descuentos, percepciones u otros conceptos.');
  if(tipo==='Remito'&&total===null)alertas.push('Remito sin total reconocido: no se inventaron precios ni importes.');
  if(tipo==='Ticket'&&articulos.length===0)alertas.push('Algunos tickets usan renglones abreviados; revisá los artículos manualmente.');
  return {tipo,letra:letter,numero:nro,fecha,proveedor,cuit_proveedor:cuis[0]||'',cuit_comprador:cuis[1]||'',condicion_venta:condition,cae,neto,iva,total,articulos,advertencias:alertas,observaciones:'',texto_extraido:original,metodo:'',paginas:1,nombre_archivo:name,revisado_local:false};
}
