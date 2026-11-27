# Diagnóstico y corrección V14 - Remito 11 Ferretería

Fecha: 27/11/2026.
Comprobante: 11_remito_ferreteria_firmado.jpg.
Evidencia: impresión del lector V13 (Prueba 8.pdf) y texto de «Ver texto extraído».

## Causa raíz confirmada
El OCR general sí contenía el código ESC-TIJ, la descripción «Escalera tijera aluminio 6 escalones» y la cantidad 1, aunque el orden de lectura de las columnas estaba mezclado. El intérprete terminaba devolviendo tres renglones completos.

La segunda lectura focalizada de V13 no se ejecutaba porque su condición solo se activaba si no había artículos o si alguno de los artículos ya detectados tenía cantidad nula. Como el parser devolvía tres artículos con cantidades completas, no detectaba que había un cuarto código sin artículo asociado.

Además, el recorte V13 era demasiado estrecho y no cubría de forma robusta toda la tabla.

## Evidencia de diagnóstico local
- Imagen original 1465 x 2047 px.
- Se identificó la tabla en la zona vertical aproximada 29%-49% de la página.
- El recorte de tabla a escala calculada sobre la región y OCR PSM 6 devolvió:
  - ESC-TIJ 1 unid Escalera tijera aluminio 6 escalones
  - LAM-LED 20 unid Lampara LED 12W luz fria E27
  - EXT-5M 4 unid Extensión eléctrica 5 m 3 tomas
  - SIL-TR 6 unid Sellador silicona transparente 280 ml

## Correcciones V14
- Contar códigos de artículo detectados en el texto OCR.
- Comparar cantidad de códigos únicos con cantidad de artículos interpretados.
- Si hay más códigos que renglones, activar una segunda lectura de la tabla aunque los artículos detectados tengan cantidades válidas.
- Recortar la región de tabla entre 29% y 49% de la altura, escalando según el tamaño de la región para conservar resolución.
- Fusionar el resultado de la segunda lectura con los renglones ya detectados, evitando duplicados.
- Mantener la regla de que los remitos no generan precios ni importes comerciales.
- La V13 se archivó en HISTORIAL DE VERSIONES/V13_Antes_Correccion_OCR_Remito_11.

## Pruebas técnicas
- Sintaxis de lector.js: correcta.
- Parser con texto OCR general más segunda lectura focal: 4/4 artículos, cantidades 1, 20, 4 y 6.
- Códigos: ESC-TIJ, LAM-LED, EXT-5M, SIL-TR.
- No se modificó el intérprete ni la lógica de stock; el cambio se limita a la activación y el recorte del OCR de la tabla.

## Estado de aprobación
V14 está publicada como versión de prueba. Falta que la usuaria la ejecute en Chrome con el comprobante original para confirmar el comportamiento del OCR de navegador. No es una versión productiva ni autoriza cargar comprobantes reales.
