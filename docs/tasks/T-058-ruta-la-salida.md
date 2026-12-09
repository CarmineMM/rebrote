# [Interfaz] Ruta: el refugio, la salida y el viaje

- **Estado:** Pendiente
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
| RS-01 | ¿Cómo se ve el suelo de afuera ya recorrido? | a) Verde, como el de dentro. b) Como la placa reconquistada | b) Enlaza con el tablero del acto: lo recorrido es placa que las plantas recuperaron; lo que falta, morado | Carmine |
| RS-02 | ¿Qué rótulos? | "El refugio" y "El viaje", u otros | Esos dos, y "Saliendo del refugio" en el cartel de la puerta | Carmine |
| RS-03 | ¿La puerta se ve antes de vencer a Morris? | Sí o no | Sí, cerrada; se abre al vencerlo. Da algo que esperar | Carmine |

## 5. Criterios de aceptación

- [ ] Los brotes 1 a 4 quedan dentro de la valla y el 5 en adelante, fuera.
- [ ] Entre el 4 y el 5 hay una puerta con su cartel, cerrada o abierta según RS-03.
- [ ] Los rótulos de los tramos se leen a 812 × 375 y 568 × 320, y no tapan a ningún jefe.
- [ ] El camino se sigue moviendo con el ratón, la rueda y el teclado como ahora.
- [ ] Qué brotes son de cada tramo sale de un solo sitio (el mismo que use T-054, ES5-02).
- [ ] Textos en español e inglés.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- Mientras el brote 5 está en preparación, el lugar "Próximamente" queda fuera de la valla.
- En la captura del 9 dic 2026 la ruta iba a 16 FPS. Medir antes y después: más adornos no pueden bajarlo.

## 7. Objetivo final con ejemplos

- **Jugador que va por el brote 3:** ve la valla, la puerta cerrada al fondo del jardín y, detrás, el morado.
- **Tras vencer a Morris:** la puerta abierta y el brote 5 al otro lado.

## 8. Cómo probarlo (QA)

1. Abrir la ruta con perfiles en el brote 2, en el 4 y con Morris vencido.
2. Repetir en un móvil en horizontal.
