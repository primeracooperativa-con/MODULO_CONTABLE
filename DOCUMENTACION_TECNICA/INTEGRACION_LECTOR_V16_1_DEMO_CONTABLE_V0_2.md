# Integración del lector V16.1 en la demo del Módulo Contable V0.2
Fecha: 27/11/2026
Responsable funcional: Lucía Olivera
Estado: demo de revisión, no productiva.

## Alcance autorizado
Único cambio solicitado: incorporar el lector de comprobantes existente V16.1 dentro de la sección Comprobantes de la demo contable, sin alterar otros módulos, pantallas o el funcionamiento interno del lector.

## Qué se modificó
- Únicamente el archivo de la demo: `demo-contable/index.html`.
- La sección Comprobantes ahora presenta el lector V16.1 existente dentro de un iframe apuntando a `../index.html` (raíz del repositorio web).
- Se conserva la posibilidad de abrir el lector en otra pestaña.
- Se agregó un paso para importar a la bandeja el JSON que el lector descarga con el botón Exportar JSON.
- La lectura importada crea un registro documental en estado "Por revisar", sin confirmar validación contable, imputación ni recepción física.
- Se conserva el detalle de artículos y advertencias de OCR; se puede consultar con "Ver lectura".
- La importación no adjunta el PDF/JPG original. Conserva el nombre del archivo y los datos JSON exportados; el original debe guardarse en el archivo documental institucional.
- Si el documento ya existe por tipo, número y proveedor, se enriquece el registro existente si aún no tiene lectura, evitando duplicarlo y preservando sector, operación y estado existentes. Si ya tiene lectura, no vuelve a importarlo.
- La importación exige los marcadores DEMO del lector: `ambiente=DEMO`, `no_registra_stock=true`, `no_contabiliza=true`.

## Qué no se modificó
- No se modificaron `index.html`, `lector.js` ni `interpretar_v10.mjs` del lector en la raíz pública.
- No se modificaron las demás secciones de la demo: Inicio, Compras, Artículos, Proveedores, Servicios y Gastos, Imputaciones, Costos y consumos e Informes.
- No se modificaron módulos externos, maestros, stock, M01, ERP-DEV, Tango, QNX, bases de datos ni infraestructura.

## Versionado
- Línea base V0.1 archivada en `HISTORIAL DE VERSIONES/DEMO_CONTABLE_V0.1_Antes_Integrar_Lector/index.html`.
- Fuente privada V0.2: `VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html`.
- Demo web pública: `MODULO_CONTABLE_DEMO_WEB/demo-contable/index.html`.
- El lector raíz permanece en V16.1, con sus archivos sin cambios.

## Pruebas técnicas realizadas
- Sintaxis del JavaScript de la demo: correcta.
- Prueba de importación JSON válida: agrega el comprobante como pendiente de validación contable.
- Prueba de documento existente DC-003 (Remito 0002-00008870): se incorporan cuatro renglones al registro existente, sin duplicar; se preservan sector Frigorífico, operación OP-0043 y estado Por revisar.
- Segunda importación del mismo JSON: se rechaza como ya importado, sin crear duplicado.
- JSON sin marcadores DEMO: rechazado.
- Copia privada V0.2 y archivo público de demo: contenidos idénticos.
- Archivo archivado V0.1 y copia privada V0.1: contenidos idénticos.
- Hashes de los tres archivos del lector raíz verificados sin cambios respecto de la línea base.

## Límites de la demo
- El lector se ejecuta en el iframe y descarga un JSON local; no envía datos directamente a la demo.
- La persona debe exportar el JSON desde el lector e importarlo en la bandeja contable.
- El almacenamiento de la demo sigue siendo local al navegador mediante localStorage. No sincroniza entre usuarios o dispositivos.
- No se conserva el archivo original PDF/JPG dentro de la demo.
- No genera asientos, pagos ni movimientos de stock.
- No usar documentación real.
- La integración debe probarse visualmente en Chrome por Lucía; la validación técnica de sintaxis y del flujo JSON no sustituye esa prueba.

## Estado de publicación
La ejecución de GitHub Pages asociada al commit final se verificará antes de entregar el enlace para prueba.
