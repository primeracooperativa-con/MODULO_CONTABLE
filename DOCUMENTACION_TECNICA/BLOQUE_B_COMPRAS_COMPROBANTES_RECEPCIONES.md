# Bloque B — Compras, comprobantes y recepciones

Fecha: 2026-12-01
Estado: candidato funcional en demo; pendiente de validación final CI y prueba visual.

## Decisiones aprobadas

1. Inicio de operación: ambas vías, previa a documentación o desde primer comprobante.
2. Recepción: el sector informa y Contabilidad revisa.
3. Diferencias: se registran por entrega, se acumulan cantidades y se mantienen faltantes, sobrantes, daños y observaciones hasta resolución.
4. Distribución: por renglón de artículo entre sectores y distribución general de la operación mediante las tres modalidades de imputación ya aprobadas.
5. Notas de crédito/débito: vinculadas a la factura original.

## Funcionalidad incorporada

- Alta de operación con origen previo o desde comprobante.
- Alta desde un comprobante existente, conservando vínculo documental.
- Renglones iniciales con descripción, cantidad, unidad y distribución sectorial.
- La distribución sectorial de un renglón se expresa como `Sector= cantidad`, separada por comas, y debe sumar exactamente la cantidad documentada. Ejemplo: `Filtro|2|unidad|Empaque=1,Frigorífico=1`.
- Pestañas de detalle para resumen, documentación, artículos, recepciones, imputaciones e historial.
- Registro de recepciones parciales por artículo y por entrega.
- La recepción se registra como Informada; Contabilidad puede confirmarla o devolverla.
- Al confirmar, se acumula la cantidad recibida y se recalcula el saldo pendiente.
- Faltantes, sobrantes, daños y condiciones mixtas requieren observaciones.
- Las recepciones y revisiones quedan en el historial de la operación.
- Notas de crédito/débito requieren factura original y coincidencia de proveedor; conservan el vínculo en ambas direcciones.
- La documentación no se convierte automáticamente en stock, pago ni asiento.

## Límites

- El circuito es demostrativo y usa persistencia local del navegador de la V0.2.
- No conecta con sectores reales ni con módulos de stock.
- La identificación de artículos desde el lector se conserva como información documental; el usuario debe verificar la asociación.
- Las recepciones confirmadas en la demo no representan una confirmación física institucional.
- No se inventan reglas de aprobación de compras, pagos ni autorizaciones de gasto.

## Pendientes para el cierre del bloque

- Validar en Chrome los recorridos completos con comprobantes ficticios.
- Probar entregas múltiples del mismo artículo, faltantes, sobrantes y devoluciones al sector.
- Probar factura + remito de una misma operación sin duplicar la recepción.
- Probar notas de crédito y débito sobre factura original.
- Revisar reportes y filtros de compras después de cerrar el flujo de recepción.
