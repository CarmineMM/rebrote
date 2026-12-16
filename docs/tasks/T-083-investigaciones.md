# [Invernadero] La mesa de investigación: disparadoras hasta el nivel 10

<!-- Estado: "En curso" al empezar; "Completada (fecha, versión)" al cerrar (CLAUDE.md). Se cambia también en la tabla de README.md y, al cerrarla, su fila pasa a completadas.md. -->

- **Estado:** Completada (16 dic 2026, 0.27.0)
- **Prioridad:** Alta
- **Tamaño estimado:** M
- **Depende de:** T-074 (el plano del Invernadero), T-079 (el brote 7 con sus tropas del 8 al 10)
- **Bloquea a:** la task del Tirachinas (aún sin número), que destapa la ficha oscura de la mesa
- **Origen:** conversación con Carmine del 16 dic 2026, tras ver que el brote 7, con las tropas del 8 al 10, casi no se gana con las disparadoras topadas en el 5

## 1. Contexto

Con las tropas del brote 7 subidas al nivel 8 como mínimo (16 dic 2026), la simulación decía que el bot casi no gana: 0 de 10 con nivel base 1 y 3, y 1 de 10 con nivel base 5. Las disparadoras seguían topadas en el 5 hasta el final del brote 8 (B7-05). Carmine pidió una mesa de investigación en el Invernadero, donde Patty y Ada investigan formas nuevas de pelear contra los virus. La primera investigación son las disparadoras hasta el nivel 10, unas 3000 semillas, tras superar el brote 6. Al lado aparece, a oscuras y sin silueta, la planta nueva que estaba planeada (el Tirachinas), que se podrá fabricar cuando esté disponible. En la misma conversación pidió bajar un 30 % la tasa con la que suben los precios del vivero.

Hoy (comprobado el 16 dic 2026, en 0.26.0):

- El tope de nivel de las disparadoras es el 5 en todos los brotes: lo pone la ronda 1 del brote 1 (`creeperRounds.ts`, `levelCap: 5`) y vale para los siguientes (`levelCapAt`, `src/game/core/rounds.ts`).
- El vivero sube el nivel base del 1 al 5 por 1500, 3000, 5500 y 10.000 semillas (`BASE_LEVEL` en `src/game/config/balance/shop.ts`); cada paso cuesta un 88 % más que el anterior, de media.
- El plano del Invernadero tiene tres sitios (`GREENHOUSE.spots` en `src/game/view/greenhouseArt.ts`); el Taller y el Refugio aparecen al vencer a Melissa.
- El Tirachinas está decidido en `docs/specs/03-ruta-de-brotes.md` (al vencer el brote 10), sin números ni task.

## 2. Objetivos

- Un sitio nuevo en el plano, la mesa de investigación, que llevan Patty y Ada juntas.
- La investigación "Disparadoras hasta el nivel 10": sube el tope de nivel al 10 en todas las partidas y deja pasar del 5 el nivel base del vivero.
- La planta nueva, a oscuras, en la mesa.
- Los precios del vivero con la tasa nueva.

## 3. Alcance

**Incluye:** las reglas de investigar (`core/research.ts`), el progreso y la partida guardada, el tope de la partida y su aviso, el nivel base hasta el 10, la mesa en el plano y su panel, Patty y Ada hablando por turno, los textos en los dos idiomas, el sonido, la simulación del brote 7 con el tope 10 y la documentación.

**No incluye:** el Tirachinas (sus reglas, su dibujo y su investigación llegan con su task); cambiar los niveles de las tropas del brote 7.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IN-01 | ¿Dónde van las investigaciones? | **Cerrada (16 dic 2026):** a) una mesa en el plano del Invernadero, de Patty y Ada; b) una pestaña en el Laboratorio de Patty; c) las dos. Carmine: a) | Cerrada | Carmine |
| IN-02 | ¿Dónde vale el tope 10? | **Cerrada (16 dic 2026):** a) en todos los brotes, también al rejugar los de antes (sustituye a B7-05); b) solo desde el brote 7. Carmine: a) | Cerrada | Carmine |
| IN-03 | ¿El nivel base pasa del 5? | **Cerrada (16 dic 2026):** a) se queda en el 5; b) llega al 10. Carmine: b). Pasar del 5 pide la investigación, para que ninguna planta nazca por encima del tope | Cerrada | Carmine |
| IN-04 | Precios del vivero | **Cerrada (16 dic 2026):** Carmine pidió bajar un 40 % la tasa de aumento y luego lo dejó en un 30 %, "que siga siendo un poco difícil": del 88 % al 62 %, desde los mismos 1500 del paso al 2 | Cerrada | Carmine |
| IN-05 | Precios del 6 al 10 | **Cerrada (16 dic 2026):** con la misma tasa, la que pidió Carmine: 10.300, 16.700, 27.100, 43.900 y 71.200. PROVISIONAL: frente a lo que dan los brotes (unas 13.000 semillas de primeras victorias tras el brote 10), del 6 al 10 cuesta mucho; se le enseña a Carmine | Cerrada | Carmine |
| IN-06 | ¿Cuándo aparece la mesa? | **Cerrada (16 dic 2026):** con el Taller y el Refugio, al vencer a Melissa ("una vez superado el brote 6") | Cerrada | Carmine |
| IN-07 | La planta nueva | **Cerrada (16 dic 2026):** una ficha a oscuras, "sin silueta ni nada"; se destapa y se fabrica en la mesa cuando llegue su task | Cerrada | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Investigar `level10` cuesta 3000 semillas, solo con Melissa vencida, una vez; dos clics seguidos cobran una vez.
- [x] Con `level10`, el tope de nivel es el 10 en todos los brotes y rondas; sin ella, el 5 de siempre.
- [x] El nivel base llega al 10 con la investigación; sin ella, en el 5 dice "Máximo" (o "Máximo por ahora" con la mesa ya abierta) y no cobra.
- [x] Los precios del vivero crecen un 62 % por paso desde 1500, redondeados a 100.
- [x] El aviso de la ronda que trae subir de nivel dice el tope de verdad.
- [x] El progreso y la partida guardada guardan lo investigado (`PROGRESS_VERSION` 11, `SAVE_VERSION` 24); lo que no existe no se carga.

### Aspecto

- [x] La mesa en el plano, entre el Laboratorio y el Taller, con su rótulo "Investigaciones", "¡Nuevo!" y el punto dorado.
- [x] Al ir, Patty y Ada juntas, hablando por turno; en el móvil, en la barra.
- [x] El panel: la hoja de la investigación, con su sello al investigarla, y la ficha oscura sin silueta.
- [x] Probado a 1600 × 900 en Ultra, a 812 × 375 y a 568 × 320.

### Calidad

- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Cómo quedó (16 dic 2026)

- **Simulación del brote 7 con el tope 10** (bot con área y 3 cañones, 10 partidas por caso, sin jefe; tabla en `docs/specs/11-brote-7-chernobyl.md`): con nivel base 5 sigue ganando 1 de 10 (0 con ballestas), porque cae en las primeras rondas antes de poder subir de nivel; con nivel base 6, 10 de 10 (9 con ballestas), y del 7 en adelante, siempre. Ninguna ronda pasa de 4 minutos. Queda para Carmine decidir si el brote 7 pide tanto vivero.
- **Sonido:** investigar suena como un desbloqueo, con el efecto que ya había (`unlock`): no hizo falta uno nuevo.
