# Reglas de seguridad de la demostración

- La carpeta `docs/` es la **única candidata** para una publicación web pública.
- No publicar el directorio raíz con GitHub Pages: archivados y catálogo fuente pueden ser internos.
- Un repositorio privado no garantiza que el sitio publicado por GitHub Pages sea privado. Revisar plan, reglas de acceso y opciones disponibles.
- No incorporar documentación real en Git ni en GitHub Issues/PRs.
- Para las primeras pruebas, usar solo documentos 100% ficticios con la leyenda DEMO SIN VALIDEZ FISCAL.
- La aplicación procesa los archivos seleccionados con bibliotecas cargadas desde servidores externos. Aunque el código propio no realiza un POST de archivos, se requiere revisión de dependencias, privacidad, CSP y alojamiento antes de procesar documentación real.
- JSON/CSV exportados se descargan en la PC del usuario. No crear aquí un registro contable real ni stock.
- Si se observa lectura errónea o información incompleta, no validar automáticamente; marcar como pendiente y corregir.
