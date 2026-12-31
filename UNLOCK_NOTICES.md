# Carteles de desbloqueo

La versión de escritorio presenta los descubrimientos en una hoja sencilla. Los dibujos son bocetos originales de personajes, puertas, cápsula, caja, flor y mercaderes: contornos irregulares, trazos repasados y sombreado de lápiz. Conservan sus rasgos reconocibles sin reutilizar sprites ni capturas del juego. La hoja tiene bordes rotos, agujeros, fibras, manchas, dobleces y garabatos relacionados con cada desbloqueo. Los títulos y las explicaciones caben en una o dos frases. Las nuevas entradas del manual conservan el aviso lateral, sin detener la partida.

Los carteles esperan a que terminen los combates, conversaciones, llamadas y escenas. La hoja se despliega y se asienta con una animación breve. Permanece al menos tres segundos visibles; el tiempo con la pestaña oculta no cuenta. Después aparece una flecha y Enter, E, Espacio, Esc o Continuar cierran la hoja. Cada cartel reinicia su propio tiempo mínimo. F11 conserva su comportamiento del navegador. El historial y la cola se guardan por partida en `moho.unlock-notices.v1`; un aviso pendiente se conserva al recargar. Las partidas anteriores se inicializan con sus descubrimientos actuales para evitar una avalancha de carteles antiguos.

## Añadir contenido

Registrar una definición antes de conceder la recompensa:

```js
UNLOCK_NOTICES.register('nicasio.recompensa-futura', {
  kind: 'Una recompensa de Nicasio',
  title: 'Nombre del desbloqueo',
  text: 'Qué puede hacer ahora el jugador.',
  art: context => {
    // Dibujar un boceto en un espacio lógico de 500 × 230.
  }
});
// Solo cuando la transacción real termine correctamente:
UNLOCK_NOTICES.grant('nicasio.recompensa-futura');
```

La función opcional `when` permite observar una condición persistente. `grant` no modifica ni concede el contenido: anuncia una concesión ya realizada. Repetir el identificador no repite el cartel. Los títulos y textos se insertan como texto, no como HTML. No se conceden avisos en simulaciones.

`UNLOCK_NOTICES.preview(id)` muestra un ejemplo sin desbloquear nada ni cambiar el historial. `dismiss(true)` permite cerrar los ejemplos inmediatamente; los avisos reales conservan siempre el mínimo de tres segundos. El catálogo de identificadores está en `UNLOCK_NOTICES.catalog`.

## Archivos y verificación

- `scripts/unlock-sketches.js`: bocetos originales y dibujos de los márgenes.
- `scripts/unlock-notices.js`: cola, condiciones, controles y composición de la hoja.
- `scripts/unlock-notices.css`: papel, animación, adaptación de tamaños y aviso del manual.
- El runtime enlazado desde `index.html` añade una sección opcional al exportador/importador.
- El checkout recuperado contiene la distribución web publicada, no los módulos fuente originales. Se conserva el runtime anterior; el nuevo archivo se identifica por su hash. Al recuperar el proyecto fuente completo, trasladar la extensión de guardado al módulo de progreso, y cargar los nuevos scripts antes del runtime.

En este entorno, iniciar un servidor local y ejecutar:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
node tools/test-unlock-notices.cjs
node tools/unlock-capture.cjs
```

Las pruebas comprueban guardado, compatibilidad de copias antiguas, rechazo de registros inválidos, espera durante combate y diálogo, controles, bocetos independientes de los sprites, decoraciones temáticas, ausencia de spoilers al empezar y adaptación de la hoja. Las capturas se guardan en `captures/`.

## Ilustraciones para revisar

`ilustraciones/index.html` reúne las 16 ilustraciones. Cada dibujo se entrega en SVG y PNG transparente de 720 × 480; `todas-las-ilustraciones.png` reúne todos los dibujos en una lámina. La muestra `aparicion-del-cartel.webm` se graba desde el juego y no incluye audio. El archivo `ilustraciones-desbloqueos.zip` reúne todos los materiales.

Para regenerarlos: `node tools/export-unlock-gallery.cjs`, `node tools/record-unlock-entry.cjs` y `python3 tools/package-unlock-gallery.py`. El vídeo utiliza FFmpeg. Los comandos de prueba y captura aceptan `MOHO_TEST_URL` si el servidor local usa otro puerto.
