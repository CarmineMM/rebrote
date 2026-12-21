# ADR-0031: Engranajes, la segunda moneda permanente

- **Estado:** Aceptada
- **Fecha:** 2026-12-15
- **Modifica:** ADR-0014 (el progreso permanente lleva otra moneda y las mejoras del Taller), ADR-0010 (la partida guardada lleva las mejoras con las que empezó) y ADR-0030 (los artilugios se mejoran, sin subir de nivel)

## Contexto

Carmine quiere mejorar los artilugios de Ada con algo propio, aparte de lo que fabrica Patty (T-073, diseño en `docs/specs/10-taller-y-refugio.md`, "Parte 1"). La ballesta (T-064) no se infunde, no se fusiona ni sube de nivel (ADR-0030), y tendrá dos mejoras sueltas: la cuerda (recarga) y el virote (daño), de 5 pasos cada una. Es la primera pieza del segundo enganche del juego: el Refugio (T-075 a T-077) producirá y gastará la misma moneda.

Lo que condiciona:
- Lo que el jugador se lleva de una partida son semillas (T-020): se cobran al acabar, una sola vez aunque la partida se recree (`SeedPayout`, `src/game/core/seeds.ts`), y se gastan en el Laboratorio de Patty.
- El progreso permanente es `Progress` (ADR-0014, `src/game/progress.ts`), dentro del perfil del jugador (regla 13), sin migraciones mientras el juego esté en desarrollo (regla 11).
- El modelo de algo comprado que entra en la partida es el nivel base de la disparadora (T-023): reglas puras con su cartera, y se copia a la partida al empezarla.
- Todo lo que tiene nivel da premio cada 5 niveles (regla 14).

## Opciones

### Con qué se pagan las mejoras

| Opción | A favor | En contra |
|---|---|---|
| Semillas, en el Laboratorio | Nada nuevo que aprender ni guardar | Compite con los inventos y el vivero por la misma bolsa; Ada no tendría nada suyo y el Refugio no tendría qué producir |
| Una moneda propia, los engranajes | Su ritmo, sus precios y su sitio (el Taller de Ada), sin tocar la economía de las semillas; el Refugio la producirá después | Una tercera moneda en pantalla (con las monedas de la partida y las semillas): necesita su icono y su color |

### Qué son la cuerda y el virote

| Opción | A favor | En contra |
|---|---|---|
| Niveles de la ballesta | Ya hay medallita, curva y premio cada 5 | Regla 14: premio a los 5, y la ballesta "sube de nivel" con otro nombre; dos ejes no caben en un solo nivel |
| Mejoras sueltas, en pasos | Dos decisiones independientes, con nombre propio y su detalle en el dibujo; sin premio ni medallita | Una palabra más ("paso") que no puede confundirse con el nivel |

## Decisión

Una moneda propia, los engranajes, y mejoras en pasos que no son niveles. Decidido por Carmine el 15 dic 2026 (EN-01 a EN-09).

- **De dónde salen:** de ganar brotes, desde la primera victoria contra Melissa, que abre el Taller de Ada (EN-06). Cada brote tiene su tope (10 más 3 por cada brote anterior); la primera victoria lo da entero y repetir, un 20 % (hacia abajo, mínimo 1). Perder no da nada y no hay azar (EN-02). Las reglas están en `src/game/core/gears.ts` y los números en `GEARS` (`src/game/config/balance/workshop.ts`).
- **Se cobran con las semillas:** van en el cobro de la partida (`SeedPayout.gears`), así que una partida acabada que se recrea no paga otra vez. `ProgressKeeper.settleMatch` mira si el Taller ya estaba abierto y lo apunta todo en una sola escritura.
- **Se guardan** en el progreso del jugador (`Progress.gears`, con tope `GEARS.maxBalance`) junto a los pasos comprados (`Progress.upgrades`). `PROGRESS_VERSION` 7: lo guardado antes se descarta.
- **Se gastan en el Taller de Ada,** una pestaña junto al Laboratorio de Patty en el Invernadero (hasta el Invernadero nuevo, T-074). Hoy, en las dos mejoras de la ballesta (`src/game/core/workshop.ts`, `WORKSHOP` en `balance`): 15, 30, 50, 80 y 120 engranajes cada paso.
- **Al jugador se le cuentan en niveles** (0.30.19, Carmine, 21 dic 2026: "Cuerda 2 de 5" parecía decir que tenía varias cuerdas), del 1, sin mejorar, al 6, sin medallita ni premio cada 5 niveles. Hasta entonces, en pasos (EN-08), como siguen en el código. Nunca se le dice "comprar" ni "tienda": es "Mejorar".
- **Entran en la partida al empezarla (EN-09),** como el nivel base: `MatchState.upgrades` (`SAVE_VERSION` 20). Lo que dan lo calcula el artilugio (`crossbowStats`, `src/game/core/gadgets.ts`), y la ballesta los enseña en su dibujo (EN-07).

## Consecuencias

- Un artilugio nuevo trae sus mejoras añadiéndolas a `UPGRADE_GADGET` (`workshop.ts`), sus pasos a `WORKSHOP` y lo que dan en su función de números; el Taller las enseña solas.
- El Refugio (T-075 a T-077) producirá engranajes y pagará sus puestos con ellos: solo añade fuentes y gastos, la moneda ya está.
- Tres monedas a la vez: la de la partida (disco dorado), las semillas (pardas con brote verde) y los engranajes (rueda dentada de acero azulado, `GearIcon`). Cada una con su icono y su color en la victoria y en el Invernadero.
- Con todo comprado, la ballesta iguala a una disparadora de nivel 10 contra un enemigo y la dobla con la fila llena: muy fuerte mientras las plantas sigan topadas en el nivel 5. Lo que la frena es el precio; la simulación lo anota en `10-taller-y-refugio.md`.

## Cuándo se revisa

Cuando las plantas suban al nivel 10, cuando el Refugio empiece a producir engranajes o si los engranajes se gastan en algo que no sea un artilugio.
