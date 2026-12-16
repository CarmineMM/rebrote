# [Tropas] El Brick: un escudo con patas, y las tropas que se ponen a cubierto

- **Estado:** Completada (16 dic 2026, 0.26.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-078
- **Bloquea a:** T-080 (la guardia del jefe son Bricks)
- **Origen:** petición de Carmine del 15 dic 2026; diseño en `docs/specs/11-brote-7-chernobyl.md` ("El Brick")

## 1. Contexto

Carmine quiere una tropa nueva, la primera desde el brote 3: muy lenta, con escudo, con muchísima vida y poco daño, que le dé uso a la ballesta. Ya hay una que ataca de lejos y otras que se esconden; falta la de hiperresistencia. Sola no asustaría: su peligro es lo que tapa. Por eso llega con una regla nueva: las demás tropas se ponen a cubierto detrás de ella.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- Las tropas son las claves de `ENEMIES` (`src/game/config/balance/enemies.ts`; `EnemyKind`, `src/game/core/combat.ts:21`). El tanque de hoy es el acorazado: 400 de vida, 0,16 casillas/s y 50 de mordisco por segundo, en el nivel 1.
- Una semilla le da al primer enemigo que encuentra en su carril (`firstInPath`, `combat.ts:1488`). El virote le da entero al primero y un tercio a los 3 siguientes (`boltPierces`, `src/game/core/gadgets.ts`).
- Hoy cada tropa camina a su paso: no se ve en `combat.ts` ninguna regla que haga que una espere detrás de otra (confirmarlo al empezar).
- Ningún enemigo recibe menos daño según de dónde venga: todo el daño resta igual de su vida.
- `combat.ts` está en su tope de tamaño (1495 líneas, `SIZE_LIMITS` en `src/architecture/sizes.ts`): lo nuevo va en un archivo propio.
- Una tropa nueva sale sola en el catálogo en cuanto está en el guion de un brote (regla 16). Su aspecto se propone en `/proposals/bichos.html`.
- Un nombre conocido en inglés se queda en inglés también en español (Copycat, Lurker, Skipper; `docs/guias/idiomas.md`).

## 2. Objetivos

- **El Brick:** lentísimo, durísimo y con un escudo delante que para la mitad del daño de las semillas.
- **Ponerse a cubierto:** las tropas que lo alcanzan caminan detrás de él, y se forma la columna.
- **Que la ballesta haga falta de verdad,** sin ser la única respuesta: también valen el fuego, las minas y la granada.
- **Que se entienda sin leer:** el escudo se ve, las semillas rebotan y el virote pasa.

## 3. Alcance

**Incluye:** el Brick en `ENEMIES` con sus reglas en `core` y sus tests; la regla de ponerse a cubierto; su aspecto (tres propuestas), sus animaciones, su ficha y sus sonidos; su sitio en el guion del brote 7 (rondas 1 a 7); el aviso de tropa nueva y lo que dicen Patty y Ada; el bot de la simulación; `mecanicas/enemigos.md` y `11-brote-7-chernobyl.md` al día.

**No incluye:** el jefe y su guardia (T-080); que el escudo se rompa o se pueda quitar; otras tropas nuevas.

## 4. Decisiones pendientes

Cerrado por Carmine el 15 dic 2026: la tropa (lenta, con escudo, mucha vida y poco daño) y el Brick como se le propuso: unos 1000 de vida, la mitad de la velocidad del acorazado, mordisco de 20 y un escudo delante que deja pasar la mitad del daño de las semillas y que el virote, la quemadura y las explosiones ignoran.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| BK-01 | ¿Se llama Brick? | a) Brick (por "dejar algo hecho un ladrillo", que es lo que hacía el virus); b) Bulwark; c) otro | a) | Carmine |
| BK-02 | Aspecto | Tres propuestas en `/proposals/bichos.html`: a) una cochinilla gorda que empuja una plancha de hierro remachada; b) un escarabajo que carga una tapa de alcantarilla oxidada; c) un bicho con caparazón de chapa que avanza de frente, como un ariete. Ninguno es un gusano | Elegir en la galería | Carmine |
| BK-03 | ¿Quién se pone a cubierto? | a) Toda tropa que camina y lo alcanza en su carril (los Copycat y los que vengan); el Skipper le salta por encima y los jefes no; b) solo algunas | a) | Carmine |
| BK-04 | ¿Qué hace la tropa a cubierto cuando el Brick se para a morder? | a) Se para detrás; la que escupe sigue escupiendo por encima; la que muerde espera; b) lo adelanta | a): es lo que hace peligrosa a la columna | Carmine |
| BK-05 | ¿Qué ignora el escudo? | a) El virote, la quemadura, las minas, la granada y el frenado del hielo; solo para la mitad del daño del golpe de la semilla. b) También reduce las explosiones | a) | Carmine |
| BK-06 | ¿Y los versos, los ocultos y demás reglas viejas? | Propuesta: el Brick no se oculta, no salta y no deja copia; la sobrecarga de Morris lo acelera como a los demás si se rejuega con Bricks (no pasa: solo sale en su brote) | La propuesta | Carmine |

Cerradas por Carmine el 16 dic 2026 con la recomendación: BK-01 y BK-03 a BK-06. Ese mismo día decidió también que desde el brote 7 ninguna tropa baja del nivel 8, el Brick tampoco (B7-04 lo ponía del 4 al 7), y que las de al azar llegan al 10 (`from8to10`). BK-02 sigue abierta: las tres propuestas están en la galería y el juego lleva la A (la cochinilla con plancha, `BRICK_DESIGN` en `src/game/view/brickArt.ts`) hasta que Carmine elija; cambiarla es una línea.

## 5. Criterios de aceptación

### El Brick

- [x] Tiene los números de la spec 11 (1000 de vida, 0,08 casillas/s, 20 de mordisco, 40 monedas), PROVISIONAL, en `balance`.
- [x] Una semilla le quita la mitad de su daño. El efecto de la semilla (quemar o frenar) se le aplica entero.
- [x] El virote, la quemadura, la mina, la granada y el muro de hielo le afectan como a cualquier otra tropa (BK-05).
- [x] Muerde lo sembrado como las demás, despacio.
- [x] Sale en las rondas 1 a 7 del brote 7 con los niveles de B7-04 (T-078): solo en la 1, y desde la 2 con tropas que salen justo después por su carril.

### Ponerse a cubierto

- [x] Una tropa que camina y alcanza a un Brick en su carril se queda detrás de él, a su paso, sin adelantarlo (BK-03).
- [x] Detrás de un Brick caben varias, en fila; las semillas le dan siempre al Brick mientras vaya delante.
- [x] El virote le da entero al Brick y un tercio a cada una de las 3 siguientes.
- [x] Si el Brick cae, las que iban a cubierto siguen a su paso de siempre.
- [x] Con el Brick parado mordiendo, las de detrás se paran; el escupidor escupe por encima (BK-04).
- [x] El Skipper no se pone a cubierto: salta.
- [x] En un brote sin Bricks no cambia nada: los brotes 1 a 6 dan lo mismo en `npm run sim`.

### Se ve, se oye y se cuenta

- [x] Tres propuestas en `/proposals/bichos.html` (BK-02) y la elegida en el juego, con el color de su brote. Camina pesado, el escudo se ve desde lejos y se abolla con el daño. *(Pestañas "Brick" y "Brick en el tablero". Mientras Carmine no elija, el juego lleva la A. Es de Hierro de nacimiento: en su brote no lleva variante.)*
- [x] La semilla que le da al escudo rebota con un destello y suena a chapa; el número de daño sale a la mitad. El virote lo atraviesa con su destello de siempre. *(El juego no pinta números de daño: sube un "½" sobre el escudo.)*
- [x] La tropa a cubierto se ve agachada detrás.
- [x] Sonidos nuevos con alternativas (regla 10): sus pasos, la semilla en el escudo y su caída.
- [x] Su ficha: vida, "Escudo: las semillas le hacen la mitad", "Las demás tropas se ponen a cubierto detrás" y con qué se le responde.
- [x] La primera vez que sale, el aviso de tropa nueva de siempre, y los comentarios de Patty (ronda 1) y Ada (ronda 3) de la spec 11.

### Calidad

- [x] Reglas en un archivo nuevo de `core` (no en `combat.ts`), puras y con test: el escudo con cada tipo de daño, la fila, el Brick que cae y el que se para.
- [x] Si cambia `MatchState`, sube `SAVE_VERSION` (regla 8). *(No cambia: quién va a cubierto se deduce de las posiciones, `coveredIds`.)*
- [x] Simulación del brote 7 sin jefe, con y sin ballestas, con nivel base 1, 3 y 5: duración de cada ronda y victorias, anotadas en la spec 11. Ninguna ronda pasa de 4 minutos. *(Con los niveles de B7-04, la más larga, 144 s, y con nivel base 3 se gana 3 de 10. Después Carmine subió las tropas del brote 7 en adelante al 8 como mínimo, el Brick incluido, y al 10 como máximo: la más larga, 155 s, y con nivel base 5 se gana 1 de 10. Queda anotado en la spec 11 para que decida.)*
- [x] El bot sabe responder a una columna (ballesta en ese carril o fuego).
- [x] Textos en español e inglés (regla 6); `mecanicas/enemigos.md` al día.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: una unidad nueva que cambia el modo de juego, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Dos Bricks en el mismo carril:** el de detrás se pone a cubierto del primero.
- **Tropa más lenta que el Brick** (frenada por hielo): se queda atrás y lo alcanza luego.
- **Copia de un Copycat que nace a cubierto:** nace detrás, a cubierto.
- **Enemigo oculto a cubierto** (si algún día coinciden): sigue oculto; el virote en vuelo le da.
- **Granada sobre la columna:** les da a todos, sin escudo que valga.
- **Tope de enemigos (`CROWD`):** las columnas tienen a mucha tropa viva mucho rato; comprobar que el tope no deja rondas sin acabar.
- **Riesgo de rondas eternas:** un Brick tarda 2 minutos en cruzar. Si pasa de lo que dice el criterio, se le baja la vida antes que subirle la velocidad.
- **Riesgo de que sea solo un saco de vida:** la simulación tiene que mostrar que con ballestas o fuego la ronda dura claramente menos.

## 7. Objetivo final con ejemplos

- **Semilla de 34 de daño contra un Brick:** le quita 17, y si era de fuego, lo quema entero.
- **Virote de 50 contra un Brick con dos Copycat detrás:** 50 al Brick y 17 a cada Copycat.
- **Brick de nivel 6 (2755 de vida):** una disparadora de nivel 5 con 3 cañones tarda algo más de un minuto; con una ballesta al lado, bastante menos, y además caen los de detrás.
- **Error a evitar:** que un Copycat a cubierto adelante al Brick en cuanto este se para a morder.

## 8. Cómo probarlo (QA)

1. `?brote=7`, ronda 1: ver llegar al primer Brick y disparar semillas: rebotan y quitan la mitad.
2. Ronda 2: ver a los Copycat ponerse a cubierto y montar una ballesta en ese carril.
3. Tirar una granada a la columna.
4. Rejugar el brote 4 en desarrollo: nada cambia.
5. Ver al Brick y su ficha en `/catalog/tropas.html` y en el móvil pequeño.
