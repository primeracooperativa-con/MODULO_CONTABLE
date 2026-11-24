# Evaluación sobre 10 comprobantes ficticios · 24/11/2026

## Alcance y método

Se analizaron los 9 PDF digitales mediante `pdftotext -layout` y un JPG de baja calidad mediante **Tesseract del entorno de prueba**. Esos textos se procesaron con el mismo módulo JavaScript (`interpretar.mjs`) incluido en el lector web. Se contrastaron contra `RESULTADOS_ESPERADOS.csv`. **No es una prueba de extremo a extremo en navegador**: allí PDF.js y Tesseract.js pueden producir texto diferente.

**Resultado de comparación automatizada sobre campos evaluados: 257/257**. Se comprobó tipo, proveedor, fecha, número, total, cantidad de artículos, descripciones, cantidades, unidades, precios, descuentos e importes cuando correspondía. Algunos campos vacíos no se compararon porque no estaban presentes en origen.

| Comprobante | Renglones extraídos | Total extraído | Diferencias en campos cotejados |
|---|---:|---:|---:|
| 01_factura_A.pdf | 3 | $105,270.00 | 0 |
| 02_factura_B.pdf | 5 | $78,650.00 | 0 |
| 03_factura_C.pdf | 2 | $21,300.00 | 0 |
| 04_factura_A_compleja.pdf | 6 | $681,956.25 | 0 |
| 05_remito.pdf | 4 | — (sin precios) | 0 |
| 06_remito_parcial.pdf | 3 | — (sin precios) | 0 |
| 07_remito_vinculado.pdf | 3 | — (sin precios) | 0 |
| 08_ticket_ferreteria.pdf | 4 | $26,600.00 | 0 |
| 09_ticket_comercio.pdf | 3 | $16,360.00 | 0 |
| 10_ticket_dificil.jpg | 3 | $20,700.00 | 0 |

## Hallazgos importantes

- Los tres remitos conservan precios y totales vacíos, sin asignar stock ni imputación.
- El remito 07 se distingue correctamente de la factura 01; aparece referencia documental y operación en la salida. Vinculación automática de operaciones del ERP: **no implementada**.
- El comprobante 04 exige sumar dos tasas de IVA y una percepción.
- En el JPG, Tesseract del entorno confundió `paq` con `pag`. El parser normalizó la unidad a `paq` y emitió una advertencia para revisión. Esto **no implica que el OCR de Chrome vaya a reconocer igual**.
- Se revisó también la factura real de Pinturería Roca como regresión del algoritmo, pero **no se incluyó ni el PDF ni su texto en este repositorio**.
- La ejecución visual/end-to-end del navegador no pudo verificarse en este entorno por bloqueo de navegación local (`ERR_BLOCKED_BY_ADMINISTRATOR`).

## Pendiente para aceptación

Publicar únicamente `/docs` en un entorno autorizado, cargar los diez archivos desde Chrome, comparar el resultado de la página con el CSV y registrar campos discrepantes. Confirmar privacidad del hosting y bibliotecas antes de usar documentos reales.
