# [Plantas] Subir de nivel llega en el brote 2

- **Estado:** Completada (14 dic 2026, 0.21.2)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-003, T-023
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 14 dic 2026

## 1. Contexto

Subir de nivel las plantas es algo que los jugadores no usan de momento. Carmine decidió el 14 dic 2026 que se desbloquee a partir de la ronda 1 del brote 2, y que el nivel base que se compra en el Invernadero (T-023) siga disponible como hasta ahora, después de vencer al jefe 1.

Hoy (comprobado el 14 dic 2026, en 0.21.1):

- Subir de nivel lo desbloquea la ronda 2 del brote 1, con el tope en 5 (`unlocks: ['levelUp']` y `levelCap: 5`, `src/game/config/balance/creeperRounds.ts:36`).
- La ronda 1 del brote 2 no desbloquea nada (`src/game/config/balance/elkClonerRounds.ts:21`) y su tablero empieza vacío (B-02).
- El aviso de subir de nivel cuenta su tope solo si la misma ronda lo cambia (`roundUnlocks`, `src/game/core/rounds.ts:321`).
- El tour de subir de nivel empieza tocando una disparadora del tablero (`TOURS.levelUp`, `src/ui/tour/tours.ts:173`).
- Lo presentado en el brote 2 lo presenta Patty, salvo que la ronda diga otro (`RoundScript.presenter`, `unlockPresenter`).
- El nivel base se compra en el vivero del Laboratorio de Patty tras vencer a Creeper y nunca pasa del tope de ninguna ronda (`baseLevel.test.ts`).

## 2. Objetivos

- Que en el brote 1 no se pueda subir de nivel: una cosa menos que aprender en el primer brote.
- Que llegue en la ronda 1 del brote 2, con su aviso, su tour y su tope (5).
- Que el nivel base del Invernadero no cambie.

## 3. Alcance

**Incluye:** el guion de los brotes 1 y 2; el aviso con su tope aunque no cambie; quién lo presenta; el tour, que empieza sembrando; los avisos de una línea de las dos rondas, en los dos idiomas; tests, specs y simulación.

**No incluye:** cambios en el nivel base del Invernadero, en el tope de nivel ni en los costes; sonido nuevo (el de subir de nivel no cambia).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SN-01 | ¿Cuándo se desbloquea subir de nivel? | **Cerrada (14 dic 2026):** en la ronda 1 del brote 2. El nivel base del Invernadero sigue disponible tras vencer a Creeper | Cerrada | **Carmine (14 dic 2026)** |

## 5. Criterios de aceptación

### Regla

- [x] En el brote 1 no se puede subir de nivel en ninguna ronda.
- [x] En la ronda 1 del brote 2 se puede, hasta el 5.
- [x] El tope del brote 1 sigue en 5 en todas sus rondas: el nivel base nunca pasa de él y, al rejugar el brote 1 con el 2 vencido, subir de nivel llega desde la ronda 1 con ese tope (regla 15).
- [x] El nivel base se compra igual que antes y las disparadoras del brote 1 nacen con él.

### Pantalla

- [x] La ronda 1 del brote 2 avisa "Subir de nivel" con su tope ("hasta el nivel 5"), presentado por Boxer.
- [x] Su tour empieza sembrando una disparadora (el tablero está vacío) y sigue tocándola y pulsando "Subir".
- [x] Los avisos de una línea de la ronda 2 del brote 1 y de la ronda 1 del brote 2 dicen lo nuevo, en español e inglés.

### Calidad

- [x] Reglas en `core` con tests.
- [x] Specs al día (`brotes-y-rondas.md`, `plantas.md`, `interfaz-y-progreso.md`, `02-brote-1-creeper.md`, `03-ruta-de-brotes.md`, `05-brote-2-elk-cloner.md`).
- [x] `npm run sim` de los brotes 1 y 2 pasado y anotado.
- [x] `npm test` y `npm run build` pasan.
- [x] Ningún archivo nuevo en `src/`; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12; cambio de diseño mínimo: parche) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (14 dic 2026, 0.21.2)

- **Guion:** `levelCap: 5` pasa a la ronda 1 del brote 1 (que es `quiet`, así que no avisa); su ronda 2 ya no desbloquea nada. La ronda 1 del brote 2 trae `unlocks: ['levelUp']` y `presenter: 'boxer'`: no es algo que cree Patty (VT-03).
- **Aviso:** `roundUnlocks` añade el tope de la ronda cuando llega subir de nivel aunque el tope no cambie, para que el aviso diga "hasta el nivel 5".
- **Tour:** `TOURS.levelUp` empieza con el paso `sow` (la carta al césped, como en lo básico) y su frase en `tour.steps.levelUp.sow`.
- **Partida guardada y progreso:** no cambian de forma (`SAVE_VERSION` y `PROGRESS_VERSION` siguen igual).
- **Simulación:** ver "Simulación" abajo.

### Simulación (14 dic 2026)

`npm run sim` de los brotes 1 y 2, el mismo bot que fusiona a dos cañones en 3 columnas (10 partidas con azar fijo), antes y después:

| Brote 1, bot sin escudos | Antes (0.21.1) | Sin subir de nivel (T-067) |
|---|---|---|
| Nivel base 1 (sin comprar) | 9 de 10 · 15,9 min · combate final 63 s | 9 de 10 · 16,1 min · combate final 72 s |
| Nivel base 3 | 10 de 10 · 15,2 min · 52 s | 10 de 10 · 15,2 min · 56 s |
| Nivel base 5 | 10 de 10 · 14,7 min · 45 s | 10 de 10 · 14,7 min · 45 s |

El brote 1 se sigue ganando igual: el bot fusiona antes de subir de nivel, y sin subir solo tarda unos segundos más en tumbar a Creeper (la ronda 9 pasa de 123 a 129 s). Con nivel base 5 no cambia nada, porque ya nacían en el tope. El brote 2 da exactamente lo mismo que antes en todos los bots (tabla de T-035 en `../specs/05-brote-2-elk-cloner.md`). No se ajusta nada.
