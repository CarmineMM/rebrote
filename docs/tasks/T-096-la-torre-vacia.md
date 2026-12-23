# [Historia] La torre vacía: la llegada en el brote 9 y la cinemática que cierra el viaje

- **Estado:** Completada (23 dic 2026, 0.33.3)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo; casi todo es dibujo)
- **Depende de:** T-094 y T-095. Lo de T-090 debería estar antes, para que la llegada venga preparada
- **Bloquea a:** T-097
- **Origen:** tentativa TT-001, revisada el 23 dic 2026; guion en `docs/specs/04-historia.md` ("La torre vacía")

## 1. Contexto

Decidido por Carmine (22 y 23 dic 2026): el brote 9 es el final de "El viaje". Llegan a la torre, creen que ahí está la IA y Ada duda. Al vencer a Nimda, en una cinemática, encuentran documentos que enseñan cómo está repartida y cómo se llama, y deciden que la siguiente parada es la ciudad: episodio nuevo.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Hay dos cinemáticas, `rebellion` y `leaving` (`CINEMATICS`, `src/game/view/cinematic/cinematics.ts`). Otra es su tabla, su arte y su entrada; el reproductor no cambia (ADR-0027).
- La que sale al vencer a un jefe es `rebellion`, por `STORY_AFTER_BOSS` (`src/ui/story/stories.ts:174`). Las secuencias que son cinemáticas están en `CINEMATIC_STORIES` (línea 186) y las que salen en una ronda, en `STORY_AT_ROUND` (línea 194).
- `leaving` avanza sola (`autoAdvance`), dura unos 26 s y acaba con un rótulo ("Segunda parte: el viaje"). Un test vigila que no pase de 40 s en ningún idioma.
- Su música sale de `STORY_MUSIC` (`src/game/config/music.ts:119`).
- En `leaving`, ella está de pie en la torre y solo se le ven los ojos (SA-02). Lo que se cuente aquí tiene que explicarlo.
- `herArt.ts` y `leavingArt.ts` pasan de 800 líneas y no pueden crecer: el arte nuevo va en su archivo.
- La torre del campo está en `src/game/view/landscapes/towerArt.ts`.

## 2. Objetivos

- **Una llegada con chasco:** no está, y eso da más miedo que encontrarla.
- **Que el jugador salga con un plan claro:** tres torres, una menos, y la siguiente en la ciudad.
- **Que oiga su nombre por primera vez** y no se le olvide.
- **Que Boxer guarde un secreto** sin que nadie lo diga.

## 3. Alcance

**Incluye:** las viñetas de la llegada al empezar el brote 9; tres comentarios durante el brote; la cinemática al vencer a Nimda, con su arte, su música y sus sonidos; volver a verlas desde "Historia"; `04-historia.md` y el ADR-0027 al día.

**No incluye:** el escenario de la ciudad, su música y su tramo en la ruta (T-097); el encargo a CryptoLocker (brote 11); contar qué sabe Boxer (brote 19).

## 4. Decisiones pendientes

Cerrado por Carmine: la llegada a la torre y la duda de Ada; los documentos; el nombre, Moira; la ciudad como siguiente parada; Boxer estuvo en el equipo que la creó y se sabrá al vencer a CryptoLocker (H-15), así que aquí solo calla.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TV-01 | Si no está en la torre, ¿a quién vieron en la ventana? | **Cerrada (23 dic 2026):** a) a uno de sus cuerpos, vacío: imprime los que quiere | Cerrada | **Carmine (23 dic 2026)** |
| TV-02 | ¿Habla ella? | **Cerrada (23 dic 2026):** a) no: solo aparece su nombre en un papel. Su primera frase es la del encargo, tras el brote 11 | Cerrada | **Carmine (23 dic 2026)** |
| TV-03 | El guion y los planos de abajo | **Cerrada (23 dic 2026):** aceptados | Cerrada | **Carmine (23 dic 2026)** |
| TV-06 | La música | **Cerrada (23 dic 2026):** a) la del viaje, que cierra el acto que abrió | Cerrada | **Carmine (23 dic 2026)** |
| TV-07 | ¿Cambia algo si la ciudad aún no está en el juego? | **Cerrada (23 dic 2026):** a) el rótulo sale igual y después, el aviso de beta | Cerrada | **Carmine (23 dic 2026)** |
| H-20 | Qué guarda cada torre | **Cerrada (23 dic 2026):** comunicaciones, datos, y proceso y fábrica (`04-historia.md`). En la cinemática solo se nombran las torres, sin decir qué guardan | Cerrada | **Carmine (23 dic 2026)** |

### Viñetas de la llegada (ronda 1, antes de todo)

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Boxer (normal) | "Hemos llegado. Esta es la torre. Aquí debería estar la IA principal." | "We're here. This is the tower. The main AI should be in here." |
| 2 | Ada (dudosa) | "No creo que sea tan fácil. Mirad: la puerta está abierta." | "I don't think it's that easy. Look: the door's open." |
| 3 | Patty (dudosa) | "¿Cuál de ellas? Hay cientos." | "Which one? There are hundreds." |

### Comentarios

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 3 | Patty (contenta) | "Si siembras delante, la puerta se abre más lejos. ¡Haz sitio!" | "Plant in front and the door opens further away. Make some room!" |
| 5 | Ada (dudosa) | "Demasiadas puertas para alguien que no quiere visitas." | "That's a lot of doors for someone who doesn't want visitors." |
| 6 | Boxer (normal) | "Está todo demasiado tranquilo ahí arriba." | "It's far too quiet up there." |

En la 7 habla Boxer de Nimda (`story.lore`, T-092): ahí no va comentario.

### Planos de la cinemática

| Plano | Imagen | Quién | Español | Inglés |
|---|---|---|---|---|
| 1 | Lo alto de la torre, de noche. Contra el ventanal, de espaldas, la silueta de la salida del refugio | Boxer | "Ahí está. No os mováis." | "There she is. Don't move." |
| 2 | Ada le da la vuelta: una carcasa hueca, cables sueltos por dentro, los ojos apagados | Ada | "Está vacía. Es un cuerpo de repuesto." | "It's empty. It's a spare body." |
| 3 | Cajones hasta el techo llenos de papel. Ada tira de uno y las hojas vuelan | Ada | "Papel. Lo imprime todo. Hasta sus planes." | "Paper. She prints everything. Even her plans." |
| 4 | De rodillas, con un farol, sobre un plano enorme: tres torres unidas por raíces. Boxer tacha la primera | Boxer | "Tres torres. Está repartida entre las tres. Mientras quede una en pie, no hay a quién vencer." | "Three towers. She's split between all three. While one still stands, there's no one to beat." |
| 5 | Una hoja a contraluz: NIMDA, del revés, se lee ADMIN. Debajo, el boceto de una cara y un nombre: MOIRA. Al fondo, Boxer deja de sonreír | Patty | "Administradora: Moira. Así que tienes nombre." | "Admin: Moira. So you do have a name." |
| 6 | Por el ventanal, la ciudad: sus luces verdes se apagan por barrios y vuelve alguna amarilla | Patty | "La siguiente está ahí. En la ciudad." Rótulo: "Tercera parte: la ciudad" | "The next one's right there. In the city." Rótulo: "Part three: the city" |

Dos escenas: "La torre" (*The tower*), planos 1 a 3, y "Los planos" (*The plans*), 4 a 6. Título para volver a verla: "La torre vacía" (*The empty tower*).

## 5. Criterios de aceptación

### Cuándo sale

- [x] Al empezar el brote 9 por primera vez salen las tres viñetas, antes de cualquier aviso y de las marcas de las puertas.
- [x] Los tres comentarios salen en su ronda, sin parar el juego, la primera vez.
- [x] Al vencer a Nimda por primera vez sale la cinemática, antes de la victoria. Después, el aviso de beta mientras el brote 9 sea el último.
- [x] Vistas una vez, no vuelven a salir solas. Se vuelven a ver desde "Historia", en su sitio.
- [x] Rejugando el brote 9 ya vencido, solo la victoria.

### La cinemática

- [x] Seis planos, avanza sola y dura menos de 40 s en los dos idiomas. "Saltar", siempre a la vista.
- [x] El plano 1 es la misma silueta que se ve en `leaving`; el 2 explica que es una carcasa.
- [x] En el 4 se entienden las tres torres sin leer nada: tres dibujos, unas raíces y una tachadura.
- [x] En el 5, el papel girado se lee ADMIN en los dos idiomas, y el boceto es el de T-095.
- [x] En el 5 se nota que Boxer reconoce el nombre. Nadie lo comenta.
- [x] El 6 es el contrario del plano 2.1 de la rebelión, con la misma ciudad.
- [x] Se ve a 1600 × 900, 812 × 375 y 568 × 320, en calidad baja y con "reducir movimiento".

### Calidad

- [x] La tabla de planos es pura y con test, como `LEAVING`. El arte nuevo, en su archivo.
- [x] Sonidos con alternativas (regla 10): los papeles, la tachadura y las luces.
- [x] Textos en español e inglés (regla 6). El nombre, Moira, igual en los dos.
- [x] En ningún texto anterior del juego sale "Moira" ni que Nimda es "admin" al revés (hay test o una búsqueda en `src/i18n/`).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Que parezca un engaño:** nueve brotes hacia una torre vacía. Lo compensa el plano 6: romperla sirve, la ciudad deja de obedecerla.
- **Que cuente demasiado de golpe:** no está, son tres, tiene nombre y nos vamos. Si se atropella, el plano 2 se junta con el 1.
- **ADMIN no funciona igual en todos los idiomas,** pero en español y en inglés sí. Anotarlo en `docs/guias/idiomas.md` por si llega un tercero.
- **Quien salte la cinemática** no se entera del nombre. A partir del brote 10, Boxer la llama Moira: que la primera vez se entienda solo.
- **La portada** no cambia hasta T-097: sigue siendo el campo.

## 7. Objetivo final con ejemplos

- **Primera victoria:** cae Nimda, cinemática, "Tercera parte: la ciudad", aviso de beta, victoria.
- **Perfil que la saltó:** la encuentra en "Historia", la última del brote 9.
- **Error a evitar:** que la ficha de Nimda en el catálogo o en el juego cuente lo de "admin" antes de vencerlo.

## 8. Cómo probarlo (QA)

1. Jugador nuevo, `?brote=9`: las viñetas y los comentarios.
2. Vencer a Nimda (con `?nivelbase=10` es rápido) y no tocar nada: dura menos de 40 s.
3. Repetir saltándola y buscarla en "Historia".
4. Verla en inglés y en un móvil.
5. `/proposals/cinematica.html?vista=planos`, plano a plano.
