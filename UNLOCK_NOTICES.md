# Carteles de desbloqueo

La versión de escritorio presenta los descubrimientos en una hoja sencilla. Los dibujos de personajes, puertas, cápsula, caja, flor y mercaderes vienen de los renderizadores del juego. Los títulos y las explicaciones caben en una o dos frases. Las nuevas entradas del manual conservan el aviso lateral, sin detener la partida.

Los carteles esperan a que terminen los combates, conversaciones, llamadas y escenas. Enter, E, Espacio, Esc o Continuar cierran la hoja. F11 conserva su comportamiento del navegador. El historial y la cola se guardan por partida en `moho.unlock-notices.v1`; un aviso pendiente se conserva al recargar. Las partidas anteriores se inicializan con sus descubrimientos actuales para evitar una avalancha de carteles antiguos.

## Añadir contenido

Registrar una definición antes de conceder la recompensa:

```js
UNLOCK_NOTICES.register('nicasio.recompensa-futura', {
  kind: 'Una recompensa de Nicasio',
  title: 'Nombre del desbloqueo',
  text: 'Qué puede hacer ahora el jugador.',
  art: context => {
    // Renderizar el dibujo original en un espacio lógico de 500 × 230.
  }
});
// Solo cuando la transacción real termine correctamente:
UNLOCK_NOTICES.grant('nicasio.recompensa-futura');
```

La función opcional `when` permite observar una condición persistente. `grant` no modifica ni concede el contenido: anuncia una concesión ya realizada. Repetir el identificador no repite el cartel. Los títulos y textos se insertan como texto, no como HTML. No se conceden avisos en simulaciones.

`UNLOCK_NOTICES.preview(id)` muestra un ejemplo sin desbloquear nada ni cambiar el historial. `dismiss(true)` lo cierra. El catálogo de identificadores está en `UNLOCK_NOTICES.catalog`.

## Archivos y verificación

- `scripts/unlock-notices.js`: cola, condiciones, controles e ilustraciones.
- `scripts/unlock-notices.css`: papel, animación, adaptación de tamaños y aviso del manual.
- El runtime enlazado desde `index.html` añade una sección opcional al exportador/importador y expone `CHARACTER_TREES.transferJarArt`, que reutiliza el frasco original.
- El checkout recuperado contiene la distribución web publicada, no los módulos fuente originales. Se conserva el runtime anterior; el nuevo archivo se identifica por su hash. Al recuperar el proyecto fuente completo, trasladar estas dos extensiones al módulo de progreso y al árbol, y cargar los nuevos scripts antes del runtime.

En este entorno, iniciar un servidor local y ejecutar:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
node tools/test-unlock-notices.cjs
node tools/unlock-capture.cjs
```

Las pruebas comprueban guardado, compatibilidad de copias antiguas, rechazo de registros inválidos, espera durante combate y diálogo, controles, ilustraciones originales, ausencia de spoilers al empezar y adaptación de la hoja. Las capturas se guardan en `captures/`.
