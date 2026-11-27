# Demo funcional del Módulo Contable - V0.1
Fecha: 27/11/2026
Responsable funcional: Lucía Olivera
Marco funcional: Especificación del Módulo Contable V0.7.
Estado: demo navegable de revisión, con datos ficticios. No productiva.

## Objetivo
Permitir a Lucía y a Contabilidad recorrer el diseño funcional consolidado antes de autorizar desarrollo e integración.

## Ubicación
- Fuente privada versionada: VERSION_ACTUAL/DEMO_CONTABLE_V0.1/index.html
- Vista pública de demostración: MODULO_CONTABLE_DEMO_WEB/demo-contable/index.html
- La página raíz del repositorio público sigue siendo el lector experimental; esta demo se encuentra en una ruta independiente.

## Secciones navegables
1. Inicio y pendientes.
2. Compras y detalle de operación.
3. Comprobantes y sugerencias de vinculación.
4. Artículos.
5. Proveedores y alta provisional / alta central simulada.
6. Servicios y Gastos.
7. Imputaciones.
8. Costos y consumos.
9. Informes y exportación CSV.

## Funciones interactivas
- Navegación entre secciones.
- Búsqueda y filtros en listados.
- Apertura de detalle de operación con pestañas.
- Registro manual ficticio de comprobantes, operaciones, artículos, proveedores, servicios y gastos.
- Sugerencias de vinculación de documentos; la confirmación es manual.
- Alta provisional de proveedor y simulación de registro en Maestro Central desde Contabilidad.
- Distribución de imputaciones por porcentajes, importes o cantidades con validación de sumas.
- Exportación CSV de datos de demostración.
- Restablecimiento de los datos ficticios del navegador.

## Persistencia y seguridad
- Los cambios de la demo se guardan únicamente en localStorage del navegador donde se abre.
- No existe backend, autenticación real, identidad institucional, API, base central ni sincronización entre dispositivos.
- La simulación de alta en Maestro Central no modifica ningún maestro real.
- Las recepciones y cantidades mostradas son datos ficticios; no se registra ni modifica stock.
- No se realizan asientos, pagos ni operaciones fiscales.
- No cargar documentación real ni datos personales.
- No se conecta al lector V16.1; el lector continúa siendo una herramienta experimental independiente. La demo no recibe automáticamente sus archivos ni exportaciones.
- No depende de bibliotecas externas ni envía datos a servidores de terceros desde su propio código.

## Criterios funcionales reflejados
- Compras de alcance documental; pagos fuera del módulo.
- Tango pendiente de definición.
- Costos: compras/evolución de precios y consumos/imputaciones.
- Recepción física: modalidad por sector, a definir con sus responsables.
- Vinculación de comprobantes: sugerida por el sistema y confirmada por Contabilidad.
- Artículos separados de Servicios y Gastos.
- Contabilidad puede dar de alta proveedores provisionales y, según la decisión funcional, completar el alta ordinaria en el Maestro Central mediante permisos delegados sin intervención del administrador general. En la demo, la acción es simulada.
- Imputaciones por porcentajes, importes o cantidades según cada operación.
- No crear inventario paralelo ni movimientos de stock desde Contabilidad.

## Datos de prueba
Todos los proveedores, artículos, comprobantes, importes, operaciones, consumos y distribuciones son ficticios. Se pueden restablecer con la acción "Restablecer demo".

## Validación técnica inicial
- Se verificó sintaxis del JavaScript embebido con compilación sintáctica.
- No se ha realizado todavía una ronda completa de pruebas manuales en Chrome con Lucía.
- Requiere revisar navegación, formularios, filtros, vinculación sugerida, altas, imputaciones, exportación y restablecimiento antes de aceptar el diseño.

## Pendientes antes de desarrollo real
- Validación funcional de Lucía y referentes contables.
- Confirmar estructura oficial de cuentas y centros de costo.
- Definir responsables y permisos individuales.
- Definir servicio/contrato del Maestro Central de Proveedores y Artículos.
- Definir integración con recepciones de módulos sectoriales y servicio común de stock.
- Definir método de valoración de consumos.
- Definir regla de redondeo y tratamiento de diferencias.
- Revisar almacenamiento institucional, adjuntos, auditoría, copias y restauración.
- Resolver la relación futura con Tango.
- Separar ambientes de desarrollo, prueba e implementación.

## Restricción
Esta demo no autoriza cambios en el lector actual, M01, ERP-DEV, módulos sectoriales, servicios compartidos, bases de datos, infraestructura ni datos productivos.
