# Pruebas en pantalla sin GPU

Cómo ver el juego y sacar capturas en el equipo de desarrollo, una máquina virtual sin GPU (T-059). Todo con `scripts/pantalla/captura.ts`, que abre un Chromium sin ventana y lo maneja por el protocolo de DevTools.

## Lo que vale y lo que no

- **Sirve para:** comprobar que algo sale, sus textos y sus clases, capturas del HUD y del tablero, y comparar el arte de antes y de después.
- **No sirve para:** los fps ni nada de rendimiento. El render es por software (unos 3 a 15 fps). Lo que pide GPU de verdad (rendimiento en Medio o Ultra, una partida entera) lo prueba Carmine, o se mide en su portátil (abajo, "Rendimiento con GPU").
- **Para ver si algo cuesta en JavaScript,** se compara `ScriptDuration` de `Performance.getMetrics` con y sin carga.

## Arrancar

1. El servidor de desarrollo en el puerto 5199 (el 5173 lo ocupa otra aplicación del equipo): `npx vite --port 5199 --strictPort --host 127.0.0.1`. O pasar `--arrancar` al script, que lo arranca y lo para.
2. Chromium: el script usa el de Playwright más nuevo de `~/.cache/ms-playwright/` o el que diga `CHROME`. Si no hay, `npx playwright install chromium`.
3. Una captura de la portada: `node scripts/pantalla/captura.ts --limpiar --salida /ruta/portada.png`.

El script se ejecuta desde la raíz del repo con el `node` del equipo, que corre TypeScript sin compilar (como `npm run audio`). La carpeta de `--salida` tiene que existir. La captura se hace pasada la pantalla de carga y la `--espera`.

## Opciones del script

| Opción | Qué hace | Por defecto |
|---|---|---|
| `--url /?brote=2` | La página, sobre `--base` | `/` |
| `--base http://127.0.0.1:5198` | Otro servidor (por ejemplo, una copia del repo de antes, para comparar) | `http://127.0.0.1:5199` |
| `--tam 812x375` | Tamaño de la ventana | `1600x900` |
| `--calidad low` | Nivel gráfico fijo. En Automático el juego baja de nivel por los pocos fps y recrea la escena a mitad de prueba | `medium` |
| `--idioma en` | Idioma | `es` |
| `--limpiar` | Borra todo lo guardado antes (partida, perfiles, tours vistos): "Nueva partida" no pide confirmar | No |
| `--antes "..."` o `--antes-archivo f.js` | Cuerpo de una función asíncrona que se ejecuta en el origen del juego antes de cargarlo, con los ajustes ya puestos (T-075): para dejar guardado un progreso o una partida, con `localStorage` o con los módulos del juego (`await import('/src/game/progress.ts')`) | Nada |
| `--espera 8000` | Ms que espera tras irse la pantalla de carga | `4000` |
| `--eval "..."` o `--eval-archivo f.js` | Cuerpo de una función asíncrona que se ejecuta en la página; lo que devuelve sale en JSON | Nada |
| `--despues "..."` o `--despues-archivo f.js` | Si el `--eval` devuelve `clic: { x, y }` (o `doble: true`), el script hace ese clic de verdad y luego ejecuta esto | Nada |
| `--salida f.png` | Guarda la captura de la pantalla entera, HUD incluido | Sin captura |

## Recetas

- **Entrar al tablero.** En el `--eval`, pulsar "Nueva partida" buscando el botón por su texto; con `--limpiar` no pide confirmar. Después, "Saltar" en el tour de la ronda 1, o tapa el tablero.
- **Llegar al Invernadero o al Refugio sin jugar (T-076).** En el `--antes`, con los módulos del juego: un progreso con todos los brotes vencidos (`OUTBREAKS` de `/src/game/config/balance.ts`), todas las viñetas vistas (las de `ScriptedStoryId` en `src/ui/story/stories.ts` y `lore:<brote>` de cada brote) y el Refugio que se quiera (`openRefuge()` de `/src/game/core/refuge.ts` con lo que se cambie encima), escrito con `encodeProgress` en `profiles.store()` bajo `PROGRESS_KEY`; además, `writeGreenhouseSeen({ grew: true, visited: ['workshop', 'refuge'] })` y `markBetaSeen(<último brote>)`, o saldrán el aviso de que ha crecido y el de beta. En el `--eval`, pulsar "Al Invernadero" y luego `.plan-spot.is-refuge` (o el sitio que sea), y esperar unos 3 s a que llegue la cámara. Para la victoria, entrar a un brote desde la ruta, cobrar a mano una partida ganada con `playerProgress.settleMatch(partida, () => azar)` y mandar su cobro con `EventBus.emit(GameEvents.matchWon, { seeds: { payout, balance, gears } })`.
- **Llegar a la escena sin tocar el código.** Los módulos de la página son los mismos que usa el juego: `const m = await import('/src/game/scenes/BoardScene.ts')` y se envuelve `m.BoardScene.prototype.update` para guardar `this` en `window`. Desde ahí, `scene.snapshot()` da la partida y se pueden llamar sus métodos. Lo mismo con `EventBus` (`/src/game/EventBus.ts`) para escuchar lo que la escena manda al HUD.
- **El tiempo.** Por debajo de 5 fps Phaser deja el paso en 16 ms: la simulación y los tweens van a cámara lenta aunque el reloj de la página avance en tiempo real. Para reglas con tiempo (mordiscos, disparos), mejor avanzar la partida a mano que esperar. Los enemigos tardan en salir del suelo y las minas en contar: si falta algo en una captura temprana, esperar 10 o 15 s antes de darlo por fallo.
- **Clics en el lienzo.** Phaser no atiende eventos creados desde la página (`dispatchEvent`): hay que devolver `clic: { x, y }` y que lo haga el script. Para el doble clic de la ficha, `clic: { x, y, doble: true }`: el script manda los cinco eventos seguidos, sin esperar entre ellos (esperando, llegan demasiado separados para la escena).
- **Teclas.** Phaser solo ve una tecla (la N de saltar ronda, la P...) si el evento lleva `windowsVirtualKeyCode`. Antes, un clic en el lienzo para darle el foco. Enter sin `text` no pulsa el botón con el foco; para aceptar un aviso, Esc. No mandar Esc de más: abre la pausa.
- **El arte tal cual.** Las capturas del lienzo salen a veces con trozos sin pintar que cambian de un fotograma a otro (o una nube donde iba un gusano): sacar dos o tres. Para ver una textura sin el render, leerla: `scene.textures.get(clave).getSourceImage().toDataURL()`. Para comparar todas, `registerTextures` acepta una escena falsa con `textures.exists`, `createCanvas`, `get`, `getTextureKeys` y `remove` hechos con `<canvas>` (los canvas, con `createElementNS` del espacio de nombres de HTML si la página no es HTML).
- **Textos cortos** ("¡Ronda N superada!", semillas): la captura va por detrás del estado. Buscar el texto en `scene.children.list`, congelar con `scene.tweens.pauseAll()` y `scene.time.paused = true`, ponerle escala y alfa 1 y capturar.
- **Pestaña oculta:** `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))` y luego `delete document.hidden`.
- **Relojes de React con `requestAnimationFrame`** (viñetas, comentarios): limitan el paso a 100 ms por fotograma, así que a pocos fps van más lentos que el reloj real.
- **Galerías.** `/proposals/jefes.html` expone `window.__bossLab` (el juego): con `getScene('blab-looks').textures` se saca una hoja de contacto del arte. La de cinemáticas se recorta al marco `.cin-frame`; sus recortes de la escena tardan unos segundos. Una captura cada vez: varios Chromium a la vez saturan la máquina y salen en negro.
- **Editar un archivo de la escena** hace que Vite recargue la página: hay que repetir la preparación de la prueba.

## Rendimiento con GPU (T-060)

En el portátil de Carmine sí hay GPU: una NVIDIA RTX 4060 (el equipo de referencia) y la gráfica integrada Intel UHD (el equipo modesto). `scripts/pantalla/rendimiento.ts` abre un Chrome sin ventana sobre una de las dos (`--gpu nvidia` o `--gpu intel`), pasa la prueba de rendimiento (`/tests/rendimiento.html`, `desarrollo.md`) y escribe su tabla. Con `--sin-vsync` la RTX pinta sin tope y se ve cuánto le sobra por encima de 60 fps.

- **Una medida cada vez.** Dos Chrome a la vez se quitan GPU el uno al otro, y la Intel comparte memoria con la CPU: nada pesado en paralelo (tests, build, otra prueba). Si se corta una pasada con Ctrl+C, el script cierra su Chrome; antes de fiarse de una tabla rara, `pgrep -af rebrote-rendimiento` no debe dar nada.
- **Editar el código recarga la prueba.** Vite recarga la página al guardar un archivo que usa. Para medir mientras se programa, se mide una copia del repo servida en otro puerto (`--base http://127.0.0.1:5196`).
- **Comparar, siempre intercalado.** El ruido entre dos tablas medidas en momentos distintos (otros programas del equipo, la temperatura) es mayor que muchas mejoras. Con `--comparar` la prueba alterna base y cambio en cada pasada, y la tabla dice si la diferencia pasa el ruido.
- **Qué cuesta fuera del JavaScript.** `--perfil` da el tiempo por función de la CPU y `--traza` el de pintar, rasterizar, componer y esperar a la GPU, por hilo. `--exp` acota lo que puede ganar un cambio sin tocar el juego: `nohud` quita el HUD, `quieto` (o `quieto=.boss-bar`) para sus animaciones y transiciones, `sinanim` y `sintrans` solo unas u otras, `units1` fuerza una textura por lote (cada cambio de textura es otra llamada de dibujo) y `nearest` lee las texturas sin suavizar.
- **El arte, igual.** `--texturas` guarda la huella de cada textura al acabar; dos versiones con las mismas huellas pintan lo mismo.
