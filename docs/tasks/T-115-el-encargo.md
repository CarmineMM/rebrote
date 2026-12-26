# [Historia] El encargo: la cinemática "Mientras tanto..."

- **Estado:** Completada (26 dic 2026, 0.40.1)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo; casi todo es dibujo)
- **Depende de:** T-114
- **Bloquea a:** ninguna
- **Origen:** decidido en lo grueso por Carmine el 22 y el 23 dic 2026; guion en `docs/specs/13-la-ciudad-y-el-final.md`

## 1. Contexto

Al vencer al brote 11, Moira le dice a CryptoLocker que alguien ha destruido su primera torre y le manda averiguar quién. A él no se le ve. A los lados de ella están Industroyer y Triton. Es la primera escena sin los protagonistas y la primera vez que ella habla.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- Hay tres cinemáticas en `CINEMATICS` (`src/game/view/cinematic/cinematics.ts:30`). Otra es su tabla de planos, su arte y su entrada; el reproductor no cambia (ADR-0027).
- Las secuencias que son cinemática están en `CINEMATIC_STORIES` (`src/ui/story/stories.ts:238`), y su música, en `STORY_MUSIC` (`src/game/config/music.ts:140`).
- El aspecto de Moira está cerrado (T-095, MO-01 a MO-04): el pelo en tres mechones hasta el suelo, uno por torre; la cara, solo rasgos de luz; mangas abullonadas y manos estrechas.
- `herArt.ts` y `leavingArt.ts` pasan de 800 líneas y no pueden crecer: el arte nuevo va en su archivo.
- Solo la primera cinemática lleva voces (T-104).

## 2. Objetivos

- **Que ella dé miedo hablando bajo.**
- **Que se entienda que ahora los buscan.**
- **Que CryptoLocker quede plantado,** ocho brotes antes de pelear con él, con dos cosas: una mano y un manojo de llaves.

## 3. Alcance

**Incluye:** la cinemática de seis planos, con su arte, su música y sus sonidos; volver a verla desde "Historia"; `04-historia.md` y el ADR-0027 al día.

**No incluye:** el aspecto entero de CryptoLocker, Industroyer y Triton (se diseñan en sus brotes); sus voces.

## 4. Decisiones

Cerradas por Carmine el 26 dic 2026, las tres con la recomendación. Además: nadie lleva retrato. Moira habla con su placa y él, con «???»; en `STORIES` su paso es `faceless`.

| # | Pregunta | Opciones | Elegida | Decide |
|---|---|---|---|---|
| EG-01 | El guion y los planos de abajo | Aceptar o cambiar | Aceptar, tal cual | Carmine |
| EG-02 | ¿Con voces? | a) No, por ahora. b) Sí, Moira y CryptoLocker | a): la voz de Moira la va a oír el jugador hasta el final. Merece su propia prueba, como la de Boxer | Carmine |
| EG-03 | La música | a) Casi nada: un zumbido grave y las llaves, hasta el último plano. b) La de los jefes de la ciudad, «Darkling» | a): nadie grita en esta escena | Carmine |

### Planos

| Plano | Imagen | Quién | Español | Inglés |
|---|---|---|---|---|
| 1 | Negro. Rótulo de tebeo | | "Mientras tanto..." | "Meanwhile..." |
| 2 | La tercera torre. Moira de espaldas, el pelo en tres mechones hasta el suelo. Uno está apagado | Moira | "He perdido un hilo." | "I've lost a thread." |
| 3 | A los lados, quietas, dos siluetas humanas: una con un tridente, otra con una pértiga larga de apagar faroles | | | |
| 4 | En primer plano, solo una mano y un manojo de llaves | Moira | "Alguien ha destruido mi primera torre. Averigua quién." | "Someone has destroyed my first tower. Find out who." |
| 5 | Las llaves se cierran en el puño | CryptoLocker | "¿Y cuando lo encuentre?" | "And when I find them?" |
| 6 | Media cara de Moira; un ojo se enciende | Moira | "Ciérrale todas las puertas." | "Lock every door they have." |

Título para volver a verla: "El encargo" (*The errand*).

## 5. Criterios de aceptación

### Cuándo sale

- [x] Al vencer a Blaster por primera vez, después de las viñetas de T-114 y antes de la victoria. Luego, el aviso de beta mientras el 11 sea el último brote.
- [x] Vista una vez, no vuelve a salir sola. Se vuelve a ver desde "Historia", en el brote 11.
- [x] Quien ya venció a Blaster la ve una vez al entrar en el Invernadero.

### La escena

- [x] Seis planos, avanza sola y dura menos de 40 s en los dos idiomas. "Saltar", siempre a la vista.
- [x] En el plano 2 se cuentan tres mechones y se nota cuál está apagado, sin leer nada.
- [x] En el 3, las dos siluetas se distinguen por el tridente, la pértiga y la postura. Nadie las nombra.
- [x] A CryptoLocker no se le ve la cara, ni el cuerpo, ni sale su nombre.
- [x] En el 6 se ve media cara, con los rasgos de MO-02 y la costura de luz de MO-03.
- [x] El ojo se enciende una vez, sin destello.
- [x] Se ve a 1600 × 900, 812 × 375 y 568 × 320, en calidad baja y con "reducir movimiento".

### Calidad

- [x] La tabla de planos es pura y con test. El arte nuevo, en su archivo.
- [x] Sonidos con alternativas (regla 10): el hilo que se apaga, las llaves y el puño.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Quien no recuerde a Moira:** su nombre salió una vez, al vencer a Nimda. El rótulo del globo lo dice.
- **Las siluetas se fijan ahora.** Industroyer y Triton salen en los brotes 24 y 25: solo la postura y lo que llevan en la mano, nada que obligue después.
- **El mechón apagado** tiene que ser el mismo en todas las escenas que vengan. Se anota cuál en `04-historia.md`.

## 7. Objetivo final con ejemplos

- **En una frase:** el jugador cierra el brote creyendo que nadie sabe de ellos y, medio minuto después, sabe que sí.
- **Error a evitar:** que se vea la cara de CryptoLocker en un reflejo de las llaves.

## 8. Cómo probarlo (QA)

1. Vencer a Blaster con un perfil nuevo: viñetas, cinemática, victoria y aviso de beta, en ese orden.
2. Saltarla a la mitad y volver a verla desde "Historia".
3. Verla en inglés y en 568 × 320.

## 9. Cómo quedó (0.40.1)

- **Tabla y arte.** `errand.ts` (`ERRAND`), con los planos abiertos en `errandArt.ts`, los primeros planos en `errandCloseArt.ts`, los guardias en `errandGuards.ts` y la mano y las llaves en `errandHand.ts`. Sin tocar nada dura unos 31 s en los dos idiomas.
- **El mechón apagado es el primero** (`LOCKS_NOW`): de espaldas, el de la izquierda; de frente, el de la derecha de la imagen. Es el que se ve en el plano 6.
- **Los guardias** solo fijan la postura, el abrigo o la chaqueta y lo que llevan en la mano. Ni cara ni tocado: la chistera y el casco de sus propuestas siguen por decidir.
- **La escena se llama "La tercera torre"** (*The third tower*), en el rótulo de arriba a la izquierda. No estaba en el guion: lo piden todas las escenas menos la del negro.
- **Sin música.** `STORY_MUSIC` admite `null`: la del jefe se va y, al acabar, vuelve la que tocara. El zumbido (`cineHum`) lo pide cada plano con `hum` y se calla al entrar el último.
- **El orden al vencer:** fotos, cinemática, aviso de beta y victoria. El aviso ya salía antes del resumen de la victoria.
- **Falta oírlo.** Los cuatro sonidos se eligieron por sus medidas; cada uno tiene dos alternativas en `/tests/sonidos.html`.
