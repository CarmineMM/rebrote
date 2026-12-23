# [Tropas] Las tropas de la ciudad en el juego: la común, la acorazada y la que dispara

- **Estado:** Completada (23 dic 2026, 0.33.5)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-091 (elegir su aspecto y su nombre)
- **Bloquea a:** T-099
- **Origen:** conversación de diseño del 22 dic 2026; plan en `docs/specs/13-la-ciudad-y-el-final.md` ("Las tropas de la ciudad")

## 1. Contexto

Desde el brote 10 las tropas son otras, con las reglas de siempre y aspecto nuevo. Carmine decidió el 22 dic 2026 que su nivel 1 valga lo que el 5 de las de antes. Esta task mete en el juego las elegidas en T-091 (23 dic 2026): la hormiga con chapa (`capAnt`), el escarabajo con la tapa a la espalda (`lidShell`) y la araña con surtidor (`pumpSpider`). Su arte y su vista ya están en `src/game/view/cityTroops/`; se ven en `/proposals/bichos.html`. La que dispara de lejos espera a Blaster (brote 11).

Los nombres, *Capper*, *Lid* y *Sprayer*, los cerró Carmine el 23 dic 2026 (TC-06), iguales en los dos idiomas.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Las tropas son las claves de `ENEMIES` (`src/game/config/balance/enemies.ts:148`): `EnemyKind` sale de ahí. Varias comparten números (`copycat: WORM`).
- El nivel 5 multiplica la base por 5,29 (`enemyLevelFactor`, `src/game/core/combat.ts:289`), y luego va la fuerza de todos, 1,1.
- **Una tropa nueva no compila sin su vista:** `WormKind` (`src/game/view/wormView.ts:32`) es "todas menos las de la lista" y `KIND_LOOK` pide un aspecto para cada una (al escribir la task se creía que saldría pintada de gusano sin avisar). Hay que sacarlas de ahí y darles su vista, como `BugView` o `BrickView`.
- Quien se cubre tras un Brick lo dice con la postura (`enemyView.ts`): las nuevas también tienen que agacharse.
- Sus nombres y su ficha están en `src/i18n/`.

## 2. Objetivos

- **Tres tropas nuevas que se jueguen como las de siempre** y se vean como la ciudad.
- **Que la ficha diga la verdad:** nivel 1 con sus números, sin multiplicadores escondidos.
- **Que aguanten en masa:** la común sale a decenas.

## 3. Alcance

**Incluye:** las tres tropas en `ENEMIES`, con sus números; su vista, con andar, atacar, golpe, caída, frenado, quemado y a cubierto; su sonido; su nombre y su ficha; el catálogo; el bot; las docs (`mecanicas/enemigos.md`).

**No incluye:** la de larga distancia (brote 11); la voladora (12); tintes por brote (desde el 13); el guion del brote 10 (T-099).

## 4. Decisiones

Cerrado por Carmine: reglas reutilizadas y nivel 1 igual al 5 de las de antes (22 dic 2026); la familia es del sitio, no del virus (LC-05), y el Brick va cuatro niveles por encima (LC-03), aceptadas el 23 dic 2026.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CT-01 | Sus números | **Cerrada, PROVISIONAL:** redondos en vez de exactos (529, 2117, 741 y 132). Capper, 530 de vida y 265 de daño; Lid, 2120 y 265; Sprayer, 740 y 130, a 2,6 casillas. Velocidad, ritmo y monedas, los de las viejas | Cerrada | **Carmine (23 dic 2026)** |
| CT-02 | ¿Suenan distinto? | **Cerrada:** a) sonidos propios para las tres | Cerrada | **Carmine (23 dic 2026)** |
| CT-03 | ¿Salen en el catálogo antes de verlas? | **Cerrada:** sí, en un apartado nuevo, "Sin brote" (el catálogo solo enseñaba las que están en un guion). Pasan solas a su brote cuando T-099 las saque | Cerrada | **Carmine (23 dic 2026)** |

## 5. Criterios de aceptación

### Regla

- [x] La vida y el daño de cada una en el nivel 1 son los de su equivalente vieja en el 5, con un margen del 2 % (eran un 1 %; el redondeo de CT-01 deja el daño del Sprayer un 1,7 % por debajo). Hay un test.
- [x] Suben de nivel con la misma curva que las demás.
- [x] Andan, muerden, disparan y se cubren tras el Brick como su equivalente.
- [x] La acorazada no tiene escudo: las semillas le hacen el daño entero.
- [x] Todo lo que ya existe les hace efecto: fuego, hielo, minas, granada, muro de hielo, rueda, abrojos y ballesta.
- [x] Las tropas de los brotes 1 a 9 no cambian.

### Se ve y se cuenta

- [x] Son las elegidas en T-091, con todos sus gestos.
- [x] Nivel, aura, quemado, frenado y a cubierto se leen en las tres.
- [x] Al tocarlas, su ficha dice qué hacen y sus números.
- [x] Con 40 en pantalla el juego va igual de fluido que con 40 gusanos. Medido en el portátil (sección 9); en el móvil de referencia no se ha medido: queda para el QA de Carmine.
- [x] Salen en el catálogo (regla 16).

### Calidad

- [x] Números en `balance`, PROVISIONAL (regla 2).
- [x] El arte, en archivos nuevos: `bugArt.ts` no puede crecer.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Redondeos:** la vida es redonda en la base y la ficha la enseña sin decimales; el daño lleva uno con la fuerza de todos (291,5), como el de las demás.
- **El jugador ve "nivel 1" y se confía.** Es lo que pidió Carmine, pero una de estas de nivel 1 pega como el nivel 5 de ayer. El aviso de la ronda 1 lo dice (T-099).
- **La que dispara y las minas:** se para a más distancia de la que detecta una mina, como el escupidor.

## 7. Objetivo final con ejemplos

| Tropa | Nivel | Vida con la fuerza de todos |
|---|---|---|
| Común (Capper) | 1 | 583, como un gusano de nivel 5 (582) |
| Común (Capper) | 3 | 1460 |
| Acorazada (Lid) | 1 | 2332, como un acorazado de nivel 5 (2328) |
| Acorazada (Lid) | 4 | 8201 |
| La que dispara (Sprayer) | 1 | 814, como un escupidor de nivel 5 (815) |

- **Error a evitar:** que una tropa nueva salga pintada como un gusano.

## 8. Cómo probarlo (QA)

1. Catálogo: mirar las tres, en los niveles 1, 5 y 10.
2. Comparar la ficha de la común de nivel 1 con la del gusano de nivel 5.
3. Ponerlas detrás de un Brick, quemarlas y frenarlas.
4. Jugar una ronda del brote 4: todo igual.

## 9. Qué se hizo y qué queda

- **Reglas.** Ninguna nueva: atacan, se cubren y sufren efectos como su equivalente. `cityTroops.test.ts` juega partidas gemelas, la misma escena con la vieja y con la nueva, y las compara paso a paso.
- **El disparo del Sprayer** sale de la boca de su manguera. Para pintarlo, la partida guarda quién disparó (`Spit.by`): `SAVE_VERSION` sube a 37 y las partidas a medias de antes no se cargan.
- **Rendimiento** (escenas E8 y E9 de la prueba, 40 gusanos y 40 Capper; Chrome sin ventana, 3 pasadas de 8 s): 60 fps las dos en la RTX 4060 a 1920 × 1080 (Bajo y Ultra) y en la gráfica integrada Intel a 812 × 375 (Bajo y Medio), con las mismas llamadas de dibujo y ninguna textura subida mientras se mide. El Capper gasta algo más de JavaScript por fotograma: en la Intel, 1,8 ms frente a 1,3 en Bajo y 1,9 frente a 1,5 en Medio, donde el 1 % más lento baja de 53 a 47,5 fps.
- **Visto** en el catálogo (niveles 1, 5 y 10, cada botón), en una partida del brote 9 en Ultra (detrás de un Brick, quemadas, frenadas, disparando) y en las fichas, en español e inglés, a 1600 × 900, 812 × 375 y 568 × 320 en Bajo. La primera ronda del brote 4 sale como siempre.
- **Queda para el QA de Carmine:** oír los ocho sonidos en `/tests/sonidos.html` (con dos alternativas cada uno; puestos los recomendados) y la fluidez en un móvil de verdad.
- **Para T-099:** al sacarlas en el guion del brote 10, `roster.test.ts` deja de esperarlas en "Sin brote".
