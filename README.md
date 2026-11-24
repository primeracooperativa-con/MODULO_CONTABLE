# MODULO_CONTABLE — Primera Cooperativa

**Versión actual: V7 Web (prototipo experimental, NO productivo).**

## Estructura
- `VERSION_ACTUAL/`: demo contable y enlace al lector web V2; conserva funciones de V5, sin integración con stock.
- `HISTORIAL DE VERSIONES/`: V1 a V5 + copia íntegra de la V6 antes de mejorar el lector. No sobrescribir.
- `COMPROBANTES_FICTICIOS/`: diez archivos de prueba completamente ficticios y `RESULTADOS_ESPERADOS.csv`.
- `DOCUMENTACION_TECNICA/`: arquitectura, seguridad, despliegue y evaluación de 10 casos.
- `docs/`: **solo** la página aislada del lector para GitHub Pages. Nunca publicar la raíz del repositorio.

## Flujo de pruebas
1. Publicar solamente el contenido de `docs` si el entorno lo permite; en GitHub Pages la URL puede quedar públicamente accesible aun cuando el repo sea privado.
2. Abrir `docs/index.html` desde el sitio web publicado, no directamente desde `file://` (los módulos JS requieren HTTP/S).
3. Descargar localmente los archivos de `COMPROBANTES_FICTICIOS/` desde el repo privado.
4. Cargar una factura o remito: **Elegir comprobante** → **Leer automáticamente** → revisar y corregir → exportar.
5. Comparar con `RESULTADOS_ESPERADOS.csv`.

**Importante:** el navegador descarga PDF.js y Tesseract.js cuando los usa; necesita Internet. El código de esta demo no envía deliberadamente los comprobantes a ningún backend, pero las dependencias y privacidad deberán verificarse antes de habilitar documentación real. El lector no crea asientos ni movimientos de stock. No existe lectura automática garantizada para cualquier formato.

**Estado de validación:** motor de interpretación probado sobre textos extraídos de 9 PDF y 1 JPG OCR, 257/257 cotejos en campos evaluados. No se completó la prueba web de extremo a extremo. Consultar `DOCUMENTACION_TECNICA/RESULTADOS_10_PRUEBAS_2026-11-24.md`.
