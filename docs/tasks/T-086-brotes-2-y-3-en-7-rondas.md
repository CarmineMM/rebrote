# [Rondas] Brotes 2 y 3 en 7 rondas, con 150 monedas más al empezar

- **Estado:** Completada (17 dic 2026, 0.29.2; primera versión, con 50 monedas, en 0.29.1)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 16 dic 2026

## 1. Contexto

Carmine pidió el 16 dic 2026 "bajemos la cantidad de rondas, en el brote 2 y 3, en 1", compensándolo con "50 monedas más al inicio", sin que nadie lo diga en el juego ("Patty no dice que se tiene más ni nada").

Antes (comprobado el 16 dic 2026, en 0.29.0):

- Los dos brotes tienen 8 rondas con el mismo esqueleto (spec 05 y spec 06): una cosa nueva por ronda en la 1 a la 4, la 5 con dos oleadas por los cinco carriles, la 6 y la 7 con el jefe preparándose y la 8, el combate.
- Los dos empiezan con 300 monedas (`startingBalance` en `OUTBREAKS`).
- La ronda 5 no trae nada nuevo. Es la única que no presenta nada, no prepara al jefe y no es el combate.

## 2. Objetivos

- Brotes 2 y 3 más cortos, en 7 rondas.
- 150 monedas más al empezar cada uno, sin aviso.

## 3. Alcance

**Incluye:**

- el guion de los dos brotes, con sus avisos de ronda en `src/i18n/`;
- el saldo inicial;
- los tests que contaban rondas y la partida guardada (`SAVE_VERSION`: una guardada de antes cargaría en otra ronda);
- las specs y la simulación.

**No incluye:** textos nuevos ni tour; lo que dice Boxer del jefe sale en la ronda en la que empieza a prepararse, que pasa sola de la 6 a la 5.

## 4. Decisiones

| # | Pregunta | Respuesta | Decide |
|---|---|---|---|
| RD-01 | ¿Qué ronda se quita? | La 5 de los dos brotes, la de las dos oleadas por los cinco carriles: no trae nada nuevo, y las demás presentan algo, preparan al jefe o son el combate. Los niveles siguen subiendo de `mid` a `high` sin saltos | Propuesta; a confirmar por Carmine |
| RD-02 | ¿Cómo se compensa? | **Corregida por Carmine (17 dic 2026), en 0.29.2:** 150 monedas más al empezar, 450 en los dos brotes. En 0.29.1 eran 50 (350) | **Carmine (16 y 17 dic 2026)** |
| RD-03 | ¿Se le dice al jugador? | No: ni Patty ni nadie dice que hay más monedas | **Carmine (16 dic 2026)** |

## 5. Criterios de aceptación

- [x] Los brotes 2 y 3 tienen 7 rondas: el jefe se prepara en la 5 y la 6 y sale en la 7.
- [x] Infundir el escudo llega en la ronda 5 del brote 3 (antes, la 6), con su aviso y su tour.
- [x] Los dos empiezan con 450 monedas, sin ningún aviso.
- [x] Cada ronda conserva su aviso; el de la ronda quitada ya no sale.
- [x] `SAVE_VERSION` sube: una partida guardada de antes se descarta.
- [x] La simulación de los dos brotes, en sus specs.

## 6. Notas

- **La simulación dice que ni las 50 monedas ni las 150 compensan la ronda quitada** (spec 05 y spec 06, "En 7 rondas (T-086)"). Esa ronda daba unas 1100 monedas en recompensas y 250 de goteo. En el brote 2, el bot con escudos y 3 cañones pasa de ganar 10 de 10 a 0 de 10: llega al jefe, pero pierde contra él. En el brote 3, con nivel base 3, de 3 de 10 a 0 de 10; con nivel base 5 se sigue ganando siempre. Con 450 (lo de ahora), 1 de 10 en el brote 2 y 0 de 10 en el brote 3 con nivel base 3. Ni con 900 de saldo vuelve el brote 2 a lo de antes (3 de 10). Si se quiere como antes, lo que hay que tocar es el combate final o las rondas 5 y 6, no el saldo.
- Guardianes de la simulación de los brotes 2 y 3: fallaban 4 desde el fuego y el hielo por impacto (T-084, 0.28.3) y ahora fallan 6. Los dos nuevos son del brote 2: "con escudos bien puestos y disparadoras de 3 cañones se gana la mayoría" y el del aviso del poema. Se dejan así a la espera de lo que decida Carmine.
