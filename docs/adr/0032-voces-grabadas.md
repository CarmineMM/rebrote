# ADR-0032: Voces grabadas en las cinemáticas

- **Estado:** Aceptada
- **Fecha:** 2026-12-23
- **Modifica:** ADR-0027 (con voz, la narración va a su paso y el plano avanza solo), ADR-0022 (la música sube y baja con la voz) y ADR-0021 (otra caché, la de las voces)

## Contexto

Las cinemáticas se cuentan con música y texto letra a letra. Carmine quiere que Boxer narre la de la rebelión en voz alta, en español y en inglés (T-104), y que después puedan hablar las demás.

Lo que condiciona:
- El juego no tiene servidor (ADR-0001): no puede pedir voces a un servicio, y una clave no puede ir ni en el repositorio ni en el juego.
- El texto sale el doble de rápido que la voz, y cada plano está pensado para esperar un toque.
- La misma voz con la misma frase no sale dos veces igual, y una voz diseñada caduca si no se usa. Lo que hay que conservar son las grabaciones.
- Subir la velocidad al reproducir con Web Audio sube también el tono.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| La voz del navegador (`speechSynthesis`) | Nada que grabar ni descargar | Distinta en cada aparato, sin carácter, y a veces no hay |
| Generarla al jugar | Cualquier texto, también el nombre del jugador | Pide red, clave y servidor; cada vez suena distinta |
| Grabada, como archivos del juego | Suena siempre igual y sin conexión; se elige de oído | Cambiar una frase obliga a grabarla otra vez; pesa |

## Decisión

Voces grabadas, elegidas de oído por Carmine y fabricadas con `npm run audio`. Solo hablan las cinemáticas: ni las viñetas, ni los comentarios, ni los tours.

- **De dónde salen.** Se generan fuera del juego con Gemini. Los originales van en `audio-lab/voces/`, con su voz, modelo y estilo anotados en su `README.md`, y no se modifican.
- **El guion grabado** está en `scripts/audio/narrationManifest.ts`, letra a letra. Un test lo compara con `es.ts` y `en.ts`: si la frase cambia, falla y dice qué plano hay que volver a grabar.
- **El ritmo se da al fabricar** (`NARRATION_VOICES` en `src/game/config/narration.ts`): velocidad y pausa más larga, por voz y, si hace falta, por plano. La velocidad se aplica con `atempo`, que no cambia el tono. Las dos van a velocidad 1. A la inglesa se le recortan las pausas a 0,32 s (VZ-02); la española va como se grabó (24 dic 2026).
- **Lo que el juego sabe de cada frase** (cuánto dura, dónde calla y su huella) lo escribe `npm run audio` en `narrationLines.ts`. Con eso el texto y la boca van al paso de la voz sin analizar el audio al jugar: cada punto o dos puntos se ata a la pausa que hace la voz.
- **Un motor aparte en el mismo contexto** (`src/game/audio/narration.ts`), como la música: nace con el primer gesto, se calla con la pestaña oculta y el aviso de girar, y tiene su control, "Voces" (VZ-06). Lo que decide va en reglas puras (`narrationCues.ts`).
- **La voz manda en el plano.** Pasa solo 0,9 s después de callarse (VZ-04) y nunca antes de que acabe lo que se ve. El primer toque completa el texto y la voz sigue; el segundo la corta y pasa (VZ-05).
- **La música se aparta:** 1,5 veces su volumen entre frases y 0,75 mientras habla (VZ-03, provisional).
- **Sin voz, como antes.** Con "Voces" a 0, o si el archivo no llega, no se decodifica o se corta, ese plano va a su ritmo de siempre y espera el toque.
- **Descarga.** Solo el idioma en curso, en la ronda del jefe o al entrar al Invernadero, según lo que vaya a salir. No va en lo que se baja al instalar: se guarda en su propia caché (`NARRATION_CACHE`) al bajarla, con su huella.
- **Créditos.** Se dice que es una voz generada con IA (VZ-07).

## Consecuencias

- Poner voz a otra cinemática es añadir datos: sus originales y su entrada en el guion (lista "Voz nueva" en `docs/guias/graficos/sonido.md`). El reproductor no cambia.
- Corregir una frase ya grabada cuesta una grabación. Las frases con el nombre del jugador no se pueden grabar.
- Cada idioma de una cinemática de un minuto pesa entre 450 y 600 KB por formato.
- Los sonidos de los planos van a horas fijas y las voces duran distinto en cada idioma: al poner voz hay que comprobar los dos.
- **Antes de llevar las voces a `main`,** Carmine lee los términos de Gemini y decide si se pueden publicar (VZ-08).

## Cuándo se revisa

Si hablan más personajes a la vez, si las voces pesan demasiado para bajarlas enteras o si alguna frase tiene que decir el nombre del jugador.
