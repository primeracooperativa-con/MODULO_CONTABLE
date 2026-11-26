# Validación en Chrome de cuatro comprobantes - 26/11/2026

Se recibieron cuatro impresiones en PDF de la página del lector V10, junto con las fuentes de los comprobantes.

| Caso | Artículos esperados/detectados | Resultado |
| --- | --- | --- |
| 01 Factura A Papelera | 6/6 | Datos principales, seis renglones, IVA y total correctos. |
| 05 Factura A Agroinsumos (foto) | 4/4 | Artículos completos, pero no se reconocieron fecha, número ni total; proveedor leído solamente como S.R.L.; percepción IIBB truncada de 31.120,44 a 31.120,00. |
| 07 Ticket Supermercado | 6/6 | Artículos y total correctos; 'CAFE MOLIDO 500G' se leyó como '5006'; CUIT de proveedor repetido como comprador sin evidencia. |
| 10 Remito Embalajes | 5/5 | Número, fecha, CUIT, cantidades, CAI, factura vinculada, orden de compra; importes correctamente vacíos. |

Total: 21/21 renglones detectados; esto no implica exactitud de todos los campos.

## Ajustes en V11
- Evitar duplicados de CUIT entre zonas de OCR.
- No aceptar una forma societaria aislada (S.R.L.) como proveedor completo; intentar recuperar el nombre comercial o dejar vacío.
- Efectuar una lectura OCR extra del encabezado cuando faltan campos principales, y una lectura extra de importes cuando falta el total.
- Verificar sumatoria de artículos de tickets contra total y advertir diferencias.
- No deducir el total de una factura sin evidencia suficiente, y advertir explícitamente que falta.

## Límites
La V11 pasa validaciones de sintaxis y tests simples del intérprete. No se ha validado de punta a punta desde Chrome tras estas correcciones, por lo que se mantiene en DEMO. No puede afectar stock, compras ni contabilidad. Se conservó la V10 anterior en HISTORIAL DE VERSIONES/V10_Validacion_4_Casos. Evitar documentos reales hasta auditar bibliotecas externas y seguridad.
