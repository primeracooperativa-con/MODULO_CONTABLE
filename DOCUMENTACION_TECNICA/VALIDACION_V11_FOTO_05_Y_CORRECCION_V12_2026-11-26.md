# Validación V11 - Factura 05 Agroinsumos y corrección V12

Fecha: 26/11/2026. Insumo: archivo de impresión "Lector de comprobantes web · Primera Cooperativa · Prueba 07.pdf", 6 páginas, y fotografía de demostración 05_factura_A_agroinsumos_foto.jpg.

## Resultado V11 (observado en Chrome)

- Tipo: Factura A; número: 00003-00009402; fecha de emisión: 14/11/2026.
- CUIT emisor: 30716667772; cliente: 30500011127.
- Cuatro renglones detectados con cantidades, unidades, precios unitarios, descuentos e importes correctos.
- Neto gravado: ARS 2.678.800,00; IVA: ARS 384.048,00; percepción IIBB: ARS 31.120,44; total: ARS 3.093.968,44.
- Error crítico: Proveedor fue completado con "COOPERATIVA FRUTÍCOLA EJEMPLO LTDA. Condición IVA...", que es el comprador y NO el emisor.
- El emisor correcto es "AGROINSUMOS LA CHACRA DE PRUEBA S.R.L.".

## Corrección V12

- Reconocimiento OCR de la zona física superior izquierda del documento para aislar datos del emisor de los datos del comprador.
- El parser prioriza la razón social de esa región, si fue reconocida con evidencia suficiente.
- Si esa zona no permite reconocer al emisor, deja vacío Proveedor y exige revisión, en vez de seleccionar la razón social del cliente.
- Normaliza sufijos societarios reconocidos (S.A., S.R.L.) y descarta ruido OCR posterior al nombre.
- Se archivó la V11 en HISTORIAL DE VERSIONES/V11_Validacion_Foto_Agroinsumos antes de editar.
- Pruebas: sintaxis JS correcta; ensayos de parser con emisor reconocido, emisor vacío y denominaciones de otras fotos correctos. Se inspeccionaron recortes reales de factura B, factura C, agroinsumos, tickets y remitos con OCR local.

## Estado

Pendiente verificar la V12 desde Chrome con el original 05. Los ensayos de parser y OCR local no equivalen a una prueba de extremo a extremo en GitHub Pages. Mantener solo documentación ficticia y no contabilizar ni registrar stock.
