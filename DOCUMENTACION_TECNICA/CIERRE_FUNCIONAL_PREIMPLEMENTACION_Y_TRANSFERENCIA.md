# Módulo Contable — Cierre funcional previo a implementación

Fecha: 2026-12-02
Rama de trabajo: `fix/revalidacion-lectura-comprobantes-20261201`
Estado: candidato funcional para revisión; no publicado ni fusionado en main.

## Objetivo

Dejar resueltos los circuitos funcionales y las reglas de negocio que pueden desarrollarse sin API, servidor, autenticación productiva ni puesta en marcha. La transferencia a Joaquín debe partir de esta rama y de sus documentos, no de una reconstrucción independiente.

## Circuitos incluidos

### Bloque A — Proveedores y maestros de artículos

- Alta de proveedores provisionales.
- CUIT opcional en alta y validaciones cuando se solicita homologación.
- Documentación del proveedor: CUIT, Ingresos Brutos y datos bancarios.
- Edición con revisión de modificaciones.
- Artículos con clasificación contable y unidades múltiples.
- Historial de homologación y estados en la demo.

### Bloque B — Compras, comprobantes y recepciones

- Operación iniciada antes de documentación o desde comprobante.
- Vinculación de varios documentos con una operación.
- Artículos y cantidades documentadas, con distribución sectorial por renglón.
- Recepciones parciales informadas por sector y revisadas por Contabilidad.
- Diferencias, faltantes, sobrantes y daños con observaciones.
- Notas de crédito y débito vinculadas a la factura original.

### Bloque C — Servicios, gastos, imputaciones y costos

- Servicios/gastos provisionales o con comprobante.
- Justificación de excepción antes de aprobación.
- Categorías editables.
- Detalle impositivo por campo.
- Servicios periódicos con vencimiento y generación manual de registro.
- Imputaciones por porcentajes, importes o cantidades.
- Distribución entre sectores, cuentas y centros de costo provisionales.
- Revisión, aprobación o devolución de imputaciones.
- Indicadores calculados desde datos registrados; sin cifras fijas de ejemplo.

### Bloque D — Cierre funcional integral

- Tablero dinámico y alertas contextuales.
- Auditoría local de altas, modificaciones y eliminaciones.
- Control de integridad de relaciones y distribuciones.
- Informes por fecha, estado, sector, proveedor y categoría.
- Exportaciones CSV respetando los filtros.
- Normalización del modelo al restablecer la demo.
- Núcleo compartido `core.js` para reglas críticas y pruebas.

## Archivos principales

- `VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html`: interfaz y navegación de la demo.
- `VERSION_ACTUAL/DEMO_CONTABLE_V0.2/core.js`: reglas compartidas de normalización, recepciones, imputaciones, auditoría, tablero, integridad e informes.
- `VERSION_ACTUAL/index.html`: lector V16.1 existente, cargado desde la pantalla de comprobantes. Debe conservarse sin cambios.
- `DOCUMENTACION_TECNICA/BLOQUE_A_PROVEEDORES_Y_MAESTROS_ARTICULOS.md`
- `DOCUMENTACION_TECNICA/BLOQUE_B_COMPRAS_COMPROBANTES_RECEPCIONES.md`
- `DOCUMENTACION_TECNICA/BLOQUE_C_SERVICIOS_GASTOS_IMPUTACIONES_COSTOS.md`
- `DOCUMENTACION_TECNICA/BLOQUE_D_CIERRE_FUNCIONAL_INTEGRAL.md`

## Validación automatizada

Workflow: GitHub Actions, Node.js 22.

La última ejecución de cierre integral registró 89 pruebas aprobadas y 0 fallidas. Incluye pruebas de reglas puras del núcleo y verificaciones de estructura, navegación, acciones y sintaxis de la demo.

La validación automatizada no reemplaza la revisión visual y manual en Chrome.

## Persistencia y límites

- Los datos de esta demo se guardan en `localStorage` del navegador.
- Los datos de muestra son ficticios.
- La auditoría es local, con actor genérico de demostración; no sustituye trazabilidad de servidor.
- Las aprobaciones son demostrativas.
- No se generan asientos contables, pagos, movimientos reales de stock ni consumos productivos.
- Las cuentas y centros de costo son provisionales, no oficiales.
- No existe conexión con API, base de datos institucional ni autenticación productiva.

## Pendientes funcionales de validación

1. Prueba manual en Chrome de los recorridos de A, B, C y D.
2. Validación visual en escritorio, tablet y móvil.
3. Verificación de la carga del lector V16.1 desde el circuito de comprobantes.
4. Revisión de reportes y exportaciones con datos ficticios representativos.
5. Recepción de catálogos oficiales de cuentas y centros de costo para sustituir los provisionales.

## Fuera del alcance de este trabajo

- Diseño de API y contratos de servidor.
- Migración de datos y persistencia productiva.
- Autenticación, usuarios, roles y permisos del servidor.
- Integración con stock, pagos, bancos, impuestos o sistemas externos.
- Despliegue, configuración de servidor, DNS, backups y puesta en producción.

Estos puntos se transfieren a Joaquín para la etapa de implementación, una vez aprobada la funcionalidad y definidos los contratos de integración.

## Protección y versiones

Se conservaron archivos completos anteriores a los Bloques A, B, C y D dentro de `HISTORIAL DE VERSIONES/`. La rama de desarrollo no debe fusionarse a main ni publicarse sin revisión y autorización expresa.

