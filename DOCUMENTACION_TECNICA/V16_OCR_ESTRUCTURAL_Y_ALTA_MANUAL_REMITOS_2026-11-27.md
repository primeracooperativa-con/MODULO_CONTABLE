# V16 - OCR estructural por columnas y alta manual de artículos
Fecha: 27/11/2026
Responsable funcional: Lucía Olivera
Entorno: demo pública de prueba; no productivo.

## Aclaración sobre la última evidencia recibida
El PDF "Lector de comprobantes web · Primera Cooperativa · Prueba 9.pdf" recibido después del mensaje de publicación V15 muestra en la portada "LECTOR WEB V14". Por lo tanto, ese PDF no constituye una prueba de la V15; corresponde a una lectura de V14. La salida observada fue 3 artículos: LAM-LED (20), EXT-5M (4), SIL-TR (6), omitiendo ESC-TIJ (1).

## Diagnóstico
El texto general de OCR sí contenía código, cantidad, unidad y descripción de ESC-TIJ, pero en un orden de lectura separado entre columnas. El recorte general podía recuperar los cuatro renglones localmente, pero la reconstrucción automática del navegador no se confirmó en la evidencia V14.

## Ajuste V16
- Para remitos con encabezados de columnas Código, Cantidad, Unidad y Descripción y con códigos detectados sin renglón asociado, se activa OCR adicional por columna.
- Se separan recortes físicos de código, cantidad, unidad y descripción sobre la región de tabla; se normalizan los textos y se reconstruyen filas alineadas.
- La lectura estructural se antepone a las lecturas generales al fusionar filas para conservar el orden original.
- Si persiste un faltante, el formulario ahora muestra un botón explícito **Agregar artículo faltante** (el control previo "+ Agregar" ya existía, pero su función no era evidente) y una indicación de uso.
- Los renglones agregados manualmente quedan identificados como tales, se incluyen en las exportaciones y deben completar descripción, cantidad y unidad antes de marcar el remito como revisado.
- La validación dinámica compara códigos detectados con filas cargadas; al agregar el faltante la advertencia desaparece cuando las cantidades coinciden.
- Los remitos siguen sin generar precios ni importes cuando estos no figuran.

## Pruebas técnicas
1. OCR local por columnas sobre el original 11_remito_ferreteria_firmado.jpg:
   - Código: ESC-TIJ, LAM-LED, EXT-5M, SIL-TR.
   - Cantidad: 1, 20, 4, 6.
   - Unidad: unid en los cuatro renglones.
   - Descripciones: escalera, lámpara, extensión y sellador.
2. Intérprete con lectura general desordenada más filas estructurales: 4/4, en orden ESC-TIJ, LAM-LED, EXT-5M, SIL-TR; cantidades 1, 20, 4, 6; precios nulos.
3. Regresión del remito 12 Agroinsumos: 4/4 artículos, cantidades 40, 8, 3, 10; precios nulos.
4. Sintaxis de lector.js e intérprete: correcta.

## Alcance y limitaciones
La extracción local de columnas y las pruebas del intérprete pasaron. Falta validar la nueva secuencia de cuatro OCR por columna dentro de Chrome/GitHub Pages. Las coordenadas de columnas se aplican como ruta de rescate cuando el documento presenta encabezados de cuatro columnas y hay códigos sin filas; no reemplazan el OCR general para otros formatos. Si no se recupera el renglón, el usuario puede agregarlo manualmente. Mantener revisión humana obligatoria.

## Versionado
- V15 archivada en HISTORIAL DE VERSIONES/V15_Antes_OCR_Estructural_y_Alta_Manual.
- V16 publicada en el repositorio público y sincronizada en VERSION_ACTUAL y docs del repositorio privado.
- V16 es una demo de prueba, no autoriza contabilización, movimientos de stock ni carga de comprobantes reales.
