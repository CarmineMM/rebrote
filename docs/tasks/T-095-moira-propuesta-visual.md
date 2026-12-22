# [Arte] Moira: propuesta visual de su cara y su pelo

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-096
- **Origen:** conversaciones de diseño del 22 y 23 dic 2026; `docs/specs/13-la-ciudad-y-el-final.md` ("Moira")

## 1. Contexto

La IA ya tiene nombre: Moira. Carmine quiere adaptar un poco su aspecto: mantener el pelo larguísimo y concretar más la cara. La cinemática del brote 9 enseña un boceto de su rostro, así que hay que decidirlo antes.

Esta task es **solo la propuesta**, como los injertos (T-071). En el juego no cambia nada hasta elegir.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Su silueta está en `src/game/view/cinematic/aiArt.ts`: tres propuestas (`AI_DESIGNS`), de espaldas y de frente, y el juego usa la primera, la erguida (`AI_DESIGN`). Mide 626 unidades, ocho cabezas.
- Es una silueta casi negra (`AI_COLORS`) con los ojos verde azulados. **No tiene cara:** solo los ojos (`paintAiEyes`).
- El pelo sale de una lista de mechones (`strands`), que ya se encienden uno a uno (`paintLitStrand`). Agruparlos en tres es ordenar lo que hay.
- Sale en `rebellion` (de espaldas y de frente a contraluz) y en `leaving` (de lejos, en la torre). Las dos se quedan como están.
- Se ve en `/proposals/cinematica.html` y en el catálogo de personajes.
- `aiArt.ts` tiene 530 líneas: la cara va en un archivo nuevo.

## 2. Objetivos

- **Elegir viendo** su cara y cómo se reparte el pelo.
- **Que el pelo cuente la historia:** un mechón por torre, y se apaga cuando cae.
- **Que siga siendo ella:** quien vio las dos cinemáticas la reconoce.
- **Que valga para todo lo que viene:** el boceto del brote 9, la media cara del 11 y el combate final.

## 3. Alcance

**Incluye:** tres propuestas de cara y pelo; cada una de cuerpo entero (de espaldas y de frente), en primer plano, a media luz y como boceto en papel; el pelo con tres, dos, uno y ningún mechón encendido; pestaña nueva en `/proposals/cinematica.html`; el catálogo.

**No incluye:** cambiar `rebellion` ni `leaving`; animar la boca o que hable; su versión de jefe final; Industroyer, Triton y CryptoLocker.

## 4. Decisiones pendientes

Cerrado por Carmine (22 y 23 dic 2026): se llama Moira, es una mujer de aspecto humano, conserva el pelo larguísimo y se concreta un poco más la cara.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| MO-01 | El pelo | a) Suelto, en tres mechones que caen por separado hasta el suelo. b) Tres trenzas de cable. c) Como hoy, sin separar | a): cuenta las torres sin cambiar su silueta | Carmine |
| MO-02 | Cuánta cara se ve | a) Rasgos finos, dibujados solo con luz sobre la silueta oscura. b) Cara entera, con piel y color. c) Solo ojos y boca | a): concreta la cara y no la separa de lo que ya se vio | Carmine |
| MO-03 | Qué la delata | a) Un hilo de luz fino que le cruza la mejilla, como una costura. b) Los ojos y nada más. c) Placas en el cuello | a): es también la marca de los cuerpos que imprime | Carmine |
| MO-04 | Las manos | a) Siempre con un hilo entre los dedos. b) Quietas, como hoy | a) | Carmine |

## 5. Criterios de aceptación

- [ ] Tres propuestas, cada una con su letra, en una pestaña nueva de `/proposals/cinematica.html`, junto a la silueta de hoy.
- [ ] De cada una: cuerpo entero de espaldas y de frente, primer plano, media cara con un ojo encendido, y boceto a tinta sobre papel.
- [ ] El pelo se puede ver con tres, dos, uno y ningún mechón encendido.
- [ ] Proporciones humanas y realistas, adulta y serena. No es caricatura ni se parece a un personaje de otra obra.
- [ ] A 568 × 320 se reconoce por el pelo y los ojos.
- [ ] `rebellion` y `leaving` se ven igual que antes.
- [ ] La cara va en un archivo nuevo, sin Phaser, con la cabecera y `npm run mapa` pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] `npm test` y `npm run build` pasan. Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El valle inquietante:** una cara realista hecha con código puede quedar rara. Por eso la recomendación es sugerirla con luz.
- **Boxer, Patty y Ada son de dibujos animados** y ella no. Está decidido desde el principio y ayuda a que imponga; comprobar que en un mismo plano no parecen de dos juegos.
- **El boceto tiene que parecer hecho a mano,** no la misma imagen en sepia.

## 7. Objetivo final con ejemplos

- **Primer plano de la a):** oscuridad, dos ojos verde azulados, el perfil de la nariz y la boca en una línea de luz, y un hilo que baja por la mejilla.
- **De espaldas, tras el brote 9:** tres mechones hasta el suelo, uno apagado.
- **Error a evitar:** que al verla alguien pregunte "¿y esta quién es?".

## 8. Cómo probarlo (QA)

1. `npm run dev` y abrir `/proposals/cinematica.html`.
2. Comparar las tres con la de hoy, a tamaño grande y en móvil.
3. Volver a ver las dos cinemáticas: igual que siempre.
