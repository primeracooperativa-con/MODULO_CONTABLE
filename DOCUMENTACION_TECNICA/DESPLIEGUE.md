# Despliegue — GitHub

## Paso que debe realizar el usuario (sin instalar nada)

Crear `MODULO_CONTABLE` en https://github.com/new bajo `primeracooperativa-con`, con visibilidad **Private**, de ser posible sin README inicial. Enviar el enlace de la carpeta creada para que se puedan cargar los archivos mediante la conexión existente de GitHub.

## Después de la carga

1. Revisar que `main` contenga `VERSION_ACTUAL`, `HISTORIAL DE VERSIONES`, `DOCUMENTACION_TECNICA`, `COMPROBANTES_FICTICIOS` y `docs`.
2. Para publicación pública controlada del lector **sintético solamente**, si el plan lo permite, ir a **Settings → Pages → Build and deployment → Deploy from a branch → main → /docs → Save**.
3. La dirección de Pages suele adoptar el formato `https://<organizacion>.github.io/MODULO_CONTABLE/`, pero hay que verificarla en GitHub; no presuponer su activación.
4. Si Pages en repositorio privado no está disponible, detener el despliegue y evaluar hosting con acceso autorizado. No cambiar visibilidad a Public sin aprobación.
5. No publicar la carpeta raíz ni `VERSION_ACTUAL` completa sin un inventario y autorización de datos internos.

## Control de calidad antes de uso

- Cargar uno o varios PDFs sintéticos.
- Verificar proveedor/fecha/número/renglones/cantidades/precios/IVA/total en pantalla.
- Corregir al menos dos campos y comprobar CSV/JSON.
- Probar un ticket sin CUIT, un remito sin precios y un PDF escaneado.
- Probar con documento ilegible: el lector debe mostrar advertencias, no inventar valores.
