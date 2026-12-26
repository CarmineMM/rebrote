# Tasks

Una task por archivo. El tamaño es orientativo. Aquí solo las abiertas; las cerradas, con el orden en que se hicieron, en `completadas.md` (T-059).

| # | Task | Estado | Tamaño | Depende de | Bloqueada por decisión |
|---|---|---|---|---|---|
| T-050 | [Arte] Suelo del tablero: adiós al césped a cuadros | En espera | M | Ninguna | Ninguna (SU-01 a SU-07 cerradas); faltan la prueba de la captura y el QA en GPU y móvil |
| T-108 | [Tropas] Spotter: la que dispara de lejos y su línea de luz | En curso | M | Ninguna | Ninguna (SP-01 a SP-03 cerradas) |
| T-109 | [Brote] Brote 11, Blaster, en preparación | Pendiente | M | T-108 | BL-01, BL-03 y BL-04 |
| T-110 | [Brote] El jefe del brote 11: Blaster, el duelo de azoteas | Pendiente | L | T-108 y T-109 | BL-06, BL-07 y BL-09 a BL-11 |
| T-111 | [Artilugios] El Tirachinas: la regla, la carta y el aspecto | Pendiente | L | Ninguna | TI-01 a TI-05 |
| T-112 | [Invernadero] Elegir las cartas antes del brote | Pendiente | M | T-111 | EC-03 a EC-05 |
| T-113 | [Invernadero] El Tirachinas en la mesa de investigación | Pendiente | M | T-111 y T-112 | TI-06 a TI-09 |
| T-114 | [Historia] Alguien nos vigila | Pendiente | S | T-110 | BL-12 y BL-13 |
| T-115 | [Historia] El encargo: la cinemática "Mientras tanto..." | Pendiente | L | T-114 | EG-01 a EG-03 |

## Estados

| Estado | Significa |
|---|---|
| Pendiente | Nadie la ha empezado. |
| En curso | Alguien la está haciendo. |
| En espera | Hecha y unida a `develop`, pero sin cerrar: le faltan comprobaciones que no se pueden hacer en el momento (T-050, excepción pedida por Carmine). No sube la versión hasta cerrarse. |
| Completada | Todos sus criterios de aceptación están marcados y comprobados, y `npm test` y `npm run build` pasan. Lleva la fecha de cierre. |

El estado se escribe en dos sitios: en esta tabla y en la cabecera de la task (`**Estado:**`). Al empezar o cerrar una task se cambian los dos en el mismo commit; al cerrarla, su fila pasa a `completadas.md`.

## Tasks tentativas

Las ideas que aún no se han confirmado contra el código van en `tentative/`, con numeración `TT-xxx`, el mismo formato y estado "Tentativa" (ADR-0026). No se ejecutan: antes de pasar a esta tabla, con su número `T-`, hay que revisar el código. El paso a paso está en `tentative/README.md`.

## Lo que está abierto

En espera (26 nov 2026): T-050, el suelo del tablero. Las raíces al sol estuvieron en el juego un día; el 27 nov 2026 Carmine volvió al césped a cuadros de siempre. Falta la prueba de la captura y el QA en GPU y móvil para cerrarla. Es la primera de la diferenciación visual; después vendrán la bandeja de cartas, la mina y el muro, aún sin task. El aviso de beta (T-044) sale tras el final del último brote, hoy el 6 (Melissa, T-065); la historia de cada brote está en `../specs/04-historia.md`.

Hecho (14 dic 2026): el brote 6, Melissa, con Ada y la ballesta, ya se juega entero (T-062 a T-065, 0.21.0). Diseño en `../specs/09-brote-6-melissa.md`, con la simulación de T-065. Quedan en manos de Carmine el tope de nivel de las plantas (B6-05), el dibujo de Melissa (ML-01, hoy la a), el sobre, en `/proposals/jefes.html`) y la corneta (en el laboratorio de sonidos).

Hecho (14 dic 2026): T-071, los injertos (0.21.6). Galería de desarrollo en `/proposals/injertos.html`: chatarra sin chips con una planta dentro (regadera, tubería y carcasa), para ver si las piezas de Patty dejan de ser plantas con cara sin pasar a ser artilugios, que son de Ada. No cambia nada del juego. Queda en manos de Carmine IJ-06 (si se sigue adelante); si dice que sí, la sustitución será otra task.

Hecho (17 dic 2026): el segundo enganche del juego, el Taller de Ada y el Refugio. Diseño en `../specs/10-taller-y-refugio.md`. Lo hicieron T-073 (los engranajes y las dos mejoras de la ballesta, de 5 pasos, 0.22.0), T-074 (el Invernadero nuevo, 0.22.1), T-075 (las viñetas de "Ada confía" y el Refugio con supervivientes, sitio y semillero, 0.23.0), T-076 (encontrar supervivientes y los exploradores, 0.24.0), T-077 (el banco del taller y los recaderos, 0.25.0), T-083 (la mesa de investigación, 0.27.0) y T-081 (los ingenios de Ada, la rueda dentada y los abrojos, 0.30.0); Carmine eligió el aspecto de los ingenios (IG-09, las a)) y se quedó con sus sonidos.

Hecho (16 y 17 dic 2026), ajustes de balance: T-082 (el brote 1 en 6 rondas, 0.23.1), T-084 (el fuego y el hielo se acumulan por semilla, 0.28.3), T-085 (Chernobyl, más duro, 0.29.0) y T-086 (los brotes 2 y 3 en 7 rondas, con 150 monedas más al empezar, 0.29.2).

Hecho (16 dic 2026): el brote 7, Chernobyl, el Fundidor, ya se juega entero. Diseño en `../specs/11-brote-7-chernobyl.md`, con la simulación de T-080. Lo hicieron T-078 (el brote en preparación, 0.25.2), T-079 (el Brick, la tropa nueva, y ponerse a cubierto, 0.26.0) y T-080 (el jefe, 0.28.0). Queda en manos de Carmine el dibujo del Brick (BK-02), hoy la a), en su galería; el de Chernobyl (CH-02) lo eligió: el escarabajo.

Hecho (23 dic 2026): el brote 8, Code Red, la Marea Roja. Diseño y simulaciones en `../specs/12-brote-8-code-red.md`. T-087 (0.31.10) trajo sus 8 rondas, T-088 (0.31.11) hizo a sus tropas inmunes a la ralentización, T-089 (0.32.0) trajo al jefe y abrió el brote en la ruta y T-090 (0.32.1), los comentarios de Boxer y Ada camino de la torre. Los sonidos del jefe son los recomendados hasta que Carmine los oiga.

Hecho (23 dic 2026): el brote 9, Nimda, el final del viaje. Diseño y simulación en `../specs/14-brote-9-nimda.md`. T-092 (0.32.2) trajo sus 8 rondas, T-093 (0.32.3), las puertas, y T-094 (0.33.0), el jefe. T-095 (0.33.1) dejó elegida la cara de Moira. T-096 (0.33.3) trajo la historia: la llegada a la torre y la cinemática que cierra el viaje. Los sonidos del jefe y los de la cinemática son los recomendados hasta que Carmine los oiga.

Hecho (24 dic 2026): el brote 10, Sasser, el primero de la ciudad. Diseño y simulación en `../specs/15-brote-10-sasser.md`. T-091 (0.33.2) dejó elegidas las tropas: hormiga con chapa, escarabajo con tapa, araña con surtidor y, para el brote 11, mantis farola, y T-098 (0.33.5) metió las tres primeras en el juego: Capper, Lid y Sprayer. T-099 (0.33.7) dejó el brote en preparación: sus 8 rondas se juegan con `?brote=10`. Sus sonidos son los recomendados hasta que Carmine los oiga. T-097 (0.33.8) abrió el tercer acto: la ciudad al amanecer, su suelo, su música y su tramo en la ruta; la pista, «Gloom Horizon», la eligió Carmine de oído (0.33.12), y «Darkling» para sus jefes. T-100 (0.33.10) trajo el reinicio: lo que cae mientras Sasser cuenta se levanta; T-101 (0.34.0) trajo al jefe y abrió el brote en la ruta. T-102 (0.34.2) trajo la llegada: las viñetas, tres comentarios, las ventanas con luz y la calle que se enciende al vencerlo. Los niveles de las tropas (SS-03) los cerró Carmine: del 1 al 3, y la escolta en el 4.

Plan (22 y 23 dic 2026): los brotes 10 a 26, con la ciudad, las tropas nuevas, las voladoras, la derrota obligada del brote 12, la noche, el Tirachinas y los jefes humanoides, en `../specs/13-la-ciudad-y-el-final.md`. Lo siguiente que hay que diseñar es el brote 12, Slammer.

Hecho (23 dic 2026): la voz de Boxer. T-104 (0.33.14) puso voz a la cinemática de la rebelión, y desde la 0.34.1 (24 dic 2026) es Achird en los dos idiomas, elegida por Carmine; la española, con más dramatismo. Carmine dio el visto bueno a las voces y a la mezcla el 24 dic 2026. El mismo día decidió publicarlo en `main` con las voces (VZ-08). T-103 (0.33.13) ya dejó el español neutro y a Boxer con "ustedes", sin tocar las frases ya grabadas.

Pendiente (26 dic 2026): el brote 11, Blaster, y el Tirachinas. Diseño y simulaciones en `../specs/16-brote-11-blaster.md` y `../specs/17-tirachinas.md`. Son dos hilos que no dependen uno del otro: el brote (T-108, T-109, T-110, T-114 y T-115) y la pieza (T-111, T-112 y T-113). Orden sugerido: el brote hasta T-110, la pieza entera y, al final, la historia. El Tirachinas no llega a los jugadores hasta T-113, cuando ya se pueden elegir las cartas. El paraguas es del brote 12.

Al cerrar una task se sube la versión del juego (ADR-0017). Mientras el juego esté en desarrollo, ninguna task migra datos guardados (ADR-0014).

Las decisiones D-xx están en `../specs/01-mecanicas.md`. Desde T-008, cada task lleva las suyas con su propia letra.

## Template

Para crear una task nueva, `0000-template.md`.
