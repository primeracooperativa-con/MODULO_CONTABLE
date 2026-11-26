# Informe de cierre de 12 pruebas - Lector V10
Fecha: 26/11/2026

## Alcance
Lote de comprobantes de demostracion aportado por el usuario: 12 documentos, 52 renglones esperados, y archivos _valores_esperados.json / _resumen.csv. Las capturas de Chrome correspondientes a V9 mostraron cero articulos detectados en los 12 documentos, pese a reconocer parcialmente cabeceras.

## Correcciones incorporadas
- Parser independiente para facturas (codigo, descripcion, cantidad, unidad, precio, bonificacion, alicuota y subtotal), tickets de dos lineas (cantidad/precio e item/importe) y remitos (codigo, cantidad, unidad, descripcion sin precios).
- Prioridad de REMITO frente a las frases 'no valido como factura'; tratamiento de TIQUE FACTURA B.
- Letras A/B/C/E, numeros separados de punto de venta, fechas de emision, razon social y CUIT.
- Separacion de IVA discriminado, IVA contenido, percepciones IIBB/IVA, otros tributos; moneda original USD/ARS.
- Referencia entre remito y factura; CAI separado de CAE y campos editables en pantalla.
- OCR de foto por zonas mas amplias; comparacion de texto de pagina completa y zona de tabla sin duplicar renglones.
- Resguardo de la V9 en HISTORIAL DE VERSIONES/V9_Pruebas_12_Comprobantes.

## Ensayo local: texto de documentos, no navegador
Se extrajo texto con pdftotext de los PDF digitales y Tesseract OCR de fotografias, escaneos y tickets. El motor de interpretacion revisado recupero 52/52 renglones y los totales de los nueve documentos valorizados, conforme a los valores esperados del lote. La identificacion numerica de documentos y sus fechas coincidieron en ese ensayo.

**Limitaciones de la validacion**: el ensayo local NO prueba la extraccion mediante PDF.js y Tesseract.js en Chrome; usa motores de extraccion separados. Algunas descripciones sufrieron errores OCR (ejemplo: CAFE MOLIDO 5006 en lugar de 500G; un codigo I-014 pudo leerse 1-014). El CAE de la factura escaneada 04 no siempre pudo recuperarse. Ningun documento nuevo no visto fue probado. La V10 no es apta para contabilizar ni crear stock.

## Pendiente
Validacion en navegador de punta a punta: cargar los 12 originales en V10, cotejar articulos y campos contra _valores_esperados.json, confirmar ausencia de duplicados, probar correccion manual y exportar. Conservar registro de errores residuales antes de aprobar funcionalidad.

## Seguridad
Repositorio publico: solo HTML y JavaScript del lector. No se publicaron los originales de los 12 documentos ni datos reales. No subir comprobantes reales a la pagina publica hasta realizar auditoria de las dependencias externas y del entorno.
