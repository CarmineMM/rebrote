# [Taller] La traca de Ada: el ingenio que da arriba y abajo

- **Estado:** Completada (31 dic 2026, 0.48.0)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-117
- **Bloquea a:** T-122 y T-125
- **Origen:** SL-10 (Carmine, 23 dic 2026), y premio de Slammer (Carmine, 28 dic 2026); diseño en `docs/specs/19-piezas-del-aire.md`

## 1. Contexto

Una ristra de petardos que se enciende en una casilla, sube, revienta y cae en chispas. Es la salida de quien no lleva la antiaérea. Se gana al vencer a Slammer.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Los ingenios son `DeviceId` (`src/game/core/powers.ts:37`) y están en `DEVICE_IDS` (`powers.ts:49`): la rueda dentada y los abrojos.
- Tienen 5 niveles, con un 80 % más de daño en cada uno y un 180 % en el 5, y subir cuesta 30, 50, 80 y 120 engranajes (`DEVICES`, `src/game/config/balance/devices.ts:51`).
- Los fabricados van en `Progress.devices`, por su nombre. Uno nuevo no cambia la forma de `Progress`: `sanitizeDevices` (`src/game/core/workshop.ts:203`) ya se queda con los que conoce.
- La granada hace 600 en el nivel 1 y ninguno de los dos ingenios alcanza a lo que está en el aire (`src/game/core/devices.ts:95`).

## 2. Objetivos

- **Que sirva desde el nivel 1,** con tropas del nivel que sea.
- **Que no jubile a la granada** en el suelo ni a la antiaérea en el aire.
- **Que sea una fiesta** cuando revienta.

## 3. Alcance

**Incluye:** el ingenio, con sus niveles y su mejora en el Taller; apuntar y lanzar; su aspecto en tres propuestas; el tour, los sonidos y la ficha; un parámetro de desarrollo para tenerla.

**No incluye:** prestarla (T-122) ni regalarla (T-125).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TK-01 | Qué es y cuándo llega | **Cerrada (23 y 28 dic 2026):** la traca de Ada, 3 × 3, arriba y abajo. Se gana al vencer a Slammer | Cerrada | **Carmine (28 dic 2026)** |
| TK-02 | ¿Cómo sirve contra tropas de nivel 10? Hace 300 y una Dropper tiene 5476 | **Cerrada (28 dic 2026):** espanta. Toda voladora que alcanza se va sin soltar más; a Slammer lo tumba 5 s y a una copia la rompe | Cerrada | **Carmine (28 dic 2026)** |
| TK-03 | Su daño | **Cerrada (31 dic 2026):** 300 en el nivel 1, la mitad que la granada: 540, 972, 1750 y 4899. PROVISIONAL | Cerrada | **Carmine (31 dic 2026)** |
| TK-04 | Al ganarla, ¿hay que fabricarla? | **Cerrada (31 dic 2026):** no. Ada la regala hecha, en el nivel 1; su hoja sale en el Taller desde entonces y ahí se sube con engranajes | Cerrada | **Carmine (31 dic 2026)** |
| TK-05 | ¿Da a los que saltan? | **Cerrada (31 dic 2026):** sí, con su daño, al reventar o al caer las chispas. No los espanta: siguen su salto | Cerrada | **Carmine (31 dic 2026)** |
| TK-06 | Su aspecto, en `/proposals/traca.html` | **Cerrada (31 dic 2026):** el farolillo, la c). Las otras eran a) la ristra, con su lazo, y b) la girándula | Cerrada | **Carmine (31 dic 2026)** |

## 5. Criterios de aceptación

### Lanzar

- [x] Se lanza desde el panel izquierdo, solo en el ataque, a cualquier casilla, también encima de una planta. No toca lo sembrado.
- [x] Al arrastrar se marcan las 9 casillas.
- [x] A los 0,8 s revienta arriba y a los 1,2 s caen las chispas abajo.
- [x] Una carga por partida, como los otros ingenios.

### Lo que hace

- [x] En el suelo, su daño a todo lo que haya en las 9 casillas. También a ocultos y a jefes.
- [x] A lo que salta, su daño (TK-05).
- [x] A lo que vuela, su daño y la espantada (TK-02): deja de soltar y se va por arriba. Lo que ya soltó, cae.
- [x] La que se espanta no da monedas ni quita vidas. La que muere por el daño, da la suya.
- [x] En el nivel 5 el daño salta, como en los otros (regla 14).

### Se ve, se oye y se cuenta

- [x] Se ve subir la mecha, el reventón y las chispas. Sin destellos a pantalla completa, y con "reducir movimiento", una sola onda.
- [x] Se lee sin color qué alcanza arriba y qué abajo.
- [x] Su hoja en el Taller de Ada, al lado de la rueda y los abrojos. Antes de ganarla no sale.
- [x] Tour en `TOUR_OF_POWER` (regla 9) y sonidos con dos alternativas (regla 10).

### Calidad

- [x] `PROGRESS_VERSION` no cambia. Un perfil de antes carga igual.
- [x] La regla, pura y con test. Números en `balance`, PROVISIONAL. Textos en español e inglés.
- [x] `mecanicas/interfaz-y-progreso.md` y `10-taller-y-refugio.md` al día.
- [x] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **En la esquina** alcanza 4 casillas, no 9.
- **Slammer en pleno picado:** si revienta a tiempo, cae al suelo y no aplasta nada. Es difícil a propósito.
- **Skipper en pleno salto** se lleva el daño y sigue su salto.
- **Rejugando los brotes 1 a 11** es media granada. No los cambia.
- **"Traca" en inglés:** *Firecracker string*. Que no parezca dinamita ni un arma.

## 7. Objetivo final con ejemplos

- **Tres Dropper de nivel 13 juntas y una traca de nivel 1:** las tres se van con lo que les quedaba.
- **Un gusano de nivel 10 (3651) debajo:** pierde 300.
- **Error a evitar:** una traca de nivel 1 que revienta en medio de las voladoras y no se nota.

## 8. Cómo probarlo (QA)

1. Lanzarla con dos Dropper encima y dos gusanos debajo.
2. Lanzarla en una esquina y sobre una planta.
3. Subirla al 5 en el Taller y repetir.
4. Cargar un perfil de la 0.44.0 y ver que no pierde nada.

## 9. Cómo quedó

- **La regla,** en `src/game/core/firecracker.ts` (`lightFirecracker`, `burnFirecrackers`), con sus números en `FIRECRACKER` (`balance/devices.ts`). A cada enemigo le da una vez: arriba al reventar o abajo con las chispas.
- **Se tiene o no se tiene.** `devicePrice` es null para lo que no se fabrica y `workshopDevices` dice qué hojas enseña el Taller. Regalarla es `giveDevice` (`workshop.ts`): lo usará T-125.
- **La partida guardada** lleva las tracas encendidas (`MatchState.firecrackers`, `SAVE_VERSION` 50).
- **Su arte,** en `src/game/view/firecracker/`: un farolillo de papel con petardos de colores colgando, como caramelos, para que no parezca dinamita. El aspecto lo dice `FIRECRACKER_DESIGN` (`designs.ts`).
- **Para probarla:** `?poderes=traca:5` en las partidas nuevas y `?traca=1` para tenerla en el Taller. La tecla `D` suelta una Dropper.
- **La simulación no la usa:** ningún bot la lanza todavía.
