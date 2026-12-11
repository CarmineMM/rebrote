# [Interfaz] Ruta: el refugio, la salida y el viaje

- **Estado:** Completada (11 dic 2026, 0.18.2)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-053
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 9 dic 2026

## 1. Contexto

Carmine quiere que la ruta de brotes marque la salida del refugio: los cuatro primeros jefes son los de dentro y, desde el quinto, los de afuera.

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- La ruta es un camino de izquierda a derecha con un lugar por brote, el siguiente "Próximamente" y el destino final a lo lejos (`routeStops`, `src/game/core/route.ts`; `RouteMap`, `src/ui/RouteMap.tsx`).
- El suelo del mapa va sano hasta donde llegó el jugador y corrupto después (`RouteGround`, `RouteMap.tsx:210`): verde y morado, sin nada que separe los brotes por tramos.
- Carmine reservó la palabra "mundo" para el futuro: lo que se agrupa son tramos o actos.

## 2. Objetivos

- Ver de un vistazo dónde acaba el refugio y empieza el viaje.
- Que los brotes de afuera se vean distintos de los de dentro.

## 3. Alcance

**Incluye:** el tramo "El refugio" (brotes 1 a 4) dentro de una valla de jardín; la puerta del refugio abierta entre el 4 y el 5, con un cartel "Saliendo del refugio"; el tramo "El viaje" desde el 5, con el paisaje de afuera; textos en los dos idiomas.

**No incluye:** el escenario del tablero (T-054); otros actos.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| RS-01 | ¿Cómo se ve el suelo de afuera ya recorrido? | a) Verde, como el de dentro. b) Como la placa reconquistada | **Cerrada (11 dic 2026): b), la recomendación.** Enlaza con el tablero del acto: lo recorrido es placa que las plantas recuperaron; lo que falta, morado | Carmine |
| RS-02 | ¿Qué rótulos? | "El refugio" y "El viaje", u otros | **Cerrada (11 dic 2026): la recomendación.** Esos dos, y "Saliendo del refugio" en el cartel de la puerta (en inglés, "The refuge", "The journey" y "Leaving the refuge") | Carmine |
| RS-03 | ¿La puerta se ve antes de vencer a Morris? | Sí o no | **Cerrada (11 dic 2026): sí, la recomendación.** Cerrada y con candado; se abre al vencerlo. Da algo que esperar | Carmine |

## 5. Criterios de aceptación

- [x] Los brotes 1 a 4 quedan dentro de la valla y el 5 en adelante, fuera.
- [x] Entre el 4 y el 5 hay una puerta con su cartel, cerrada o abierta según RS-03.
- [x] Los rótulos de los tramos se leen a 812 × 375 y 568 × 320, y no tapan a ningún jefe.
- [x] El camino se sigue moviendo con el ratón, la rueda y el teclado como ahora.
- [x] Qué brotes son de cada tramo sale de un solo sitio (el mismo que use T-054, ES5-02).
- [x] Textos en español e inglés.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- Mientras el brote 5 está en preparación, el lugar "Próximamente" queda fuera de la valla.
- En la captura del 9 dic 2026 la ruta iba a 16 FPS. Medir antes y después: más adornos no pueden bajarlo.

## 7. Objetivo final con ejemplos

- **Jugador que va por el brote 3:** ve la valla, la puerta cerrada al fondo del jardín y, detrás, el morado.
- **Tras vencer a Morris:** la puerta abierta y el brote 5 al otro lado.

## 8. Cómo probarlo (QA)

1. Abrir la ruta con perfiles en el brote 2, en el 4 y con Morris vencido.
2. Repetir en un móvil en horizontal.

## 9. Cómo quedó (11 dic 2026, 0.18.2)

- **Regla:** `routeStretches` y `stopAct` (`src/game/core/route.ts`, con test) parten la ruta en tramos con `ACTS`, el mismo sitio que usan el escenario y la música. El lugar "Próximamente" va en el acto del brote que tendrá su número (si aún no existe, en el último) y el destino final, en el último. La puerta de un tramo está abierta si el jugador ya llegó a su acto (`reachedAct`): con Morris vencido, aunque el brote 5 aún no se haya jugado.
- **Colocación:** `layoutRoute` (`src/ui/routeLayout.ts`, con test) da más sitio en cada puerta (`ROUTE_LOOK.gate`) y deja arriba una franja para los rótulos (`ROUTE_LOOK.banner`) que ningún lugar ni su flecha pisan; `fenceX` y `stretchAt` dicen por dónde pasa la valla.
- **Vista:** `src/ui/RouteScenery.tsx` (suelo por tramos, colinas de afuera, valla, puerta y rótulos), con `ACT_LOOK` por acto: un acto nuevo no compila sin su aspecto, su rótulo (`route.acts`) y el cartel de su puerta (`route.gates`).
- **Rendimiento:** medido en la VM sin GPU (render por software, 1600 × 900, perfil con Morris vencido), alternando la misma ruta con los adornos nuevos ocultos y a la vista: antes de la task, de 1,1 a 2,1 fps; después, en seis pares, de 1,1 a 2,9 fps sin ellos (media 2,0) y de 0,8 a 2,9 con ellos (media 1,9). La diferencia cae dentro del ruido del equipo, que en una misma prueba va de menos de 1 a más de 8 fps, y lo que cuesta es el jardín de Phaser de detrás, desenfocado: el tiempo de estilo y de colocación de la ruta no cambia. Todo lo nuevo es SVG quieto, salvo el cartel, que se mece en su propia capa, y las hojas de la puerta, que se abren una vez. Falta medirlo con GPU de verdad (QA).
