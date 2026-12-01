# Alcance vigente — Desarrollo funcional previo a la implementación

Fecha: 2026-12-01
Repositorio de trabajo: MODULO_CONTABLE
Rama: `fix/revalidacion-lectura-comprobantes-20261201`
Estado: alcance de trabajo confirmado por la responsable funcional.

## Objetivo

Completar el Módulo Contable en su versión funcional de demostración, con circuitos, reglas de negocio, pantallas, validaciones, trazabilidad local, informes y pruebas integrales. El resultado debe quedar preparado para que Joaquín realice posteriormente la implementación técnica y la puesta en producción.

La prioridad actual no es desplegar el módulo ni conectarlo a servicios productivos: es terminar todo el trabajo funcional que puede resolverse antes de esa etapa.

## Dentro del alcance actual

1. Comprobantes y lector:
   - importación de lecturas JSON del lector existente;
   - revisión y corrección de datos;
   - detección de duplicados;
   - revalidación cuando cambian fecha, importe o moneda;
   - vínculos documentales con operaciones;
   - conservación de artículos y advertencias de lectura.
2. Compras:
   - alta y seguimiento de operaciones;
   - relación con facturas, remitos y otros comprobantes;
   - sugerencias de vínculo con confirmación humana;
   - seguimiento documental y recepción informada por sectores;
   - casos parciales, diferencias y pendientes.
3. Proveedores:
   - altas provisionales;
   - edición y completado de datos;
   - validación de CUIT y duplicados;
   - documentación y trazabilidad;
   - solicitud y seguimiento demostrativo de homologación, claramente separado de una homologación real del Maestro Central.
4. Artículos y maestros:
   - identificación de artículos;
   - códigos de proveedor;
   - unidades de medida;
   - sectores usuarios;
   - propuestas provisionales y reglas de homologación documentadas.
5. Imputaciones:
   - las tres modalidades aprobadas: porcentajes, importes y cantidades;
   - creación, edición y validaciones de sumas;
   - conservación de operación vinculada e historial de cambios;
   - cuentas y centros de costo como catálogos pendientes de datos oficiales, sin inventarlos.
6. Servicios y gastos:
   - alta, edición y seguimiento;
   - vínculo con proveedor, comprobante, sector e imputación;
   - separación explícita de artículos y stock.
7. Costos e informes:
   - filtros por período, proveedor, sector, artículo y estado cuando corresponda;
   - reportes y exportaciones;
   - separación entre compras, recepción, stock, consumo e imputación;
   - identificación visible de datos ficticios o pendientes.
8. Experiencia de uso:
   - navegación, formularios, tablas, mensajes, estados, búsquedas y filtros;
   - consistencia visual y comportamiento en PC, tablet y móvil;
   - accesibilidad y prevención de errores de carga.
9. Reglas y pruebas:
   - reglas de negocio completas;
   - permisos y responsabilidades documentados y, cuando sea útil, simulados en la demo;
   - historial local demostrativo;
   - pruebas automatizadas unitarias y de circuito;
   - pruebas funcionales de extremo a extremo con datos ficticios;
   - documentación funcional y manual de pruebas.
10. Preparación de entrega:
   - mapa de entidades y relaciones;
   - diccionario de datos;
   - estados y transiciones;
   - reglas de validación;
   - contratos y puntos de integración documentados para Joaquín;
   - listado claro de dependencias externas y decisiones pendientes.

## Fuera del alcance actual: no desarrollar ahora

- Backend o servicios de servidor.
- Implementación real de endpoints o API.
- Conexión operativa con Maestro Central, ERP, stock u otros módulos.
- Autenticación real, SSO, gestión de sesiones productivas o permisos de servidor.
- Base de datos compartida o persistencia multiusuario.
- Despliegue, hosting, DNS, certificados, infraestructura o configuración del servidor ISS.
- Publicación productiva, migración de datos reales o puesta en producción.
- Backups productivos, monitoreo, observabilidad y operación de infraestructura.
- Procesamiento de comprobantes reales en la demo.

Estos puntos se conservarán como requisitos y tareas de handoff, no como bloqueos para terminar el trabajo funcional de esta etapa.

## Reglas de protección del desarrollo

- Mantener el trabajo en ramas de desarrollo; no modificar `main` sin autorización explícita.
- Conservar versiones anteriores antes de cambios funcionales importantes.
- No rehacer funcionalidades que ya pasen las pruebas y estén aprobadas.
- Ante un defecto, corregir el componente mínimo afectado y ejecutar sus pruebas y regresiones relacionadas.
- No inventar cuentas contables, centros de costo, permisos reales ni resultados de homologación.
- La demo debe identificar claramente los datos ficticios y las acciones simuladas.
- Una prueba automatizada aprobada no equivale por sí sola a una aprobación funcional de la responsable.

## Criterio de finalización funcional previo a Joaquín

El módulo estará listo para entregar a Joaquín cuando:
- todos los circuitos dentro del alcance tengan recorridos completos en la demo;
- las validaciones y estados sean coherentes;
- las relaciones entre proveedores, comprobantes, compras, artículos, servicios e imputaciones funcionen;
- los informes y exportaciones respondan a los filtros definidos;
- los datos de demostración puedan restablecerse y las pruebas sean repetibles;
- no queden botones que aparenten acciones inexistentes;
- se hayan ejecutado pruebas integrales con resultados documentados;
- los datos oficiales que requieran decisión estén identificados y no inventados;
- exista un paquete de entrega funcional y técnico-documental para la posterior implementación.

La conexión a producción no forma parte de este criterio de finalización funcional.