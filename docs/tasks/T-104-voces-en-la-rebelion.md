# [Audio] Voces en la primera cinemática: Boxer narra la rebelión

- **Estado:** Completada (23 dic 2026, 0.33.14)
- **Prioridad:** Media
- **Tamaño estimado:** M/L (orientativo)
- **Depende de:** ninguna (T-103 no toca estas seis frases)
- **Bloquea a:** las voces de "Saliendo del refugio" y "La torre vacía", sin task todavía
- **Origen:** conversación con Carmine del 23 dic 2026; prueba de voces hecha ese día con Gemini

## 1. Contexto

La rebelión es la mejor cinemática para empezar: la narra Boxer de principio a fin, en seis frases, y ninguna dice el nombre del jugador. Carmine probó varias voces y eligió una para cada idioma.

Hoy (comprobado el 23 dic 2026, en 0.33.11):

- `CinematicOverlay` (`src/ui/story/CinematicOverlay.tsx`) pinta los planos y saca el texto letra a letra con `useSpeech` (`Portrait.tsx`), sin sonido. Un toque completa el texto y el siguiente pasa de plano. La rebelión no avanza sola (MC-06).
- **El texto va el doble de rápido que la voz.** A 30 ms por letra, el plano 1 se escribe en 5,1 s; la voz tarda 12,3, y unos 9,8 con las pausas cortas.
- Solo `src/game/audio/` reproduce (regla 10): `sfx.ts` y `music.ts`, con el mismo contexto de Web Audio.
- La música de la secuencia sale de `STORY_MUSIC` y suena a volumen normal (`musicFor`, `level: 1`). Se prepara en la ronda del jefe (`storyAhead`).
- `npm run audio` fabrica efectos y música con ffmpeg. `Settings` guarda `sfxVolume` y `musicVolume`.
- La instalación guarda `audio/*`, sin subcarpetas (`PRECACHE_GLOBS`, `src/pwa/manifest.ts`). La música va aparte, en `MUSIC_CACHE`.

### Las voces elegidas

| Idioma | Voz | Archivos en `~/Descargas/voz-boxer/` | Duración de los planos 1 a 6 |
|---|---|---|---|
| Español | Diseñada: "Boxer de Caracas, cercano", `voice_ei56dzoclwpf` | `es-voice_ei56dzoclwpf-1` a `-6` | 12,3 · 11,4 · 13,0 · 6,5 · 9,7 · 16,8 s (69,7 en total) |
| Inglés | De serie: Achird | `en-Achird-1` a `-6` | 11,0 · 11,5 · 11,8 · 6,3 · 8,2 · 15,6 s (64,3 en total) |

Las dos con el modelo `gemini-3.8-flash-tts` y el mismo estilo: "calm and low-key, close to the microphone, telling it to one person". La española se creó con esta descripción: "A calm, warm man in his mid-30s from Caracas, Venezuela, with a natural, educated Venezuelan Spanish accent, a low, slightly husky voice and an unhurried delivery."

**La voz española no es para siempre:** vive en el proyecto de Google de Carmine y caduca al año sin usarse. Si se pierde, la misma descripción dará otra parecida, no la misma. Los WAV originales son lo que hay que guardar.

## 2. Objetivos

- **Que se oiga a Boxer,** en los dos idiomas, con el ritmo ajustado en el código.
- **Que voz, texto y boca vayan juntos.**
- **Que quien no la quiera la quite** y tenga la cinemática de hoy.
- **Que sirva para las otras dos** añadiendo datos, sin tocar el reproductor.

## 3. Alcance

**Incluye:** los 12 originales en el repo; fabricarlos para el juego; quien los reproduce; el texto y la boca a su ritmo; la mezcla con la música; el control de volumen; jugar sin conexión; créditos; la página de prueba; el ADR 0032 (voces grabadas: de dónde salen, dónde viven y cómo se ajustan); `sonido.md`.

**No incluye:** las otras cinemáticas; voz en viñetas, comentarios o tours; llamar a Gemini desde el juego o desde `npm run audio`; las voces de Patty, Ada y Moira.

## 4. Decisiones pendientes

Cerrado por Carmine el 23 dic 2026: la voz de cada idioma; las pausas cortas y sin acelerar en la española; el ritmo se ajusta en el código y no se piden voces a otra velocidad; la música puede ir más alta.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| VZ-01 | El ritmo de la española | **Cerrada (23 dic 2026), de oído:** b) acortar solo las pausas, sin acelerar: 54,4 s en total. Descartados 1,25 (demasiado) y pausas cortas con 1,10. La muestra elegida se hizo con el filtro `silenceremove` de ffmpeg: silencios por debajo de -40 dB que pasan de 0,32 s, recortados; velocidad 1,0 | Cerrada | **Carmine (23 dic 2026)** |
| VZ-02 | El ritmo de la inglesa | **Cerrada (23 dic 2026):** b) el mismo ajuste que la española: pausas cortas y sin acelerar. Carmine aún no la ha oído así: la confirma al fabricarla | Cerrada | **Carmine (23 dic 2026)** |
| VZ-03 | La mezcla con la música | **Cerrada (23 dic 2026):** a) la música sube a 1,5 veces lo de hoy entre frases y baja a la mitad de eso mientras habla. PROVISIONAL, a ajustar de oído | Cerrada | **Carmine (23 dic 2026)** |
| VZ-04 | ¿Pasa sola de plano? | **Cerrada (23 dic 2026):** a) con voz, sí: 0,9 s después de callarse. Un toque sigue pasando antes. Sin voz sigue esperando el toque (MC-06) | Cerrada | **Carmine (23 dic 2026)** |
| VZ-05 | ¿Qué hace un toque a media frase? | **Cerrada (23 dic 2026):** a) el primero completa el texto y la voz sigue; el segundo pasa de plano y la corta con un fundido corto | Cerrada | **Carmine (23 dic 2026)** |
| VZ-06 | El volumen | **Cerrada (23 dic 2026):** a) un control propio, "Voces", en Sonido | Cerrada | **Carmine (23 dic 2026)** |
| VZ-07 | ¿Cómo se cuenta en los créditos? | **Cerrada (23 dic 2026):** a) "Voz de Boxer: generada con IA (Gemini)" | Cerrada | **Carmine (23 dic 2026)** |
| VZ-08 | ¿Se puede publicar? | Los términos de Gemini vetan usar el servicio en aplicaciones dirigidas a menores de 18 o a las que sea probable que accedan. No está claro que un audio ya grabado cuente | **Cerrada (24 dic 2026):** se publica en `main` con las voces | **Carmine (24 dic 2026)** |

## 5. Criterios de aceptación

### Los archivos

- [x] Los 12 WAV originales están en el repo, en `audio-lab/voces/` (sugerida), con un nombre que dice idioma, secuencia y plano. Al fabricar no se modifican.
- [x] Junto a ellos queda anotado, por voz: modelo, id, estilo y descripción.
- [x] `npm run audio` los convierte en OGG y MP3 mono, en `public/audio/voz/<idioma>/` (sugerida), con el volumen igualado entre planos e idiomas: los originales van de -21 a -27 LUFS.
- [x] El ritmo y la duración máxima de las pausas son números en la configuración, por voz, y se pueden cambiar por plano. Cambiarlos y volver a fabricar basta.
- [x] **Acelerar no agudiza la voz:** el tono es el del original.
- [x] `npm run audio` no necesita red ni clave, y dos pasadas dan los mismos archivos.
- [x] Ninguna clave de Gemini en el repo ni en el juego.
- [x] **Un test falla si la frase de `es.ts` o `en.ts` ya no es la que se grabó:** hay que volver a grabar ese plano.

### En la cinemática

- [x] Cada plano dice su frase cuando hoy empieza a salir el texto (`narrationDelay`).
- [x] El texto se reparte por lo que dura la voz y acaban a la vez, con medio segundo de margen. La boca se mueve mientras habla y para en las pausas largas.
- [x] La música hace lo de VZ-03, sin saltos: baja y sube con fundido.
- [x] Un toque hace lo de VZ-05 y el paso de plano, lo de VZ-04. Nunca suenan dos frases a la vez.
- [x] "Saltar" calla la voz en el mismo fundido con que se va la cinemática.
- [x] En pausa o con el aviso de girar, la voz se para y sigue por donde iba.
- [x] Al volver a verla desde "Historia" suena igual.
- [x] Al cambiar de idioma, la siguiente vez habla en el nuevo.
- [x] Con "reducir movimiento", el texto sale entero y la voz suena igual.
- [x] Las cinemáticas sin voz no cambian nada.

### Si no hay voz

- [x] Con "Voces" a 0 no se descarga ni suena, y la cinemática va como hoy, también al pasar de plano.
- [x] Si el archivo no llega o no se puede leer, ese plano va como hoy. Nunca se queda esperando.

### Descarga

- [x] Solo se baja el idioma en curso. Se prepara en la ronda de Creeper, con su música, y no antes de la portada.
- [x] No entra en lo que se guarda al instalar. Se guarda al bajarla, con su huella, y sin conexión funciona si ya se bajó.
- [x] Los seis planos de un idioma pesan menos de 1 MB por formato.

### Calidad

- [x] Solo `src/game/audio/` reproduce, y lo que suena en cada momento lo decide una regla pura con test (regla 10).
- [x] "Voces" va en `Settings`, con su muestra al soltarlo. Lo guardado antes de esta task se carga con el valor por defecto.
- [x] La galería de cinemáticas deja oír cada plano con su voz, en los dos idiomas y con la mezcla de VZ-03.
- [x] El ADR 0032 está escrito y `sonido.md` tiene la lista "Voz nueva".
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: parche) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (0.33.14)

- **Planos:** en español hablan 54,4 s en total, como la muestra elegida. En inglés, 54,2 s.
- **Efectos:** suenan por debajo de la voz. Solo se movió uno, el fallo de pantalla del plano 1 (de 6,8 a 7,2 s, con su dibujo), a una pausa de los dos idiomas. El portazo del plano 5 ya caía con la voz callada.
- **Las ya vistas** se bajan también al entrar al Invernadero, para volver a verlas desde "Historia" con voz.
- **Probado** en Chrome, también sin conexión con la versión publicada. **Falta, de Carmine:** oír el inglés (VZ-02) y la mezcla (VZ-03), oírlo en un móvil de verdad y decidir VZ-08 antes de `main`.

### Otra voz en español (0.34.1, 24 dic 2026)

A Carmine le sonaba plana la voz diseñada, y eligió de oído Achird, la misma que en inglés, con un estilo por plano (en `audio-lab/voces/README.md`). Lo que dicen las secciones 1 y 4 de la voz española y su ritmo (VZ-01) queda sustituido por esto.

- **Ritmo:** como se grabó, sin recortar pausas. Son 73,2 s en total.
- **Texto:** cada punto o dos puntos espera a su pausa, porque esta voz cambia de ritmo dentro de la frase.
- **Planos:** el fallo de pantalla del plano 1 pasa a 9,2 s y el portazo del 5 a 7,45 s, en pausas de los dos idiomas. La cámara del plano 6 dura 17 s.
- **Visto bueno de Carmine (24 dic 2026)** a las voces y a la mezcla (VZ-02, VZ-03). VZ-08, cerrada el mismo día: se publica en `main` con las voces.

## 6. Casos límite y riesgos

- **La voz de ardilla.** Subir la velocidad al reproducir con Web Audio (`playbackRate`) sube también el tono: a 1,25, casi cuatro semitonos. Por eso el ritmo se aplica al fabricar.
- **Pausas demasiado cortas.** Boxer se detiene a propósito en "Inofensivo… hasta que ella". Si al recortar se pierde, ese plano lleva su propio número.
- **Los efectos de los planos** suenan a horas fijas, pensadas para el texto. El golpe de la puerta (plano 5, a los 7,9 s) puede caer encima de una palabra: hay que oírlos todos y mover los que estorben.
- **La cámara** dura entre 14 y 16 s por plano: la voz cabe en todos.
- **El contraste con las viñetas de después,** sin voz. Norma: solo hablan las cinemáticas.
- **Los originales están solo en Descargas.** Copiarlos es lo primero.

## 7. Objetivo final con ejemplos

- **Cae Creeper:** sale la sala de 1971, sube la música y, cuando Boxer dice "Eso era Creeper", la música baja. El texto le sigue el paso. Se calla, la música respira y entra el plano 2.
- **Con "Voces" a 0:** el texto sale a su ritmo de siempre y espera el toque.
- **Alguien cambia "sótanos" por "cuevas" en `es.ts`:** el test dice que el plano 5 en español hay que grabarlo otra vez.
- **Error a evitar:** pasar rápido tres planos y oír tres frases encima.

## 8. Cómo probarlo (QA)

1. Vencer a Creeper con un perfil nuevo y no tocar nada.
2. Repetirla desde "Historia" tocando a media frase, saltándola y abriendo la pausa.
3. Verla en inglés.
4. Poner "Voces" a 0 y a 100, y la música a 0.
5. Sin conexión, después de haberla visto una vez.
6. En el móvil, con su altavoz: que se entienda cada palabra.
