# Bloque C — Servicios, gastos, imputaciones y costos

Fecha: 2026-12-02
Estado: funcionalidades incorporadas en demo; pruebas automatizadas aprobadas. Pendiente validación visual y funcional en Chrome.

## Decisiones aprobadas

1. Servicios y gastos pueden iniciarse previamente o desde un comprobante.
2. Se permiten altas provisionales sin documento; para aprobar se exige respaldo documental o justificación de excepción.
3. Categorías editables.
4. Servicios periódicos con frecuencia y próximo vencimiento.
5. Detalle impositivo: neto gravado, IVA por alícuota disponible (10,5%, 21%, 27%), percepciones y retenciones.
6. Imputaciones en porcentajes, importes o cantidades, distribuidas entre múltiples sectores, cuentas y centros de costo.
7. El sector propone destino y Contabilidad determina y revisa la imputación.
8. Contabilidad aprueba o devuelve imputaciones en el circuito demostrativo.
9. Informes generales y detallados con filtros.
10. Catálogos provisionales para categorías, cuentas y centros de costo, sin presentarlos como oficiales.

## Servicios y gastos

- Alta provisional sin comprobante.
- Edición de registros provisionales sin forzar aprobación.
- Para salir del estado provisional se requiere comprobante vinculado o justificación.
- Control de coincidencia de proveedor entre gasto y comprobante.
- Detalle impositivo guardado por campo.
- Validación de valores impositivos numéricos y no negativos.
- Relación opcional con operación de compra.
- Historial local de alta, edición, revisión y aprobación.
- La aprobación demostrativa no genera asiento ni pago y no mueve stock.

## Servicios periódicos

- Plantillas con concepto, proveedor, categoría, frecuencia, sector y próximo vencimiento.
- Frecuencias mensual, bimestral, trimestral, semestral y anual.
- Acción manual para generar un gasto provisional.
- Al generar, avanza el próximo vencimiento según la frecuencia.
- No se generan cargos automáticamente; cada registro requiere revisión y respaldo.

## Catálogos provisionales

- Categorías de gasto editables en lista.
- Cuentas y centros de costo provisionales con código y nombre.
- Se impide repetir códigos.
- No se permite quitar categorías ya utilizadas por registros existentes.
- Se identifican expresamente como DEMO y no oficiales.

## Imputaciones

- Se conserva la vinculación a una operación de compra o a un servicio/gasto.
- Una imputación puede contener múltiples líneas de distribución.
- Cada línea incluye sector, código de cuenta provisional, centro de costo provisional, valor de modalidad y cantidad.
- Se validan cuentas y centros seleccionados contra los catálogos provisionales.
- La suma de valores debe ser 100 para porcentajes, igual al importe base para importes o igual a la cantidad base para cantidades.
- Las modificaciones devuelven la imputación a Pendiente de revisión y conservan historial.
- Contabilidad puede aprobar en demo.
- No se generan asientos contables reales.

## Costos e informes

- Se quitaron las cifras fijas ilustrativas de la vista de costos.
- Los indicadores se calculan desde gastos e imputaciones aprobadas en la demo.
- Se separan compras, gastos e imputaciones.
- No se calculan consumos, stock ni variaciones históricas de precio sin datos fuente suficientes.
- Informes con período, estado y sector.
- Detalle de servicios/gastos, comprobantes e imputaciones por sector, cuenta y centro.
- Exportación CSV de servicios/gastos, comprobantes, artículos e imputaciones.

## Límites deliberados

- Datos locales del navegador y ficticios.
- Las aprobaciones son demostrativas.
- Catálogos de cuentas y centros de costo no son oficiales.
- Los registros periódicos se generan manualmente, no por automatización.
- Sin backend, API, integración productiva, asientos, pagos ni movimientos de stock.

## Pruebas

Se añadieron 14 pruebas específicas del Bloque C (incluyendo edición provisional, impuestos, recurrencias, catálogos, imputaciones dinámicas, informes, costos calculados y sintaxis JavaScript). La suite acumulada de regresión se ejecutó con 60 pruebas aprobadas y 0 fallidas.
