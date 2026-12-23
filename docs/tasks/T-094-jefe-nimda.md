# [Jefe] Nimda, el de las Mil Puertas: cinco puertas y a cerrarlas

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-092 y T-093
- **Bloquea a:** T-096
- **Origen:** conversación de diseño del 23 dic 2026; diseño en `docs/specs/14-brote-9-nimda.md` ("El jefe")

## 1. Contexto

El jefe que cierra el viaje. El original entraba por cinco vías a la vez; aquí tiene cinco puertas, una por carril, y se le vence cerrándolas.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Los jefes van en `BossKind` (`src/game/core/combat.ts`), con sus números en `ENEMIES` y `src/game/config/balance/bosses.ts`. Los de los brotes 5 a 7 tienen sus reglas en archivos propios (`statue.ts`, `melissaFight.ts`, `smelter.ts`).
- Un jefe puede estar fuera de alcance: `isOutOfReach` (`combat.ts:488`) ya cubre a quien va por el aire o bajo tierra. Entre puerta y puerta, Nimda es otro caso.
- Melissa cambia de carril a saltos en su pelea final. Es el jefe con el que más se puede confundir.
- Un prototipo con 20.000 de vida duró 39 s con nivel base 5: la curva de las disparadoras creció mucho en 0.30.21. Con 45.000, 103 s; con las tropas de los niveles 5 a 9 y nivel base 6, 113 s.

## 2. Objetivos

- **Que cada golpe se vea en el tablero:** una puerta menos, un carril que descansa.
- **Que apriete hacia el final** aunque queden menos puertas.
- **Que el jugador sepa siempre dónde está** y cuánto falta para que se mueva.
- **Que cierre un acto:** es el último antes de la cinemática.

## 3. Alcance

**Incluye:** sus reglas en `core` con test; sus números; el guion de la ronda 8; tres propuestas de aspecto; su barra con las cinco puertas; su ficha y sus frases; cómo se asoma en la ronda 7; sonidos; el catálogo; el bot y la simulación; el brote abierto en la ruta; las docs.

**No incluye:** las viñetas, los comentarios y la cinemática (T-096); la ciudad (T-097).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| NI-01 | Qué no se cuenta | **Cerrada (23 dic 2026):** que es "admin" al revés (lo descubre la cinemática), la fecha exacta y los rumores de entonces | Cerrada | **Carmine (23 dic 2026)** |
| NI-06 | Su nombre | **Cerrada (23 dic 2026):** a) "Nimda, el de las Mil Puertas" (*Nimda of the Thousand Doors*) | Cerrada | **Carmine (23 dic 2026)** |
| NI-07 | Cómo pelea | **Cerrada (23 dic 2026):** a) cinco puertas que se cierran una a una, y al final sale a pie | Cerrada | **Carmine (23 dic 2026)** |
| NI-08 | Sus números | **Cerrada (23 dic 2026), PROVISIONAL:** 45.000 de vida (49.500 con la fuerza de todos). Cada puerta se cierra al quitarle 7.000; los últimos 10.000, a pie. 9 s asomado y 1,5 s entre puertas. Cada puerta abierta en la que no está suelta una tropa cada 2,8 s (eran 2 antes de subir los niveles), del nivel 5 al 8 | Cerrada | **Carmine (23 dic 2026)** |
| NI-09 | Por dónde y cómo acaba | **Cerrada (23 dic 2026), PROVISIONAL:** las puertas empiezan en la columna 7 y se acercan una con cada cierre, hasta la 4. A pie anda a 0,12 casillas/s y muerde como un acorazado de nivel 5 | Cerrada | **Carmine (23 dic 2026)** |
| NI-10 | Aspecto | Tres propuestas en `/proposals/jefes.html`: a) un ciempiés portero, con gorra, librea y un manojo de llaves, que se asoma de medio cuerpo; b) la puerta es él: una puerta con patas y mirilla; c) un gusano con cinco cabezas, una por carril | a): sin decirlo, un portero es quien administra la casa | Carmine |
| NI-11 | ¿Regalo de consuelo más grande? Con nivel base 5 se pierde siempre con el jefe | a) El de los jefes duros: 500 semillas la primera derrota y 800 la segunda (`defeatGifts`), como Michelangelo y Melissa. b) El de siempre, 300 | a): subir al 6 cuesta 10.300 | Carmine |

## 5. Criterios de aceptación

### Ronda 7

- [ ] Se le ve asomar un momento por una puerta y luego por otra. No recibe daño.

### La pelea

- [ ] En la ronda 8, tras su escolta (ocho acorazados y dos Copycat de nivel 9), se abren cinco puertas, una por carril, con la regla de las casillas ocupadas de T-093.
- [ ] Se asoma por una al azar. Ahí le dan las semillas, los virotes, la quemadura, la granada y la rueda. Entre puerta y puerta está fuera de alcance.
- [ ] Las demás puertas abiertas sueltan tropas del nivel 5 al 8 (NI-08), hasta el tope de 60.
- [ ] A los 9 s se cambia a otra puerta abierta, nunca a la misma mientras haya más.
- [ ] Al quitarle lo que marca NI-08 en una puerta, esa puerta se cierra para siempre: la casilla queda libre y por ese carril ya no salen tropas suyas. El daño que sobra pasa a la siguiente.
- [ ] Lo que le quitan en una puerta sin llegar a cerrarla no se pierde: su vida baja igual y cuenta para el cierre siguiente.
- [ ] Con cada cierre, las que quedan se abren una columna más cerca (NI-09).
- [ ] Sin puertas, sale por la última y va a pie hacia el jardín. Si cruza, se pierde. Un muro lo para.
- [ ] Al vencerlo caen todos con él y se gana el brote.
- [ ] Recolocar una planta sobre una de sus puertas la empuja a la primera casilla libre a la derecha, no la cierra (regla 19).

### Se ve, se oye y se cuenta

- [ ] Su barra tiene cinco puertas dibujadas que se tachan y un tramo final. Se lee sin números.
- [ ] Medio segundo antes de asomarse, su puerta tiembla y se le ven los ojos.
- [ ] Al cerrarse una para siempre: portazo, tablones cruzados y un respiro. Los tablones se quitan solos.
- [ ] Frases: al entrar, "¿Quién llama?"; al cambiar, "Por aquí no... ¡por aquí!"; al cerrarle una, "¡Esa era de las buenas!"; sin puertas, "Muy bien. Saldré yo."; al caer, "Cerrad... al salir..."
- [ ] Su ficha cuenta cómo se cierran las puertas y que a pie se le puede parar.
- [ ] Sonidos con alternativas (regla 10).

### Calidad

- [ ] Reglas en archivos nuevos de `core`, puras y con test; números en `balance`, PROVISIONAL. Sube `SAVE_VERSION`.
- [ ] El brote 9 se abre en la ruta al vencer a Code Red y el aviso de beta pasa a salir tras vencerlo a él.
- [ ] Catálogo: `BOSS_NUMBERS` y `ENRAGES` (regla 16).
- [ ] Simulación con nivel base 5, 6, 7 y 8, con y sin ballestas. Objetivo: con nivel base 6, entre 6 y 8 de 10, y combate de 90 a 150 s; con el 7, 9 de 10 o más. Si se sale, se avisa a Carmine.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: un brote y su jefe, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Semillas en vuelo cuando se esconde:** siguen de largo y dan a lo que encuentren.
- **La quemadura entre puertas:** se le para mientras está fuera de alcance y sigue al volver. Si no, el fuego le gana solo.
- **Un golpe enorme** (granada de nivel 10 más tres cañones) puede cerrar dos puertas de golpe: que se cierren una tras otra, con su portazo.
- **Un carril con todas sus casillas ocupadas:** su puerta se abre en el agujero de la derecha.
- **Un carril sin defensa:** se asomará ahí 9 s gratis. Es el castigo por dejarlo vacío, pero no puede quedarse ahí siempre.
- **Con nivel base 8 cae en 38 s.** Es buena recompensa por subir. No se le sube la vida sin límite.
- **Con nivel base 5, el bot no gana ni una de 24.** El bot no usa granada, rueda ni ballesta, ni empuja puertas: una persona tiene más. Si al probarlo sigue siendo imposible, la primera perilla es el nivel de la escolta.

## 7. Objetivo final con ejemplos

- **Primera puerta:** se asoma en el carril 2, pierde 7.000 en 8 s, portazo. El carril 2 queda sin puerta y las otras cuatro se abren en la columna 6.
- **No da tiempo:** se asoma en el carril 5, pierde 4.000 y se va. En la siguiente puerta basta con 3.000 para cerrarla.
- **Sin puertas:** "Muy bien. Saldré yo." Con 10.000 de vida, desde la columna 4: unos 30 s hasta el jardín.
- **Error a evitar:** que se asome dos veces seguidas por la misma puerta habiendo otras.

## 8. Cómo probarlo (QA)

1. `?brote=9&nivelbase=6` y llegar a la ronda 7: verlo asomar.
2. En la 8, cerrar una puerta y ver que su carril descansa.
3. Dejarle un carril sin plantas.
4. Llegar al final y dejar que cruce: se pierde.
5. Guardar y cargar con dos puertas cerradas.
6. `/catalog/jefes.html` y `/proposals/jefes.html`.
