# Tasks

Una task por archivo. El tamaño es orientativo. Aquí solo las abiertas; las cerradas, con el orden en que se hicieron, en `completadas.md` (T-059).

| # | Task | Estado | Tamaño | Depende de | Bloqueada por decisión |
|---|---|---|---|---|---|
| T-116 | [Código] Hacer sitio para el brote 12: partir los archivos que están en su tope | Pendiente | M | Ninguna | Ninguna |
| T-117 | [Enemigos] Dropper: la primera tropa que vuela | Pendiente | L | T-116 | DR-02 a DR-04 |
| T-118 | [Plantas] La antiaérea: el pepinillo del diablo | Pendiente | L | T-117 | AE-02 a AE-05 |
| T-119 | [Artilugios] El paraguas: la primera montura | Pendiente | L | T-117 | PG-02 a PG-06 |
| T-120 | [Taller] La traca de Ada: el ingenio que da arriba y abajo | Pendiente | M | T-117 | TK-03 a TK-05 |
| T-121 | [Brote] Brote 12, Slammer, en preparación: sus cinco rondas y las monedas de Boxer | Pendiente | M | T-118 y T-119 | SM-01, SM-04, SM-05, SM-10, SM-15 |
| T-122 | [Invernadero] Las piezas de Slammer, puestas y con candado, y el Tirachinas fuera | Pendiente | M | T-120 y T-121 | PZ-04, PZ-05 |
| T-123 | [Brote] El jefe del brote 12: Slammer, el picado | Pendiente | L | T-119 y T-121 | SM-11 a SM-13 |
| T-124 | [Brote] La derrota obligada ante Slammer | Pendiente | L | T-122 y T-123 | DO-02 a DO-06 |
| T-125 | [Historia] La retirada, el paraguas y la fiesta de Ada | Pendiente | M | T-120, T-124 y T-126 | SM-03, SM-14 |
| T-126 | [Artilugios] El Tirachinas alcanza a lo que vuela | Pendiente | S | T-117 y T-122 | TI-10, TI-11 |

## Estados

| Estado | Significa |
|---|---|
| Pendiente | Nadie la ha empezado. |
| En curso | Alguien la está haciendo. |
| En espera | Hecha y unida a `develop`, pero sin cerrar: le faltan comprobaciones que no se pueden hacer en el momento (solo si lo pide Carmine). No sube la versión hasta cerrarse. |
| Completada | Todos sus criterios de aceptación están marcados y comprobados, y `npm test` y `npm run build` pasan. Lleva la fecha de cierre. |
| Descartada | Carmine decide no seguir con ella. Lleva la fecha y el motivo, y no sube la versión. |

El estado se escribe en dos sitios: en esta tabla y en la cabecera de la task (`**Estado:**`). Al empezar o cerrar una task se cambian los dos en el mismo commit; al cerrarla o descartarla, su fila pasa a `completadas.md`.

## Tasks tentativas

Las ideas que aún no se han confirmado contra el código van en `tentative/`, con numeración `TT-xxx`, el mismo formato y estado "Tentativa" (ADR-0026). No se ejecutan: antes de pasar a esta tabla, con su número `T-`, hay que revisar el código. El paso a paso está en `tentative/README.md`.

## Lo que está abierto

Descartada (26 dic 2026): T-050, el suelo del tablero. Las raíces al sol estuvieron en el juego un día y el 27 nov 2026 Carmine volvió al césped a cuadros de siempre, que se queda. La placa reconquistada que salió de ella es el suelo desde el brote 5 (T-054).

Hecho (14 dic 2026): el brote 6, Melissa, con Ada y la ballesta, ya se juega entero (T-062 a T-065, 0.21.0). Diseño en `../specs/09-brote-6-melissa.md`, con la simulación de T-065. Quedan en manos de Carmine el tope de nivel de las plantas (B6-05), el dibujo de Melissa (ML-01, hoy la a), el sobre, en `/proposals/jefes.html`) y la corneta (en el laboratorio de sonidos).

Hecho (14 dic 2026): T-071, los injertos (0.21.6). Galería de desarrollo en `/proposals/injertos.html`: chatarra sin chips con una planta dentro (regadera, tubería y carcasa), para ver si las piezas de Patty dejan de ser plantas con cara sin pasar a ser artilugios, que son de Ada. No cambia nada del juego. Queda en manos de Carmine IJ-06 (si se sigue adelante); si dice que sí, la sustitución será otra task.

Hecho (17 dic 2026): el segundo enganche del juego, el Taller de Ada y el Refugio. Diseño en `../specs/10-taller-y-refugio.md`. Lo hicieron T-073 (los engranajes y las dos mejoras de la ballesta, de 5 pasos, 0.22.0), T-074 (el Invernadero nuevo, 0.22.1), T-075 (las viñetas de "Ada confía" y el Refugio con supervivientes, sitio y semillero, 0.23.0), T-076 (encontrar supervivientes y los exploradores, 0.24.0), T-077 (el banco del taller y los recaderos, 0.25.0), T-083 (la mesa de investigación, 0.27.0) y T-081 (los ingenios de Ada, la rueda dentada y los abrojos, 0.30.0); Carmine eligió el aspecto de los ingenios (IG-09, las a)) y se quedó con sus sonidos.

Hecho (16 y 17 dic 2026), ajustes de balance: T-082 (el brote 1 en 6 rondas, 0.23.1), T-084 (el fuego y el hielo se acumulan por semilla, 0.28.3), T-085 (Chernobyl, más duro, 0.29.0) y T-086 (los brotes 2 y 3 en 7 rondas, con 150 monedas más al empezar, 0.29.2).

Hecho (16 dic 2026): el brote 7, Chernobyl, el Fundidor, ya se juega entero. Diseño en `../specs/11-brote-7-chernobyl.md`, con la simulación de T-080. Lo hicieron T-078 (el brote en preparación, 0.25.2), T-079 (el Brick, la tropa nueva, y ponerse a cubierto, 0.26.0) y T-080 (el jefe, 0.28.0). Queda en manos de Carmine el dibujo del Brick (BK-02), hoy la a), en su galería; el de Chernobyl (CH-02) lo eligió: el escarabajo.

Hecho (23 dic 2026): el brote 8, Code Red, la Marea Roja. Diseño y simulaciones en `../specs/12-brote-8-code-red.md`. T-087 (0.31.10) trajo sus 8 rondas, T-088 (0.31.11) hizo a sus tropas inmunes a la ralentización, T-089 (0.32.0) trajo al jefe y abrió el brote en la ruta y T-090 (0.32.1), los comentarios de Boxer y Ada camino de la torre. Los sonidos del jefe son los recomendados hasta que Carmine los oiga.

Hecho (23 dic 2026): el brote 9, Nimda, el final del viaje. Diseño y simulación en `../specs/14-brote-9-nimda.md`. T-092 (0.32.2) trajo sus 8 rondas, T-093 (0.32.3), las puertas, y T-094 (0.33.0), el jefe. T-095 (0.33.1) dejó elegida la cara de Moira. T-096 (0.33.3) trajo la historia: la llegada a la torre y la cinemática que cierra el viaje. Los sonidos del jefe y los de la cinemática son los recomendados hasta que Carmine los oiga.

Hecho (24 dic 2026): el brote 10, Sasser, el primero de la ciudad. Diseño y simulación en `../specs/15-brote-10-sasser.md`. T-091 (0.33.2) dejó elegidas las tropas: hormiga con chapa, escarabajo con tapa, araña con surtidor y, para el brote 11, mantis farola, y T-098 (0.33.5) metió las tres primeras en el juego: Capper, Lid y Sprayer. T-099 (0.33.7) dejó el brote en preparación: sus 8 rondas se juegan con `?brote=10`. Sus sonidos son los recomendados hasta que Carmine los oiga. T-097 (0.33.8) abrió el tercer acto: la ciudad al amanecer, su suelo, su música y su tramo en la ruta; la pista, «Gloom Horizon», la eligió Carmine de oído (0.33.12), y «Darkling» para sus jefes. T-100 (0.33.10) trajo el reinicio: lo que cae mientras Sasser cuenta se levanta; T-101 (0.34.0) trajo al jefe y abrió el brote en la ruta. T-102 (0.34.2) trajo la llegada: las viñetas, tres comentarios, las ventanas con luz y la calle que se enciende al vencerlo. Los niveles de las tropas (SS-03) los cerró Carmine: del 1 al 3, y la escolta en el 4.

Plan (22 y 23 dic 2026): los brotes 10 a 26, con la ciudad, las tropas nuevas, las voladoras, la derrota obligada del brote 12, la noche, el Tirachinas y los jefes humanoides, en `../specs/13-la-ciudad-y-el-final.md`. El brote 12 se diseñó el 28 dic 2026; lo siguiente es el 13, Loveletter, con la escala de niveles de la ciudad rehecha.

Hecho (23 dic 2026): la voz de Boxer. T-104 (0.33.14) puso voz a la cinemática de la rebelión, y desde la 0.34.1 (24 dic 2026) es Achird en los dos idiomas, elegida por Carmine; la española, con más dramatismo. Carmine dio el visto bueno a las voces y a la mezcla el 24 dic 2026. El mismo día decidió publicarlo en `main` con las voces (VZ-08). T-103 (0.33.13) ya dejó el español neutro y a Boxer con "ustedes", sin tocar las frases ya grabadas.

Hechos (26 dic 2026): el brote 11, Blaster, entero (T-108, T-109, T-110, T-114 y T-115), y el Tirachinas, con la pieza (T-111, 0.39.0), elegir las cartas (T-112, 0.40.0) y conseguirlo y mejorarlo en la mesa (T-113, 0.41.0). Diseño y simulaciones en `../specs/16-brote-11-blaster.md` y `../specs/17-tirachinas.md`. El paraguas es del brote 12.

Pendiente (28 dic 2026): el brote 12, Slammer, y las piezas del aire. Diseño y simulaciones en `../specs/18-brote-12-slammer.md` y `../specs/19-piezas-del-aire.md`. Orden: T-116 abre sitio en los archivos que están en su tope; T-117 trae a Dropper, la primera que vuela; T-118, la antiaérea; T-119, el paraguas; T-120, la traca; T-121, las 5 rondas y las 200 monedas de Boxer; T-122, las piezas con candado y el Tirachinas fuera; T-123, el jefe; T-124, la derrota obligada; T-126, el Tirachinas contra lo que vuela, y T-125, la historia y el regalo. T-118, T-119 y T-120 no dependen entre sí. **Desde T-123 el brote sale en la ruta:** no conviene unir a `main` hasta cerrar T-125. Cerrado por Carmine el 28 dic 2026: 5 rondas y las 200 de Boxer (SM-05), las tropas (SM-02), los niveles 10 a 13 y la escolta al 14 (SM-07), "El picado" (SM-08), el candado (SM-09, PZ-01), el Tirachinas fuera hasta vencerlo (PZ-06) y alcanzando arriba después (SL-11), el paraguas solo para lo que cae (PG-07) y la traca, que espanta, como premio (TK-01, TK-02).

Al cerrar una task se sube la versión del juego (ADR-0017). Mientras el juego esté en desarrollo, ninguna task migra datos guardados (ADR-0014).

Las decisiones D-xx están en `../specs/01-mecanicas.md`. Desde T-008, cada task lleva las suyas con su propia letra.

## Template

Para crear una task nueva, `0000-template.md`.
