# V16.1 - Corrección del flujo de artículo agregado manualmente
Fecha: 27/11/2026
Base: V16, prueba Chrome aportada por Lucía, PDF "Lector de comprobantes web · Primera Cooperativa · Prueba 10.pdf".

## Evidencia V16
- La portada del PDF confirma que la prueba se realizó sobre LECTOR WEB V16.
- La lectura terminó con 3 artículos: LAM-LED (20), EXT-5M (4), SIL-TR (6).
- No se leyó ESC-TIJ (1), Escalera tijera aluminio 6 escalones.
- El formulario muestra el botón "+ Agregar artículo faltante".
- El OCR informa 5 posibles códigos frente a 3 renglones interpretados. La imagen original contiene 4 códigos de artículo, por lo que el contador de códigos puede incluir falsos positivos.
- La lectura por columnas no pudo reconstruir todos los renglones.
- Los importes se mantuvieron vacíos, correctamente para un remito.

## Corrección V16.1
- Se conserva el botón visible "+ Agregar artículo faltante".
- El renglón nuevo queda marcado "Agregado manualmente".
- Se elimina el bloqueo de aprobación basado únicamente en comparar cantidad de posibles códigos OCR con cantidad de filas, porque el detector puede contar códigos ajenos a la tabla.
- La diferencia de códigos queda como advertencia informativa: exige cotejar el original, pero no bloquea el cierre una vez que todos los artículos están cargados y tienen descripción, cantidad y unidad.
- Siguen siendo obligatorios descripción, cantidad válida mayor a cero y unidad en remitos.
- El artículo manual se incluye en JSON/CSV; el formulario no registra stock ni contabiliza.
- V16 queda archivada en HISTORIAL DE VERSIONES/V16_Antes_Ajuste_Flujo_Manual.

## Verificaciones
- Sintaxis de lector.js correcta.
- Se comprobó que existe el botón, que los artículos manuales se identifican y que ya no existe el bloqueo duro por contador OCR.
- La publicación de Pages está en proceso al momento de documentar. Falta verificar finalización y probar el botón en Chrome.

## Estado
V16.1 es una demo no productiva. Para el remito 11, si el OCR vuelve a omitir ESC-TIJ, agregar manualmente: código ESC-TIJ; descripción Escalera tijera aluminio 6 escalones; cantidad 1; unidad unid. No asignar precio ni importe. Cotejar visualmente el original antes de marcar revisado y exportar.
