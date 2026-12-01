# Bloque A — Proveedores y maestros de artículos

Fecha: 2026-12-01
Estado: implementación candidata en demo; pendiente de cierre de CI y prueba visual.

## Decisiones funcionales confirmadas por la responsable

1. CUIT opcional en alta provisional; obligatorio y válido para solicitar homologación.
2. Contabilidad aprueba o rechaza solicitudes en el circuito demostrativo.
3. Documentación a registrar: constancia CUIT/ARCA, Ingresos Brutos y CBU/constancia bancaria.
4. Edición recomendada por estado: provisionales editables; pendientes editables y reenviables; homologados con historial y revisión de cambios importantes.
5. Unidad base más múltiples presentaciones con equivalencias.
6. Contabilidad puede crear artículos provisionales y solicitar homologación.

## Proveedores

- Alta provisional con CUIT opcional.
- Si se informa CUIT, valida formato y dígito verificador.
- Evita CUIT duplicados, excluyendo el registro que se está editando.
- Identificador incremental en el entorno de demo.
- Edición de razón social, nombre comercial, CUIT, localidad, condición fiscal, correo y referencias documentales.
- Documentos registrados como referencias o nombre de archivo local; no se suben a servidor.
- Solicitud de homologación requiere CUIT válido y no duplicado.
- Contabilidad puede aprobar o rechazar la solicitud en la demo.
- Los cambios identificatorios de un proveedor homologado quedan pendientes de revisión; el rechazo restaura la ficha previamente homologada.
- Historial local con fecha, acción y detalle.
- No crea ni modifica registros reales del Maestro Central.

## Artículos

- Alta provisional desde Contabilidad.
- Edición de código, descripción, unidad base, sectores usuarios, presentaciones y códigos por proveedor.
- Validación de código duplicado.
- Presentaciones en formato `Nombre=factor`, separadas por coma. Ejemplo: `Caja=12, Pack=6`. El factor debe ser positivo y el nombre no repetirse.
- Códigos por proveedor en formato `Proveedor|Código`.
- Solicitud, aprobación y rechazo de homologación dentro de la demo.
- Cambios de datos en artículos homologados requieren revisión; el rechazo restaura la versión aprobada anterior.
- Historial local.
- Las presentaciones no generan stock ni movimientos.

## Límites deliberados

- Las aprobaciones son demostrativas y no equivalen a una homologación real.
- No se conecta al Maestro Central.
- No se inventan cuentas contables, datos fiscales oficiales ni equivalencias que no ingrese el usuario.
- Los documentos se referencian; no se cargan a almacenamiento remoto.
- Los datos se guardan localmente en el navegador como el resto de la V0.2.

## Pruebas

Se agregaron pruebas para CUIT, documentación, edición, solicitudes, aprobación/rechazo, equivalencias, códigos de proveedor, historial y protección del estado homologado. El resultado final de GitHub Actions se actualizará cuando concluya la ejecución asociada al commit del bloque.
