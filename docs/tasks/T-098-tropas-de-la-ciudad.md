# [Tropas] Las tropas de la ciudad en el juego: la común, la acorazada y la que dispara

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-091 (elegir su aspecto y su nombre)
- **Bloquea a:** T-099
- **Origen:** conversación de diseño del 22 dic 2026; plan en `docs/specs/13-la-ciudad-y-el-final.md` ("Las tropas de la ciudad")

## 1. Contexto

Desde el brote 10 las tropas son otras, con las reglas de siempre y aspecto nuevo. Carmine decidió el 22 dic 2026 que su nivel 1 valga lo que el 5 de las de antes. Esta task mete en el juego las elegidas en T-091 (23 dic 2026): la hormiga con chapa (`capAnt`), el escarabajo con la tapa a la espalda (`lidShell`) y la araña con surtidor (`pumpSpider`). Su arte y su vista ya están en `src/game/view/cityTroops/`; se ven en `/proposals/bichos.html`. La que dispara de lejos espera a Blaster (brote 11).

Los nombres (*Capper*, *Lid* y *Sprayer*) son los propuestos en TC-06; si cambian, cambian aquí.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Las tropas son las claves de `ENEMIES` (`src/game/config/balance/enemies.ts:148`): `EnemyKind` sale de ahí. Varias comparten números (`copycat: WORM`).
- El nivel 5 multiplica la base por 5,29 (`enemyLevelFactor`, `src/game/core/combat.ts:289`), y luego va la fuerza de todos, 1,1.
- **Una tropa nueva se pintaría como gusano sin avisar en su sitio:** `WormKind` (`src/game/view/wormView.ts:32`) es "todas menos las de la lista". Hay que sacarlas de ahí y darles su vista, como `BugView` o `BrickView`.
- Quien se cubre tras un Brick lo dice con la postura (`enemyView.ts`): las nuevas también tienen que agacharse.
- Sus nombres y su ficha están en `src/i18n/`.

## 2. Objetivos

- **Tres tropas nuevas que se jueguen como las de siempre** y se vean como la ciudad.
- **Que la ficha diga la verdad:** nivel 1 con sus números, sin multiplicadores escondidos.
- **Que aguanten en masa:** la común sale a decenas.

## 3. Alcance

**Incluye:** las tres tropas en `ENEMIES`, con sus números; su vista, con andar, atacar, golpe, caída, frenado, quemado y a cubierto; su sonido; su nombre y su ficha; el catálogo; el bot; las docs (`mecanicas/enemigos.md`).

**No incluye:** la de larga distancia (brote 11); la voladora (12); tintes por brote (desde el 13); el guion del brote 10 (T-099).

## 4. Decisiones pendientes

Cerrado por Carmine: reglas reutilizadas y nivel 1 igual al 5 de las de antes (22 dic 2026); la familia es del sitio, no del virus (LC-05), y el Brick va cuatro niveles por encima (LC-03), aceptadas el 23 dic 2026.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TC-06 | Sus nombres (viene de T-091). En inglés en los dos idiomas | Común, *Capper*; acorazada, *Lid*; la que dispara, *Sprayer*, o uno que diga más de la araña y su surtidor. La de lejos, *Spotter*, para el brote 11 | Los propuestos | Carmine |
| CT-01 | Sus números | Común: 529 de vida, 265 de daño. Acorazada: 2117 y 265. La que dispara: 741 y 132, a 2,6 casillas. Velocidad, ritmo y monedas, los de las viejas | Así, PROVISIONAL | Carmine |
| CT-02 | ¿Suenan distinto? | a) Sonidos propios al morder, disparar y caer. b) Los de las viejas | a), al menos la acorazada: metal de tapa | Carmine |
| CT-03 | ¿Salen en el catálogo antes de verlas? | a) Como las demás: según la regla que ya sigue el catálogo. b) Ocultas hasta el brote 10 | a) | Carmine |

## 5. Criterios de aceptación

### Regla

- [ ] La vida y el daño de cada una en el nivel 1 son los de su equivalente vieja en el 5, con un margen del 1 %. Hay un test.
- [ ] Suben de nivel con la misma curva que las demás.
- [ ] Andan, muerden, disparan y se cubren tras el Brick como su equivalente.
- [ ] La acorazada no tiene escudo: las semillas le hacen el daño entero.
- [ ] Todo lo que ya existe les hace efecto: fuego, hielo, minas, granada, muro de hielo, rueda, abrojos y ballesta.
- [ ] Las tropas de los brotes 1 a 9 no cambian.

### Se ve y se cuenta

- [ ] Son las elegidas en T-091, con todos sus gestos.
- [ ] Nivel, aura, quemado, frenado y a cubierto se leen en las tres.
- [ ] Al tocarlas, su ficha dice qué hacen y sus números.
- [ ] Con 40 en pantalla el juego va igual de fluido que con 40 gusanos, en el móvil de referencia.
- [ ] Salen en el catálogo (regla 16).

### Calidad

- [ ] Números en `balance`, PROVISIONAL (regla 2).
- [ ] El arte, en archivos nuevos: `bugArt.ts` no puede crecer.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Redondeos:** 100 × 5,29 da 529. Que la ficha no enseñe decimales.
- **El jugador ve "nivel 1" y se confía.** Es lo que pidió Carmine, pero una de estas de nivel 1 pega como el nivel 5 de ayer. El aviso de la ronda 1 lo dice (T-099).
- **La que dispara y las minas:** se para a más distancia de la que detecta una mina, como el escupidor.

## 7. Objetivo final con ejemplos

| Tropa | Nivel | Vida con la fuerza de todos |
|---|---|---|
| Común | 1 | 582, como un gusano de nivel 5 |
| Común | 3 | 1458 |
| Acorazada | 1 | 2328, como un acorazado de nivel 5 |
| Acorazada | 4 | 8188 |

- **Error a evitar:** que una tropa nueva salga pintada como un gusano porque su vista no se registró.

## 8. Cómo probarlo (QA)

1. Catálogo: mirar las tres, en los niveles 1, 5 y 10.
2. Comparar la ficha de la común de nivel 1 con la del gusano de nivel 5.
3. Ponerlas detrás de un Brick, quemarlas y frenarlas.
4. Jugar una ronda del brote 4: todo igual.
