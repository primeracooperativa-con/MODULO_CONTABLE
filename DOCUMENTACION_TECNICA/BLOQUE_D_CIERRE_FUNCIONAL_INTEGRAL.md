# Bloque D — Cierre funcional integral del Módulo Contable

Fecha: 2026-12-02
Estado: funcionalidades incorporadas en la rama de desarrollo; 89 pruebas automatizadas aprobadas. Pendiente de validación visual/manual en Chrome y homologación de catálogos oficiales.

## Alcance implementado

### 1. Tablero y alertas

- Se reemplazaron los avisos estáticos por métricas derivadas de los registros actuales.
- Se muestran comprobantes por revisar, recepciones pendientes, operaciones sin factura, imputaciones por revisar, servicios provisionales, proveedores y artículos pendientes, y recurrencias vencidas.
- Las alertas permiten abrir el registro o circuito relacionado.
- No se presentan pendientes ficticios fijos.

### 2. Auditoría transversal local

- Se agregó una bitácora que detecta altas, modificaciones y eliminaciones al guardar cambios.
- Registra fecha/hora, actor genérico de demostración, entidad, identificador, acción y detalle.
- Incluye filtros por texto, entidad, acción y período.
- Permite exportar la bitácora a CSV.
- La bitácora se guarda en el mismo almacenamiento local de la demo.
- No constituye auditoría de servidor ni identifica a un usuario autenticado.

### 3. Control de integridad

Se incorporó un diagnóstico que revisa:

- Identificadores y CUIT duplicados.
- Códigos de artículos, cuentas y centros duplicados.
- Comprobantes repetidos por tipo, número y proveedor.
- Vínculos de comprobantes con compras y facturas originales.
- Coincidencia de proveedor entre compra, comprobante y servicio/gasto.
- Referencias a operaciones, comprobantes o servicios inexistentes.
- Recepciones asociadas a renglones válidos y cantidades acumuladas.
- Distribuciones por modalidad, cuentas y centros de costo.
- Categorías que ya no existen en el catálogo provisional.

Los hallazgos se clasifican como error o advertencia y ofrecen una sugerencia. No se corrigen ni eliminan datos automáticamente.

### 4. Informes dinámicos

- Filtros por fecha desde/hasta, estado, sector, proveedor y categoría.
- Tablas de servicios/gastos, comprobantes e imputaciones.
- Totales calculados desde los registros filtrados.
- El total de imputaciones respeta el sector elegido.
- Las imputaciones sin fecha de origen no se incorporan a un rango temporal como si tuvieran fecha.
- Exportaciones CSV de los resultados filtrados.

### 5. Núcleo funcional compartido

Se agregó `VERSION_ACTUAL/DEMO_CONTABLE_V0.2/core.js`, utilizado por la demo para centralizar y probar:

- Normalización de datos existentes y restablecimiento de la demo.
- Registro y revisión de recepciones parciales.
- Creación, edición, validación, aprobación y devolución de imputaciones.
- Cálculo del tablero.
- Generación de eventos de auditoría.
- Control de integridad.
- Filtrado de informes.

Los circuitos de recepción e imputación utilizan ahora estas funciones comunes, en lugar de duplicar reglas en los manejadores de pantalla.

### 6. Corrección de restablecimiento

El botón de restablecer ahora normaliza las colecciones nuevas antes de volver a dibujar las pantallas, evitando que servicios, catálogos, recurrencias, auditoría o control de integridad queden sin inicializar.

## Pruebas automatizadas

El workflow de GitHub Actions ejecutó **89 pruebas aprobadas y 0 fallidas** en Node.js 22.

Cobertura:
- Revalidación del lector y reglas existentes.
- Proveedores, maestros y artículos (Bloque A).
- Compras, comprobantes, recepciones y diferencias (Bloque B).
- Servicios, impuestos, recurrencias, catálogos, imputaciones y costos (Bloque C).
- Tablero, auditoría, integridad, filtros, exportaciones, reset y recorridos integrados (Bloque D).

## Límites y pendientes explícitos

- La validación realizada es automatizada sobre el núcleo funcional y la estructura de la demo. No equivale a una prueba visual/manual en Chrome.
- Los datos continúan en almacenamiento local del navegador.
- Los eventos de auditoría son locales y usan un actor genérico de demostración.
- Las aprobaciones son demostrativas; no generan asientos, pagos ni movimientos reales de stock.
- Los catálogos de cuentas y centros de costo siguen siendo provisionales; deben reemplazarse por los oficiales.
- No se implementaron API, backend, autenticación productiva, permisos de servidor ni despliegue.
- Los costos de consumo real requieren datos confirmados de los módulos sectoriales y del servicio de stock.

## Siguiente validación funcional

Antes de considerar cerrado el paquete funcional para transferencia:
1. Abrir la demo en Chrome y revisar escritorio, tablet y móvil.
2. Ejecutar un circuito completo con datos ficticios: comprobante, operación, recepción parcial, diferencia, imputación, devolución/aprobación, auditoría e informe.
3. Verificar que el restablecimiento deja todas las pantallas operativas.
4. Incorporar los catálogos oficiales cuando estén disponibles.

