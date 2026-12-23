# [Jefe] Sasser, el Reinicio: cancelar la cuenta

- **Estado:** En curso (23 dic 2026): hecho y probado; falta que Carmine elija el aspecto (SS-10)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-099 y T-100
- **Bloquea a:** T-102 y el brote 11
- **Origen:** conversación de diseño del 23 dic 2026; diseño en `docs/specs/15-brote-10-sasser.md` ("El jefe")

## 1. Contexto

El primer jefe de la ciudad. Reinicia la pelea cada poco, y al original se le podía parar si uno se daba prisa: aquí también.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Los jefes van en `BossKind` (`src/game/core/combat.ts:35`), con sus números en `ENEMIES` y `src/game/config/balance/bosses.ts`. Los de los brotes 5 a 7 tienen sus reglas en archivos propios.
- El jefe sale siempre, aunque el tablero esté en el tope, y al caer caen todos con él y no salen más refuerzos (`bossFallen`, `rounds.ts:528`).
- Referencias: Chernobyl anda a 0,05 casillas/s; Code Red tiene 45.000 de vida y Nimda, 55.000, de los que 12.000 son a pie (T-094).
- En la mesa de investigación hay una ficha a oscuras para el Tirachinas (IN-07, T-083).

## 2. Objetivos

- **Que los ocho segundos cambien de sentido:** en las rondas, guardar; aquí, pegarle.
- **Que cancelar se sienta:** un golpe, un silencio y un respiro.
- **Que no se alargue:** cada tropa se levanta una vez, y a él no le vuelve la vida.

## 3. Alcance

**Incluye:** sus reglas en `core` con test; sus números; el guion de la ronda 8; tres propuestas de aspecto; su barra; su ficha y sus frases; sonidos; el catálogo; el bot y la simulación; el brote abierto en la ruta; las docs.

**No incluye:** las viñetas (T-102); el Tirachinas, que tendrá su spec: hasta entonces la ficha de la mesa sigue a oscuras.

## 4. Decisiones

SS-06 a SS-09, cerradas por Carmine el 23 dic 2026. **SS-10 sigue abierta:** el juego lleva la recomendada, la a).

| # | Pregunta | Opciones | Recomendación | Decisión |
|---|---|---|---|---|
| SS-06 | Su nombre | a) "Sasser, el Apagón" (*Sasser, the Blackout*). b) Otro | a), el de la lista | **"Sasser, el Reinicio"** (*Sasser, the Reboot*) |
| SS-07 | Cómo pelea | a) Anda, se para, cuenta 8 s y reinicia; se cancela haciéndole daño. b) Igual, sin poder cancelarlo. c) Apaga plantas | a): b) solo se aguanta, y c) es Blaster | **a)** |
| SS-08 | Sus números | 45.000 de vida (49.500 con la fuerza de todos), 0,05 casillas/s, muerde como una acorazada de nivel 1. Una cuenta cada 18 s; por debajo de un tercio de la vida, cada 12. Entra a los 10 s de la ronda | Así, PROVISIONAL: 90 s de combate con nivel base 6 | **Los de la task** |
| SS-09 | Cuánto cuesta cancelar y qué se gana | 3000 de vida la primera vez y 1000 más cada una. Se gana que las siluetas se deshagan y 4 s de aturdimiento | Así, PROVISIONAL. Es lo que menos se puede medir sin jugar | **3000 y 1000 más cada vez** |
| SS-10 | Aspecto | Tres propuestas en `/proposals/jefes.html`: a) un gusano de luz con ocho farolillos en el lomo, que se apagan uno a uno; b) un gusano que lleva una farola a cuestas, como un caracol; c) un gusano cable, con enchufe en la cola y un interruptor en la cabeza | a): la cuenta es su propio cuerpo y se lee sin mirar arriba | Pendiente |

## 5. Criterios de aceptación

### La pelea

- [x] Entra por la derecha tras su escolta, por el carril del centro.
- [x] Anda hacia el jardín y muerde lo que lo para. Si cruza, se pierde.
- [x] A la hora de SS-08 se para, enciende sus luces y empieza la cuenta de T-100.
- [x] Si durante la cuenta pierde lo que marca SS-09, se cancela: las siluetas se deshacen, no hay apagón y se queda aturdido. La siguiente cuenta espera su turno entero.
- [x] Cuenta todo el daño que recibe: semillas, virotes, quemadura, granada, minas e ingenios.
- [x] Si nadie lo cancela, reinicio. Él no recupera vida.
- [x] El hielo lo frena al andar y no alarga ni acorta la cuenta. Un muro lo para.
- [x] Al vencerlo, aunque sea a mitad de una cuenta, caen todos, no se levanta nadie y se gana el brote.

### Se ve, se oye y se cuenta

- [x] Durante la cuenta, su barra enseña cuánto falta para cancelar, sin leer números.
- [x] Cancelar se nota: las luces revientan, un golpe seco y se queda bizco.
- [x] Frases: al entrar, "Guarden lo que estén haciendo."; al contar, "Se apagará en ocho..."; al reiniciar, "¿Por dónde íbamos?"; al cancelarlo, "¡Eh! ¡Que no había terminado!"; al caer, "Buenas... noches..."
- [x] Su ficha dice que se puede cancelar y que lo que cae mientras cuenta se levanta.
- [x] Sonidos con alternativas (regla 10).

### Calidad

- [x] Reglas en archivos nuevos de `core`, puras y con test; números en `balance`, PROVISIONAL. Sube `SAVE_VERSION`.
- [x] El brote 10 se abre en la ruta al vencer a Nimda y el aviso de beta pasa a salir tras vencerlo a él.
- [x] Catálogo: `BOSS_NUMBERS` y `ENRAGES` (regla 16).
- [x] Simulación con nivel base 5, 6, 7 y 8, y con un bot que guarda la granada para cancelar. Objetivo: con nivel base 6, entre 8 y 10 de 10; con el 5, entre 3 y 6; combate de 60 a 150 s. Si se sale, se avisa a Carmine. Con el 5 sale 6,7 (ver "Qué se hizo").
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: un brote y su jefe, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Un Brick delante de él** se come las semillas y no deja cancelar. Está bien: para eso están la ballesta, la granada y la mina. Pero solo se levanta una vez.
- **Cancelar por casualidad.** Con nivel base 6 el bot cancela dos de cada tres sin buscarlo. Si las personas también, sube el umbral.
- **Que no compense cancelar.** Quitarle la opción al bot no cambia sus victorias. Si al jugar tampoco se nota, la perilla es lo que se gana: que aturdido reciba el doble de daño.
- **Con nivel base 8 cae en 48 s.** Buena recompensa; no se le sube la vida sin límite.
- **Se parece a Code Red** en que también se para. Lo separan las luces, las siluetas y que aquí parado es cuando más peligro tiene.

## 7. Objetivo final con ejemplos

- **Primera cuenta:** cuatro disparadoras en su carril y una granada le quitan 3300 en seis segundos. "¡Eh! ¡Que no había terminado!" Tres siluetas se deshacen.
- **Segunda:** ya pide 4000. Hay un Brick delante y no llega. Se va la luz y se levantan cinco.
- **Al borde:** le quedan 900 de vida, cae a mitad de la cuenta y se gana, con seis siluetas en el suelo.
- **Error a evitar:** ganar y que las siluetas se levanten detrás del cartel de victoria.

## 8. Cómo probarlo (QA)

1. `?brote=10&nivelbase=6` y llegar a la ronda 8.
2. Cancelar una cuenta y dejar pasar otra.
3. Ponerle un muro y un muro de hielo.
4. Dejar que cruce: se pierde.
5. Guardar y cargar a mitad de la cuenta y mientras está aturdido.
6. `/catalog/jefes.html` y `/proposals/jefes.html`.

## 9. Qué se hizo

- **Reglas:** `src/game/core/rebootFight.ts` (`stepRebootFight`), con 23 tests. Anda, cuenta o está aturdido (`RoundState.rebootFight`). El daño para cancelar se mide con la vida que tenía al empezar a contar, así que vale venga de donde venga. `SAVE_VERSION` sube a 39.
- **Números:** `ENEMIES.sasser` y `SASSER`, PROVISIONAL. La ronda 8 lo saca a los 10 s por el carril del centro.
- **Vista:** `SasserView`, `SasserFigure`, `sasserRig.ts` y `sasserArt.ts`. La sombra provisional de T-100 se quitó: asomado es él (`SasserOmen`).
- **Barra:** un medidor ámbar debajo de la vida, que se llena al pegarle mientras cuenta.
- **Sonidos:** cinco, con dos alternativas cada uno en `/tests/sonidos.html`. Son los recomendados hasta que Carmine los oiga.
- **Ruta:** el brote 10 se abre al vencer a Nimda y el aviso de beta sale tras vencer a Sasser.
- **Simulación** (tabla en la spec 15): con nivel base 6, 24 de 24 y 91 s de pelea. Con el 5, 16 de 24: 6,7 de cada 10, algo por encima de lo pedido. Con el 7 y el 8, 24 de 24 en 55 y 36 s.
- **Cancelar por casualidad** (sección 6): el bot cancela unas dos cuentas por pelea sin buscarlo. Subir el precio a 4000, 5000 o 6000 no cambia las victorias, así que se queda en 3000 hasta jugarlo.
- **Visto en el juego** en 1600 × 900, 812 × 375 y 568 × 320, en Bajo y en Ultra: cancelar (también con la granada), dejar pasar la cuenta, el muro y el muro de hielo, cruzar, vencerlo a media cuenta, guardar y cargar contando y aturdido, la ficha y el inglés. Falta probarlo en un móvil de verdad.
