Necesito crear un lote de **10 comprobantes comerciales completamente ficticios** para probar un lector OCR/IA que estamos desarrollando para el Módulo Contable de un ERP frutícola argentino. No quiero usar documentación real.

**Entregables:**
- Generá exactamente **10 archivos individuales**, preferentemente PDF, con formatos visualmente distintos, listos para subir uno por uno a un lector web. Para los tickets, podés incluir versiones PNG/JPG simulando foto o impresión térmica.
- Reuní los archivos en un ZIP descargable, si podés generar archivos.
- Entregá también un archivo `RESULTADOS_ESPERADOS.csv` (o XLSX) con una fila por renglón de artículo y columnas: nombre del archivo, tipo, letra, número, fecha, proveedor, CUIT ficticio, descripción exacta, cantidad, unidad, precio unitario, importe, subtotal neto, impuestos, otros conceptos, total. Esta hoja será nuestra referencia para evaluar qué campos reconoce el sistema.

**Los 10 casos deben ser:**
1. Factura A digital clara con 3 renglones de repuestos y lubricantes, IVA discriminado.
2. Factura B con un proveedor y diseño diferentes, 5 renglones de artículos de limpieza.
3. Factura C sencilla con 1 artículo de librería o administración.
4. Factura A más compleja, con varios renglones, descuentos o percepciones claramente identificadas, números y totales consistentes.
5. Remito de entrega sin precios, con 4 artículos y cantidades/unidades visibles.
6. Remito con entrega parcial y 3 artículos, cantidades claras y espacio de recepción.
7. Remito del **mismo proveedor y operación del caso 1**, con datos que permitan relacionarlo con su factura, pero sin duplicar el movimiento físico.
8. Ticket térmico claro de ferretería con 4 productos, cantidades, precios y total.
9. Ticket de otro comercio, con abreviaturas de productos, un descuento y forma de pago.
10. Comprobante de formato difícil: fotografía simulada de un ticket arrugado o PDF escaneado de baja nitidez, **aún legible para una persona**, para evaluar fallos y alertas del OCR.

**Reglas esenciales:**
- Todos los proveedores, clientes, nombres, domicilios, CUIT, números de comprobantes, códigos de autorización y firmas deben ser inventados. No uses nombres ni números de identificación de empresas o personas existentes. Los CUIT no deben presentarse como válidos fiscalmente.
- Colocá en cada página, claramente visible pero sin tapar los datos, la leyenda **"DOCUMENTO FICTICIO — DEMO — SIN VALIDEZ FISCAL"**. No generes QR o códigos de autorización que remitan a sistemas fiscales auténticos.
- Contexto: Argentina, pesos argentinos, fechas de 2026, separadores de miles y decimales realistas. Usá estilos diversos: tablas, columnas, abreviaturas y distintas ubicaciones de fecha/número/proveedor.
- Variá entre 1 y 5 renglones, unidades como UNI, KG, L, M, y productos como rodamientos, correas, filtros, lubricantes, detergentes, materiales eléctricos, refrigerantes y artículos de oficina.
- Las multiplicaciones, descuentos, impuestos y totales deben ser **matemáticamente correctos**. En los remitos sin precios dejá esos campos **vacíos**, no en cero.
- Deben ser documentos estáticos para lectura y no formularios editables.
- No copies el aspecto de una factura de un proveedor real específico. No agregues datos que pertenezcan a Primera Cooperativa.
- Para los PDF digitales, conservá una capa de texto seleccionable siempre que el caso lo indique. Para el caso 10, utilizá una imagen escaneada o foto simulada.

Primero generá los documentos y la planilla de valores esperados; luego verificá que cada comprobante coincida con su fila o filas en esa planilla. No me pidas datos reales.
