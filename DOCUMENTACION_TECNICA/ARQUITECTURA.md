# Arquitectura provisional — Lector web v1

- Cliente: HTML/CSS/JavaScript estático, ejecutado en el navegador.
- `VERSION_ACTUAL/index.html` = V6 Web (V5 conservada + enlace al lector independiente).
- `VERSION_ACTUAL/lector.html` + `lector.js` = interfaz de lectura y corrección.
- `interpretar.mjs` = parser heurístico de documentos argentinos.
- `docs/` = copia reducida del lector apta para pruebas sin catálogos internos.

## Extracción

1. PDF digital → PDF.js (biblioteca de terceros en CDN) → agrupación de texto por posición.
2. PDF sin capa de texto → rasterización de páginas → Tesseract.js OCR.
3. JPG/PNG/WEBP → Tesseract.js OCR.
4. Texto extraído → parser heurístico → campos editables con alertas.
5. Confirmación local → JSON/CSV descargados por el navegador.

## Limitaciones deliberadas

- No existe backend, autenticación, OCR con modelo IA remoto ni servicio de compras/stock.
- No está conectado al Maestro Central ni al módulo de Insumos.
- La selección de sectores y códigos genéricos es solo orientativa.
- No se guardan archivos ni se envían al repositorio por usar el formulario.
- Dependencias externas: PDF.js versión 3.11.174, Tesseract.js 5.1.1; requieren acceso a Internet y evaluación de seguridad.
- Lectura de hasta 6 páginas por documento en esta prueba; señalar si faltan páginas.
- No se garantiza interpretación de artículos en todos los tickets/remitos ni tablas complejas.

## Integración futura

Una vez validado el lector con 10 comprobantes ficticios de distintos formatos, planificar API del servicio central de documentación y su contrato con Contabilidad. No asociar facturas a stock disponible sin recepción física. Necesita diseño de autenticación, trazabilidad, almacenamiento y control de permisos.
