# [Artilugios] El Tirachinas alcanza a lo que vuela

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-117 y T-122
- **Bloquea a:** T-125
- **Origen:** pedido por Carmine (28 dic 2026), cambia SL-11; diseño y simulación en `docs/specs/19-piezas-del-aire.md`

## 1. Contexto

El Tirachinas lanza en arco, por encima de todo. Que no alcanzara a lo que vuela costaba explicarlo. Desde ahora le da, y es lo que Ada le estaba enseñando mientras faltó en el brote de Slammer.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- A quién apunta lo decide `podTarget` (`src/game/core/pods.ts`): el primero de su carril a 2 casillas o más. Deja fuera lo que esté fuera de alcance (`isOutOfReach`).
- La vaina sigue a su blanco 0,9 s y revienta en una zona de su carril: el blanco, todo el daño; los demás, la mitad (`SLINGSHOT.splashShare`, `src/game/config/balance/gadgets.ts`).
- Con el nivel base 10 su vaina hace 3572 recién hecho y 7144 con la horquilla entera. Una Dropper de nivel 10 tiene 5476 de vida.

## 2. Objetivos

- **Que alcance arriba** y se vea.
- **Que la antiaérea siga mereciendo su hueco.**
- **Que no cambie los brotes 1 a 11.**

## 3. Alcance

**Incluye:** apuntar, seguir y reventar en lo que vuela; el daño arriba; su ficha y su hoja; el dibujo del reventón en alto; el bot y la simulación.

**No incluye:** dejarlo fuera del brote 12 (T-122).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SL-11 | ¿Alcanza a lo que vuela? | **Cerrada (28 dic 2026):** sí (el 23 dic se había cerrado que no) | Cerrada | **Carmine (28 dic 2026)** |
| TI-10 | ¿Con cuánto daño? | a) La mitad. b) Todo | a): con b), entero y sin antiaérea se ganan 53 de 60 en el brote 12, y nadie volvería a llevarla. Con a), 15 | Carmine |
| TI-11 | ¿A los que saltan también? | a) No, como hoy. b) Sí | a): no cambia los brotes 2 a 4, que decide solo Carmine (regla 21) | Carmine |

## 5. Criterios de aceptación

- [ ] Apunta al primero de su carril a 2 casillas o más, vaya por el suelo o volando.
- [ ] Lo que vuela se lleva la parte de TI-10, sea su blanco o esté en la zona. Lo del suelo, lo de siempre.
- [ ] La vaina que sigue a una voladora revienta a su altura y se ve que le da.
- [ ] El fuego y el hielo de una vaina infundida no prenden en lo que vuela.
- [ ] Le da a Dropper, a las copias de Slammer y a Slammer mientras vuela.
- [ ] No le da a quien está a mitad de un salto (TI-11).
- [ ] Su ficha y su hoja de la mesa dicen que alcanza a lo que vuela, y cuánto.

### Calidad

- [ ] La parte de daño, en `balance`, PROVISIONAL (regla 2). La regla, con test.
- [ ] Los brotes 1 a 11 dan lo mismo en `npm run sim` que antes: no tienen voladoras.
- [ ] Simulación del brote 12 ya vencido, con nivel base 10 y 11 y el Tirachinas entero: sin antiaérea gana menos de la mitad de lo que se gana con ella.
- [ ] `mecanicas/artilugios.md` y `17-tirachinas.md` al día. Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Una voladora le distrae** de un Brick que está más lejos. Es el precio de llevarlo solo.
- **Muy cerca:** a menos de 2 casillas no apunta, tampoco arriba. Una Dropper justo encima se le escapa.
- **Con el nivel base 15 y entero,** la mitad sigue siendo mucho. Se mira al diseñar el brote 13.

## 7. Objetivo final con ejemplos

- **Entero, nivel base 10, contra una Dropper de nivel 10 (5476):** 3572 por vaina: cae a la segunda.
- **La misma en el carril de al lado:** no le hace nada. La antiaérea sí llegaría.
- **Error a evitar:** una vaina que revienta en el césped mientras la voladora pasa por encima y pierde vida.

## 8. Cómo probarlo (QA)

1. Con Slammer vencido, jugar el 12 con Tirachinas y paraguas, sin antiaérea.
2. Rejugar el brote 3 y ver que no da a un Skipper en pleno salto.
3. Infundirlo con hielo y ver que la voladora no se frena.
