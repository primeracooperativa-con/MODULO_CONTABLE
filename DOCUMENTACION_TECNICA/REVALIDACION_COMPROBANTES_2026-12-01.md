# Correccion funcional - Revalidacion de comprobantes importados

Fecha: 2026-12-01
Rama: `fix/revalidacion-lectura-comprobantes-20261201`
Estado: candidato tecnico, pendiente de ejecucion de pruebas en GitHub Actions y revision funcional.

## Base y preservacion

- Base: `main` en `f18edc95ff02fac64e7114f5c6380d4dcb44b395`.
- Se archivo la V0.2 anterior sin modificaciones en `HISTORIAL DE VERSIONES/DEMO_CONTABLE_V0.2_Antes_Revalidacion_2026-12-01/index.html`.
- Se modifico solamente `VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html` para incorporar la correccion que ya estaba en la demo publica.
- No se modificaron lector.js, interpretar_v10.mjs, la V0.1, comprobantes ficticios ni otros modulos.

## Comportamiento corregido

Al importar un JSON del lector que coincide con un comprobante ya existente por tipo, numero y proveedor:

1. Se conserva el ID del comprobante existente.
2. Se conserva su operacion vinculada.
3. Se conserva el sector existente cuando el lector no trae un sector identificable.
4. Si el estado era Validado o Vinculado y cambia la fecha, el importe o la moneda, el estado vuelve a Por revisar.
5. Si los datos principales no cambiaron, se conserva Validado o Vinculado.
6. Si el comprobante ya tiene readerData, la segunda importacion se rechaza para evitar duplicacion.

La correccion adicional elimina un caso limite: un cambio de moneda debe activar revalidacion aun cuando el importe anterior estuviera vacio.

## Pruebas

Se agrego `DOCUMENTACION_TECNICA/pruebas/revalidacion_lectura.test.mjs` con siete casos:
- sin cambios, mantiene estado;
- cambio de fecha;
- cambio de importe;
- cambio de moneda con importe informado;
- cambio de moneda con importe previo vacio;
- estado Por revisar;
- estado Vinculado.

Se agrego workflow `.github/workflows/revalidacion-lectura.yml` para ejecutar estos tests en la rama de trabajo y futuros PR hacia main.

**Pendiente:** al momento de este informe no se ha obtenido un run verificable de GitHub Actions para esta rama. Por lo tanto, las pruebas estan definidas, pero no se declara aun que hayan pasado en CI ni que la interfaz se haya probado en navegador.

## Limites

- No se fusiono la rama.
- `main` permanece en el commit base indicado.
- La demo sigue siendo local al navegador y no productiva; esta correccion no crea backend, asientos, pagos ni movimientos de stock.
- No se sincronizo automaticamente el repositorio publico. La publicacion requiere revision del cambio privado y una decision separada.
