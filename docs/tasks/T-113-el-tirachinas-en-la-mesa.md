# [Invernadero] El Tirachinas en la mesa de investigación: hacerlo y mejorarlo

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-111 y T-112
- **Bloquea a:** ninguna
- **Origen:** LC-12 y LC-13 (Carmine, 23 dic 2026); diseño en `docs/specs/17-tirachinas.md`

## 1. Contexto

En la mesa de investigación hay una ficha a oscuras desde T-083 (IN-07). Es el Tirachinas. Al vencer a Sasser se destapa, sin viñetas ni aviso: el jugador lo descubre.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- La ficha tapada es `is-mystery` (`src/ui/ResearchTable.tsx:58`), y su texto, `research.mystery`. Las demás hojas salen de `SHEETS` y son líneas de niveles (`ResearchSheet.tsx`).
- Cada investigación es una entrada de `RESEARCH` (`src/game/config/balance/shop.ts:71`), con su precio, sus engranajes y el jefe que la abre (`after`). Añadir una no cambia la forma del progreso.
- Las mejoras de la ballesta están en `WORKSHOP` y `UPGRADE_GADGET` (`src/game/core/workshop.ts:25`). Todas comparten los mismos precios y se pagan con engranajes: la liana, con semillas, es la primera que no.
- El "¡Nuevo!" de los sitios del Invernadero está en `src/ui/greenhouse/greenhouseSeen.ts` y se apaga al entrar una vez.
- Lo desbloqueado llega por los brotes (`unlockedNow` y `carriedFeatures`, `src/game/core/rounds.ts:289` y `305`). Esta es la primera pieza que llega por la mesa.

## 2. Objetivos

- **Que se descubra.** Es la pieza más importante de la segunda mitad y nadie la anuncia.
- **Que mejorarlo sea el proyecto de los próximos brotes,** no una tarde.
- **Que se note que es de las dos.**

## 3. Alcance

**Incluye:** destapar la ficha; el "¡Nuevo!" de la mesa; hacerlo; sus dos mejoras; que se note en la pieza; las docs (`mecanicas/interfaz-y-progreso.md` y `artilugios.md`).

**No incluye:** presentarlo en la historia (decidido que no); cambiar la ballesta.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TI-06 | ¿Cuánto cuesta hacerlo? | 6000 semillas y 150 engranajes | Así, PROVISIONAL: dos victorias repitiendo el brote 10 con el Refugio en marcha (estimado) | Carmine |
| TI-07 | ¿Cuánto cuestan las mejoras y qué dan? | Las de la tabla de la spec 17: 850 engranajes la horquilla y 45.000 semillas la liana | Así, PROVISIONAL: unas 14 victorias para tenerlo entero (estimado) | Carmine |
| TI-08 | ¿Dónde se mejora? | a) En su hoja de la mesa, las dos mejoras juntas. b) La horquilla en el Taller de Ada y la liana en el Laboratorio de Patty | a): partir una pieza en dos sitios obliga a ir y venir | Carmine |
| TI-09 | ¿Y si nadie lo ve? | a) Solo el "¡Nuevo!". b) Además, un comentario de Ada en el brote 11 | a), como se decidió. b) queda de repuesto si en las pruebas no entran | Carmine |

**A revisar aquí, su precio en la partida** (Carmine, 26 dic 2026): se queda en 250 monedas (0.39.1) y se vuelve a mirar cuando se pueda conseguir. Con 250, el bot con el Tirachinas entero gana 23 de 60 contra Blaster (54 a 200; 25 con disparadoras). Los números, en la spec 17.

## 5. Criterios de aceptación

### Descubrirlo

- [ ] Hasta vencer a Sasser, la ficha sigue tapada, igual que hoy.
- [ ] Al vencerlo, la mesa dice "¡Nuevo!" en el plano del Invernadero hasta que se entra. También para quien ya lo había vencido.
- [ ] La primera vez que se entra, la tela cae y se ve la hoja. No hay viñeta, ni aviso, ni cambia lo que dicen Patty y Ada en la victoria.
- [ ] En la mesa, la frase de Patty sobre "algo más tapado" deja de salir.

### Hacerlo

- [ ] La hoja enseña el dibujo, qué hace, "No alcanza a lo que tiene pegado" y el precio en semillas y engranajes. Si falta cualquiera de los dos, no se cobra nada.
- [ ] Hecho, su carta sale para elegir antes de cualquier brote, también al rejugar los de antes (regla 15).
- [ ] Dos clics seguidos no cobran dos veces.
- [ ] No cambia una partida a medias.

### Mejorarlo

- [ ] La misma hoja pasa a enseñar la horquilla y la liana, cada una con su nivel del 1 al 6, lo que da ahora, lo que dará y su precio, en su moneda.
- [ ] Son independientes y se compran en cualquier orden.
- [ ] Las mejoras se copian a la partida al empezarla, como las de la ballesta.
- [ ] Se nota en la pieza: la horquilla gana refuerzos de latón y la liana, vueltas y hojas.
- [ ] La mesa y el sitio en el plano dicen cuándo hay algo que se puede hacer o mejorar, como hoy.

### Calidad

- [ ] Números en `balance`, PROVISIONAL (regla 2). La regla, pura y con test.
- [ ] El precio en la partida, revisado con Carmine tras probarlo jugando.
- [ ] `PROGRESS_VERSION` no cambia: son entradas nuevas en lo que ya existe.
- [ ] La mesa, con una hoja que ocupa más, cabe en 812 × 375 y 568 × 320.
- [ ] Sonidos con alternativas (regla 10): la tela al caer y cada mejora. Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: algo nuevo que hacer es versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Lo guardado trae mejoras y no la pieza:** no puede pasar; si pasa, se ignoran.
- **El tope de engranajes es 99.999 y el de semillas, 999.999:** los precios caben de sobra.
- **El total del Taller** (`workshopTotal`) suma todas las mejoras por el mismo precio: con estas ya no vale así.
- **Quien no usa el Refugio** tarda mucho más: repetir el brote 10 da unas 630 semillas y 17 engranajes sin él (estimado). El Refugio está para eso, pero conviene mirarlo jugando.

## 7. Objetivo final con ejemplos

- **8000 semillas y 100 engranajes:** el botón de hacerlo, apagado, con los engranajes en rojo.
- **Horquilla en el nivel 3 y liana en el 1, con nivel base 6:** 942 de daño por vaina cada 3,2 s.
- **Error a evitar:** que al rejugar el brote 1 salga la ficha a oscuras otra vez.

## 8. Cómo probarlo (QA)

1. Con Nimda vencido y Sasser no, entrar en la mesa: la ficha sigue tapada.
2. Vencer a Sasser: ver el "¡Nuevo!", entrar y ver caer la tela.
3. Hacerlo, mejorar una vez cada cosa, y ver en la ficha del tablero los números nuevos.
4. Repetir en 568 × 320.
