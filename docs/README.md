# Documentación

| Carpeta o archivo | Qué contiene | Cuándo se toca |
|---|---|---|
| `adr/` | Decisiones técnicas y su porqué | Al tomar una decisión que cambia el rumbo |
| `specs/` | Diseño del juego: reglas (`01-mecanicas.md` y `mecanicas/`), brotes, historia | Al definir o cambiar una mecánica |
| `tasks/` | Trabajo a ejecutar, una task por archivo; las cerradas, en `tasks/completadas.md` | Al planificar y al cerrar trabajo |
| `guias/` | Cómo se hace cada cosa: gráficos, animación y sonido (`graficos.md` y `graficos/`), idiomas, desarrollo y pruebas en pantalla | Al pintar, animar o hacer sonar algo nuevo, al escribir un texto que ve el jugador, y al cambiar una convención |
| `mapa.md` | Una línea por archivo de código, sacada de su cabecera. Lo escribe `npm run mapa`: no se edita a mano | Nunca a mano: se cambia la cabecera del archivo |

## Para empezar una task

La documentación va por capas (T-059, ADR-0029): se lee el índice y, de cada cosa, solo el archivo del tema de la task.

1. La task, en `tasks/`.
2. `specs/01-mecanicas.md`: vocabulario, reglas básicas y qué archivo de `specs/mecanicas/` lleva cada tema. Se lee el del tema de la task.
3. La spec del brote, si la task toca uno (`specs/02` a `specs/09`, `specs/11`, `specs/12` `specs/14` a `specs/16` y `specs/18`).
4. Si pinta, anima o suena: `guias/graficos.md`, el índice que dice qué archivo de `guias/graficos/` leer.
5. Si cambia un texto que ve el jugador: `guias/idiomas.md`.
6. Para encontrar el código: `mapa.md` y el `CLAUDE.md` de la carpeta que se toca.

## Para conocer el proyecto entero

1. `specs/00-vision.md`
2. `specs/01-mecanicas.md` y `specs/mecanicas/`
3. `specs/02-brote-1-creeper.md`
4. `specs/03-ruta-de-brotes.md`
5. `specs/04-historia.md`
6. `specs/05-brote-2-elk-cloner.md`, `specs/06-brote-3-brain.md`, `specs/07-brote-4-morris.md`, `specs/08-brote-5-michelangelo.md`, `specs/09-brote-6-melissa.md`, `specs/11-brote-7-chernobyl.md`, `specs/12-brote-8-code-red.md`, `specs/14-brote-9-nimda.md`, `specs/15-brote-10-sasser.md`, `specs/16-brote-11-blaster.md` y `specs/18-brote-12-slammer.md`, con las piezas que trae en `specs/19-piezas-del-aire.md`; el plan de los brotes 10 a 26, en `specs/13-la-ciudad-y-el-final.md`
7. `specs/10-taller-y-refugio.md`: lo que se gana y se mejora fuera de la partida con Ada (engranajes, Taller y, en diseño, el Refugio); el Tirachinas, en `specs/17-tirachinas.md`
8. `tasks/README.md`
9. `guias/graficos.md` y `guias/graficos/`
10. `guias/idiomas.md`
11. `guias/desarrollo.md` y `guias/pruebas.md`
