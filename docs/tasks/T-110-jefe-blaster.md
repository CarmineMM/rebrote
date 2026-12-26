# [Brote] El jefe del brote 11: Blaster, el duelo de azoteas

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-108 y T-109
- **Bloquea a:** T-114 y T-115
- **Origen:** conversación de diseño del 26 dic 2026; diseño y simulación en `docs/specs/16-brote-11-blaster.md`

## 1. Contexto

Decidido por Carmine (26 dic 2026), la propuesta A: Blaster no baja nunca al jardín. Se asoma a la azotea del carril de la planta más valiosa, apunta 4 s con una línea de luz y, si acierta, la duerme 10 s. Solo se le puede dar mientras se asoma.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- Los jefes están en `BossKind` y `BOSS_KINDS` (`src/game/core/combat.ts:44` y `46`). El catálogo pide su entrada en `BOSS_NUMBERS` y `ENRAGES` (`src/dev/catalog/bosses.tsx:28` y `46`, regla 16).
- **Las plantas solo disparan a quien ya pisa el césped** (`hasTarget` y `onLawn`, `combat.ts:553` y `561`) y sus semillas desaparecen al salir del tablero. En una azotea de verdad, fuera del tablero, nadie le daría.
- Lo que está fuera de alcance pasa por `isOutOfReach` (`combat.ts:500`): ahí está ya Nimda entre puerta y puerta (`isBehindDoor`). Su quemadura se para mientras tanto.
- Los jefes que ni andan ni muerden salen por la misma comprobación de `substep` (`isAtDoor`, `isHalted`).
- La pelea de cada jefe va en su archivo y se guarda con la partida: `doorFight.ts` (Nimda, con sus tropas por turnos) y `rebootFight.ts` (Sasser). Son el patrón.
- Lo que dispara lo hace al final de `substep`, con `boostedDamage` y `boostedRate`. Un tiempo que corre solo en el ataque y va en la pieza ya existe: el impulso de recolocar (`wearBoost`, `src/game/core/boost.ts:48`).
- `isAsleep` ya significa otra cosa: el jefe que espera en el tablero (`sleepers.ts`).
- `combat.ts` mide 1357 líneas y su tope es 1371.
- **Ya hecho en T-108:** cuánto vale cada pieza (`firePower`) y quién para el disparo (`snipeEnd`), en `src/game/core/snipe.ts`; y la línea de luz con su mirilla (`AimLineView`, con `thickness` para hacerla más gorda), que la lleva `SnipeStage`.
- La partida guardada va por la versión 42 desde T-108 (`SAVE_VERSION`, `src/game/save.ts`).

## 2. Objetivos

- **Que el jugador note que él elige por dónde sale.**
- **Que responder a la línea de luz decida la pelea.**
- **Que dormida se lea a la primera:** ni congelada, ni muerta.
- **Que el jefe dé miedo sin moverse de su azotea.**

## 3. Alcance

**Incluye:** su pelea en `core` con test; dormir y despertar lo que dispara; la escuadra y los refuerzos; sus disparos de las rondas 6 y 7; sus números; tres propuestas de aspecto; su barra, su ficha y sus frases; los sonidos; el catálogo; el bot y la simulación; el brote abierto en la ruta; las docs.

**No incluye:** los comentarios y las viñetas (T-114); la cinemática (T-115); el Tirachinas (T-111), que si llega antes cuenta como una pieza más que dispara.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| BL-05 | Cómo pelea | **Cerrada (26 dic 2026):** la propuesta A, "El duelo de azoteas" | Cerrada | **Carmine (26 dic 2026)** |
| BL-06 | ¿Qué pasa con el muro que para el disparo? | a) Se rompe. b) Pierde vida | a): si aguanta, un muro por carril lo anula para siempre | Carmine |
| BL-07 | ¿Qué despierta a una planta? | a) Fusionarla, infundirla o recolocarla. b) También subirla de nivel | a): fusionar e infundir ya estaban en lo aprobado; subir de nivel se hace sin pensar y quitaría la decisión | Carmine |
| BL-08 | ¿Entra una escuadra por el carril donde acierta? | **Cerrada (26 dic 2026):** sí, un Lid y dos Capper, solo si acierta. Sin ella, dormir no cambiaba nada: 39 de 60 con sueño y 39 de 60 sin él. Con ella, responder a la línea gana 33 de 60 y no responder, 18 | Cerrada | **Carmine (26 dic 2026)** |
| BL-09 | Aspecto | Tres propuestas en `/proposals/jefes.html`: a) un gusano enroscado en una chimenea, con un catalejo de latón y una antena de televisión plegada por cañón; b) un gusano dentro de un depósito de agua de azotea, del que solo salen un ojo y un tubo; c) un gusano deshollinador, con el cepillo al hombro | a). En ninguna, un arma que exista | Carmine |
| BL-10 | ¿Dispara antes de su ronda? | a) Una vez en la ronda 6 y dos en la 7, sin escuadra y sin que se le pueda dar. b) Solo en la 8 | a): enseña la regla antes de la pelea y no cuesta partidas (32 de 60 frente a 33) | Carmine |
| BL-11 | Sus números | 36.000 de vida (39.600 con la fuerza de todos). 3 s escondido, 4 s apuntando, 1 s más a la vista. Duerme 10 s. Un refuerzo cada 3 s. Enfurecido con un tercio de la vida, dos blancos | Así, PROVISIONAL | Carmine |

## 5. Criterios de aceptación

### Rondas 5 a 7

- [ ] Desde la 5 se le ve en las azoteas, pasando de una a otra. No recibe daño.
- [ ] En la 6, a los 30 s, y en la 7, a los 25 y a los 50 s, apunta 4 s y dispara con las reglas de abajo, sin escuadra.

### La pelea

- [ ] Sale en la ronda 8, a los 12 s, tras su escolta. No anda, no muerde y no cruza.
- [ ] Escondido está fuera de alcance de todo y su quemadura se para.
- [ ] A la vista, mientras apunta y 1 s después de disparar, le dan las semillas, los virotes, la quemadura, la granada, la rueda y las minas a su alcance, desde el carril en el que está. **A efectos de reglas ocupa la última casilla de ese carril;** en pantalla se le ve en la cornisa. Lo que tenga delante lo tapa.
- [ ] Apunta a la pieza que más daño hace por segundo de todo el jardín, con la misma cuenta que Spotter (T-108). Los impulsos de un rato (A toda marcha, recolocar) no cuentan.
- [ ] No repite carril mientras haya otro con algo que dispare. No apunta a lo que ya duerme si queda algo despierto.
- [ ] Apunta a la casilla. Si al disparar está vacía, falla.
- [ ] El disparo pasa por encima de todo hasta su blanco o hasta el primer escudo.
- [ ] Si da en un muro o en un bloque del muro de hielo, lo rompe (BL-06). Si da en una disparadora con escudo, se duerme ella.
- [ ] Si duerme a alguien, entra la escuadra por ese carril (BL-08), con los niveles de la ronda. Si no, no.
- [ ] Mientras viva, un refuerzo cada 3 s por turnos entre los carriles, de nivel 3 y 4, hasta el tope de 60.
- [ ] Con un tercio de la vida o menos apunta a dos piezas de dos carriles distintos. Se le ve en el de la más valiosa.
- [ ] El hielo no cambia sus tiempos. El muro de hielo no lo mueve.
- [ ] Sin nada que dispare en el jardín, se asoma por un carril al azar y dispara al aire.
- [ ] Al vencerlo caen todos, se despiertan las plantas y se gana el brote.

### Dormida

- [ ] Una pieza dormida no dispara ni recarga. Se la puede morder, arrancar, subir de nivel y recolocar.
- [ ] Los 10 s solo corren durante el ataque. Al empezar la ronda siguiente está despierta.
- [ ] Se despierta con lo que diga BL-07. Si se fusiona, la que queda está despierta.
- [ ] A toda marcha y el impulso de recolocar siguen gastándose mientras duerme.
- [ ] Su panel y su ficha dicen "Dormida" y lo que le queda.

### Se ve, se oye y se cuenta

- [ ] Medio segundo antes de asomarse brilla el catalejo en esa azotea.
- [ ] La línea, la mirilla y el sonido son los de Spotter, más gruesos. Se entiende sin color y sin sonido.
- [ ] Si un muro tapa la línea, acaba en él antes de que dispare.
- [ ] Dormida: ojos cerrados, cabeza caída y una burbuja que se vacía. La ballesta, con la cuerda floja.
- [ ] Sin destellos ni parpadeos; con "reducir movimiento", la burbuja no se mueve.
- [ ] Su barra dice si está escondido o a la vista.
- [ ] Al enfurecerse se nota antes del primer disparo doble.
- [ ] Sus frases, en español neutro y sin jergas. Propuestas: al salir, "Desde aquí se ve todo."; al acertar, "Buenas noches."; si lo para un muro, "Eso no estaba ahí."; al caer, "Demasiado... cerca...".

### Calidad

- [ ] Su pelea, en un archivo propio de `core`; dormir, en otro. El nombre en el código no choca con `isAsleep`.
- [ ] Números en `balance`, PROVISIONAL (regla 2).
- [ ] Se guarda a mitad de la pelea y con plantas dormidas; sube `SAVE_VERSION` (regla 8).
- [ ] `BOSS_NUMBERS`, `ENRAGES` y el catálogo al día (regla 16). `mecanicas/jefes.md` y `mecanicas/plantas.md`, también.
- [ ] El bot pone un muro cuando ve la línea. Simulación con nivel base 5 a 8 y 10, 24 partidas o más. Referencia: con el 7, 9 de 10 o más; con el 6, de 4 a 6 de 10; el combate, de 60 a 120 s con el 7.
- [ ] La simulación se pasa también sin responder a la línea. Con el 6 tiene que ganar bastante menos: si no, la mecánica no está haciendo nada.
- [ ] El aviso de beta sale al vencer a Blaster.
- [ ] Sonidos con alternativas (regla 10). Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: un jefe nuevo es versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Se fusiona la planta apuntada con otra encima de la mirilla:** la que queda está en la casilla y se duerme.
- **Se recoloca otra planta en la casilla apuntada:** se duerme esa.
- **Los dos blancos del enfurecido y un solo carril con plantas:** apunta a una.
- **Todas duermen:** apunta a la que más vale aunque duerma, y el tiempo vuelve a empezar.
- **Una mina en la última casilla de su carril** se arma cuando se asoma. Es una buena jugada, no un fallo.
- **Todo en un carril:** como no repite, sale la mitad de las veces por uno flojo, y ahí nadie le da. Es el freno a apilar.
- **La vida no es la perilla.** Lo que manda es lo que tarda en disparar y el tamaño de la escuadra: con un Sprayer más, el nivel base 6 baja de 33 a 7 de 60.

## 7. Objetivo final con ejemplos

- **La mejor, de nivel 10, en el carril 2, sin muro:** se asoma por el 2, la duerme 10 s y entran un Lid y dos Capper por ahí. El siguiente turno sale por otro carril.
- **Lo mismo con un muro delante:** el muro se rompe, nadie duerme y no entra nadie.
- **Recolocarla a los 3 s de línea:** el disparo da en la casilla vacía.
- **Error a evitar:** Blaster asomado y ninguna planta de su carril disparándole. Significa que se quedó fuera del césped.

## 8. Cómo probarlo (QA)

1. Jugar `?brote=11&nivelbase=7`. En la ronda 6, dejar que el primer disparo acierte; en la 7, pararlo con un muro.
2. En la 8, subir mucho una planta y ver que sale por su carril.
3. Dormir una y despertarla fusionando, infundiendo y recolocando.
4. Salir al menú con una dormida y otra apuntada, y reanudar.
5. Repetir en 568 × 320, en gris y con "reducir movimiento".
