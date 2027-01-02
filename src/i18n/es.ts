/**
 * Textos del juego en espanol, el idioma de referencia (T-011, ADR-0009). Cada texto nuevo va aqui y en `en.ts` con la
 * misma clave: el tipo `Dictionary` sale de este archivo y obliga al ingles a tenerlos todos. Los textos con numeros son
 * funciones que reciben los numeros ya formateados (`formatNumber`, `formatPercent`, `formatSeconds`) o enteros.
 * Nada de numeros de balance aqui: llegan como argumento desde las reglas.
 */
export const es = {
  /** Para `Intl` (fechas y "hace 5 minutos"). */
  locale: 'es-ES',
  /** Coma decimal y espacio antes de "%" ("57,5", "20 %"). */
  decimalComma: true,

  common: {
    back: 'Volver',
    close: 'Cerrar',
    loading: 'Cargando el jardín…',
    /** Lo que aun no existe: el brote que viene. */
    soon: 'Próximamente',
  },

  /** Aviso de girar la pantalla en un movil o tableta en vertical (ADR-0011). */
  rotate: {
    title: 'Gira la pantalla',
    body: 'Rebrote se juega en horizontal. Pon el teléfono o la tableta de lado para jugar.',
    paused: 'Tu partida te espera en pausa.',
  },

  time: {
    justNow: 'ahora mismo',
  },

  /**
   * Brotes (T-018): cada campana que acaba en un jefe. Su nombre es su numero y su jefe ("Brote 1: Creeper"), que se ve
   * siempre (B-03). El nombre del jefe sale de `info.enemy.names`.
   */
  outbreak: {
    title: (number: number, boss: string) => `Brote ${number}: ${boss}`,
    /** El brote sin su jefe, para uno que aun no esta en el juego (la ruta, T-019). */
    number: (number: number) => `Brote ${number}`,
    /**
     * Jefe de un brote en preparacion (T-024): el brote ya tiene rondas, pero su jefe aun no es un enemigo del juego (no
     * esta en `info.enemy.names`). Cuando lo sea, sale de alli y se quita de aqui. Elk Cloner, el del brote 2, llego con
     * T-026; Brain, el del brote 3, con T-039; Morris, el del brote 4, con T-042; Michelangelo, el del brote 5, con T-056
     * (estuvo aqui desde T-053), y Melissa, la del brote 6, con T-065 (estuvo aqui desde T-063). Chernobyl, el del brote 7,
     * llego con T-080 (estuvo aqui desde T-078). Code Red, el del brote 8, llego con T-089 (estuvo
     * aqui desde T-087). Nimda, el del brote 9, estuvo aqui de T-092 a T-094. Sasser, el del brote 10, estuvo
     * aqui de T-099 a T-101. Blaster, el del brote 11, estuvo aqui con T-109, hasta T-110. Slammer, el del brote 12,
     * esta aqui desde T-121 hasta que llegue con T-123.
     */
    comingBoss: { slammer: 'Slammer' } as Partial<Record<string, string>>,
  },

  /** Menu de inicio (T-011). */
  title: {
    tagline: 'Solo la naturaleza puede salvarnos',
    menu: 'Menú principal',
    newGame: 'Nueva partida',
    /** Sin Invernadero, reanuda la partida guardada; con el (T-019, R-02), lleva a el. */
    continue: 'Continuar',
    noSave: 'No hay partida guardada',
    toGreenhouse: 'Al Invernadero',
    /** Debajo de "Continuar" con el Invernadero abierto: la partida a medias que espera alli. */
    waiting: (outbreak: string, round: number) => `Partida a medias (${outbreak}, ronda ${round})`,
    saveSummary: (round: number, total: number, lives: number, coins: number) =>
      `Ronda ${round} de ${total} · ${lives === 1 ? '1 vida' : `${lives} vidas`} · ${coins} monedas`,
    savedAt: (when: string) => `Guardada ${when}`,
    options: 'Opciones',
    credits: 'Créditos',
    language: 'Idioma',
    autosave: 'Tu partida se guarda sola.',
    confirmTitle: '¿Empezar de cero?',
    confirmText: (round: number) => `Se borrará tu partida guardada (ronda ${round}).`,
    confirmKeeps: 'Tu progreso se conserva: los jefes vencidos siguen vencidos.',
    confirmYes: 'Sí, nueva partida',
    confirmNo: 'Mejor no',
    version: (version: string) => `Versión ${version}`,
  },

  /**
   * Instalar el juego como aplicacion (T-029): el boton de la portada y la ayuda que abre donde el navegador no tiene
   * dialogo (iPhone y iPad, V-02) o el jugador ya lo cancelo. Lo que se cita entre comillas es lo que pone el navegador.
   */
  install: {
    button: 'Instalar',
    title: 'Instalar Rebrote',
    intro: 'Instalado, se abre desde su icono, a pantalla completa y sin conexión.',
    iosShare: 'Toca Compartir, el cuadrado con la flecha hacia arriba.',
    iosAdd: 'Elige «Añadir a pantalla de inicio».',
    iosNote: 'Instalado empieza de cero: lo jugado en Safari se queda en Safari.',
    menuOpen: 'Abre el menú del navegador.',
    menuPick: 'Elige «Instalar Rebrote» o «Añadir a pantalla de inicio».',
  },

  /**
   * Aviso de beta (T-044): sale una vez al vencer al ultimo brote del juego, en la ruta al tocar el lugar "por llegar" y en
   * la portada desde la marca "Beta" junto a la version. Dice que viene mas (sin fechas) y pide apoyar el proyecto con dos
   * botones (BT-01): compartir el juego y mandar comentarios por correo. A donde llevan esta en `src/game/config/support.ts`.
   */
  beta: {
    /** La marca junto a la version de la portada (BT-05) y lo que dice al lector de pantalla. */
    badge: 'Beta',
    badgeLabel: 'Rebrote está en beta: qué significa y cómo apoyar el proyecto',
    /** Encima del titulo del aviso, con la version. */
    kicker: (version: string) => `Beta · versión ${version}`,
    /** Titulo para quien ya vencio al ultimo brote (BT-03). */
    reachedTitle: 'Has llegado al final de la beta',
    /** Titulo para quien aun no llego al final (la ruta y la portada). */
    title: 'Rebrote está en beta',
    text: 'El viaje continúa: mantente a la espera de nuevo contenido. Si te ha gustado, apoya el proyecto.',
    /** BT-06: mientras el juego este en desarrollo no se migran datos (ADR-0014). */
    reset: 'Mientras sea una beta, una versión nueva puede reiniciar tu progreso.',
    share: 'Compartir',
    feedback: 'Comentarios',
    /** Cierra el aviso de la victoria. */
    continue: 'Seguir',
    /** Lo que se manda al compartir, con la direccion del juego. */
    shareTitle: 'Rebrote',
    shareText: 'Solo la naturaleza puede salvarnos. ¡Prueba Rebrote!',
    /** Asunto del correo de "Comentarios" (BT-02), con la version del juego. */
    feedbackSubject: (version: string) => `Rebrote: comentarios de la beta (versión ${version})`,
    offline: 'Necesitas conexión para abrirlo.',
    copied: 'Enlace copiado: pégalo donde quieras.',
    copyLink: 'Copia el enlace:',
    /** Tras pulsar "Comentarios": por si el aparato no tiene aplicacion de correo. */
    mailFallback: '¿No se abre tu correo? Escribe a',
    copy: 'Copiar',
    copiedAddress: 'Copiada',
  },

  /**
   * Jugadores (T-034): varios perfiles en el mismo aparato, cada uno con su progreso, su partida y sus tours vistos. Se
   * cambia, se crea y se borra desde la portada.
   */
  players: {
    title: 'Jugadores',
    /** Nombre de un jugador que aun no eligio el suyo (PF-05; el nombre llega en T-033). */
    defaultName: (number: number) => `Jugador ${number}`,
    /** Encima del nombre en la portada. */
    playing: 'Juega',
    change: 'Cambiar',
    changeLabel: (name: string) => `Cambiar jugador. Ahora juega ${name}`,
    /** En la fila del jugador activo de la lista. */
    current: 'Jugando',
    select: (name: string) => `Jugar como ${name}`,
    defeated: (count: number) => (count === 0 ? 'Sin jefes vencidos' : count === 1 ? '1 jefe vencido' : `${count} jefes vencidos`),
    lastPlayed: (when: string) => `Última vez: ${when}`,
    notPlayed: 'Aún sin estrenar',
    create: 'Nuevo jugador',
    createDetail: 'Empieza desde cero',
    full: 'Máximo de jugadores',
    fullDetail: (max: number) => `Caben ${max}: borra uno para hacer sitio`,
    remove: (name: string) => `Borrar a ${name}`,
    nothingToRemove: 'No tiene nada guardado',
    removed: (name: string) => `${name}: borrado.`,
    confirmTitle: (name: string) => `¿Borrar a ${name}?`,
    confirmLost: 'Se perderá para siempre:',
    confirmNothing: 'No tiene nada guardado.',
    bosses: (names: string) => `Jefes vencidos: ${names}`,
    /** Su saldo de semillas (T-020), ya formateado. */
    seeds: (amount: string) => `Semillas: ${amount}`,
    /** Los inventos que fabrico en el Laboratorio de Patty (T-022, T-036). */
    powers: (count: number) => (count === 1 ? '1 invento fabricado en el laboratorio' : `${count} inventos fabricados en el laboratorio`),
    baseLevel: (level: number) => `La disparadora en nivel base ${level}`,
    save: (round: number) => `Partida guardada en la ronda ${round}`,
    /** Las viñetas de la historia que ya vio (T-031). */
    story: 'Las viñetas de la historia vistas',
    tours: 'Los tours de ayuda vistos',
    confirmKept: 'Los demás jugadores y los ajustes no cambian.',
    confirmLast: 'Quedará un jugador nuevo, sin nada guardado. Los ajustes no cambian.',
    confirmYes: 'Sí, borrar',
    confirmNo: 'Mejor no',
  },

  /**
   * El nombre del jugador (T-033): Boxer lo pregunta tras vencer a Creeper y se cambia en Opciones. El apodo que pone Boxer
   * a quien no lo dice ("Rookie", NJ-03) es el mismo en todos los idiomas y esta en `src/game/playerName.ts`.
   */
  name: {
    label: 'Tu nombre',
    placeholder: 'Escribe tu nombre',
    /** Junto al campo: cuantas letras lleva y cuantas caben. */
    count: (used: number, max: number) => `${used}/${max}`,
    countLabel: (used: number, max: number) => `${used} de ${max} caracteres`,
    confirm: '¡Listo!',
    /** Boxer le pone un apodo (NJ-02). */
    decline: 'Prefiero no decirlo',
    /** El boton de confirmar, apagado con el campo vacio. */
    empty: 'Escribe al menos una letra',
    /** En Opciones de la portada. */
    section: 'Jugador',
    help: 'Así te llaman Boxer y Patty.',
    save: 'Guardar',
    saved: (name: string) => `Ahora te llamas ${name}.`,
  },

  /**
   * Invernadero (T-019): el sitio entre brotes, con todo lo que se hace fuera de la partida. Se abre al vencer a Creeper
   * (R-01). Desde T-036, con el Laboratorio de Patty siempre abierto.
   */
  greenhouse: {
    title: 'Invernadero',
    /** El titulo grande de arriba a la izquierda en el Invernadero, en lugar de "REBROTE". */
    logo: 'INVERNADERO',
    /** Bajo el titulo grande, en lugar del lema: el nombre del jugador (T-033). */
    hello: (name: string) => `¡Hola, ${name}!`,
    resume: 'Reanudar',
    resumeDetail: (outbreak: string, round: number, total: number) => `${outbreak} · ronda ${round} de ${total}`,
    next: 'Siguiente brote',
    route: 'Ruta de brotes',
    routeDetail: (defeated: number) => (defeated === 1 ? '1 jefe vencido' : `${defeated} jefes vencidos`),
    back: 'Volver a la portada',
    confirmTitle: (outbreak: string) => `¿Empezar ${outbreak}?`,
    confirmText: (outbreak: string, round: number) => `Se borrará tu partida a medias (${outbreak}, ronda ${round}).`,
    confirmYes: 'Sí, empezar',
    confirmNo: 'Mejor no',
    /** Patty en el Invernadero (T-032, VT-05): lo que dice a veces al entrar o al tocarla. Pocas y cortas. */
    patty: [
      '¡Hola! Estoy regando. Tú haz como si nada.',
      'Shh… Estoy creando algo nuevo. ¡No mires!',
      '¿Ves esas hojas? Les hablo cada mañana.',
      'Si algo brota raro, avísame. O no: me encantan las sorpresas.',
      (name: string | null) => (name ? `¡Hola otra vez, ${name}! Pasa, pasa.` : '¡Hola otra vez! Pasa, pasa.'),
    ],
    /** Para los lectores de pantalla y el puntero: tocar a quien lleva un sitio le hace decir otra cosa. */
    talkTo: (name: string) => `Habla con ${name}`,
    /**
     * El plano (T-074, IV-03): los rotulos de los sitios del Invernadero y el de un sitio recien abierto, hasta que se
     * entra en el.
     */
    sites: { lab: 'Laboratorio de Patty', workshop: 'Taller de Ada', refuge: 'Refugio', research: 'Investigaciones' },
    fresh: '¡Nuevo!',
    /** Volver de un sitio al plano: "← Invernadero". */
    backToPlan: 'Invernadero',
    /**
     * Lo que dice quien lleva cada sitio al ir (T-074): la primera al llegar y las demas, por turno, al tocarlo. Cortas, de
     * tu y que ayuden. Patty habla como Patty, sin detalles del juego (Carmine, 16 dic 2026): sus plantas, sus ideas y su
     * Laboratorio. En el Laboratorio, despues, dice lo de `patty`.
     */
    hosts: {
      lab: [
        '¡Pasa! Aquí brotan mis inventos, entre macetas y tubos de ensayo.',
        'Les leo cuentos a los semilleros del vivero. Crecen más fuertes.',
      ],
      workshop: [
        'Aquí afinamos la ballesta. Cada mejora cuesta engranajes.',
        'La cuerda la hace recargar antes, y el virote pega más fuerte.',
        'Cada brote que ganas me trae engranajes. ¡Tráeme muchos!',
      ],
      /** Ada, nada mas llevar el virote o la cuerda al ultimo nivel (0.37.8): por que montar la ballesta cuesta mas. `cost`, lo que cuesta ahora. */
      maxed: {
        bolt: (cost: number) => `¡Virotes dorados! Salen caros: ahora la ballesta cuesta ${cost} monedas.`,
        cord: (cost: number) => `¡Cuerda roja! Es la más cara: ahora la ballesta cuesta ${cost} monedas.`,
      },
      /** Boxer en el Refugio (T-075, SV-02): lo explica la primera vez que se va y ayuda despues. */
      refuge: [
        'Aquí repartimos el trabajo. Toca a alguien para cambiarlo de sitio.',
        'El semillero llena el cesto en cada brote. ¡Ven a recogerlo!',
        'Si hace falta más sitio, Patty lo hace. Los puestos los monta Ada.',
        'Se aburren enseguida. Mejor con algo que hacer.',
        '¿Faltan manos? Vuelve a los brotes de afuera: quizá quede alguien.',
        'Si sobra gente, envíala a otro refugio. Deja un regalo al irse.',
      ],
      /** La mesa de investigacion (T-083): Patty y Ada, por turno, empezando por Patty (`hosts.ts`). */
      research: [
        'Aquí investigamos juntas. Discutimos mucho: así salen buenas ideas.',
        'Patty pone las plantas y yo los tornillos. Si sale algo, te avisamos.',
        'Una idea es como una semilla: hay que esperar a que brote.',
      ],
      /** La ultima de la mesa: lo de la ficha tapada hasta vencer a Sasser y, despues, otra que no cuenta lo que hay (T-113, LC-12). */
      researchLast: {
        covered: 'Hay algo más tapado en la mesa… Aún no te lo podemos enseñar.',
        revealed: 'Lo que sale bien, lo apuntamos. Lo que sale mal, también.',
      },
      /** Boxer en el Refugio, mientras los supervivientes no llegan (antes de ver "Ada confía"). */
      refugeSoon: [
        'Aquí dormirán los supervivientes que manda Ada.',
        'Están en camino. Ya tenemos las camas hechas.',
        'Cuando lleguen, aquí repartiremos el trabajo.',
      ],
    },
    /** El Refugio por llegar (hasta T-075): lo que se ve al ir. */
    refugeSoon: {
      badge: 'Por llegar',
      text: 'Ada manda pronto a los primeros supervivientes. Aquí tendrán cama y trabajo.',
    },
    /** El aviso de que el Invernadero ha crecido: sale una vez, la primera vez que se entra con Melissa vencida. */
    grew: {
      title: '¡El Invernadero ha crecido!',
      text: 'Ada ha montado aquí su taller, y en el Refugio ya están los supervivientes que escondía. Toca cada sitio para ir.',
      ok: '¡A verlo!',
    },
  },

  /** Ruta de brotes (T-019): un camino con un lugar por brote, hasta el destino final. */
  route: {
    title: 'Ruta de brotes',
    defeated: 'Superado',
    current: 'Siguiente',
    locked: (boss: string) => `Bloqueado: se abre al vencer a ${boss}`,
    final: '???',
    finalHint: 'El final del camino',
    /** La primera torre, vencido Nimda: sigue junto a su brote, apagada (T-097). */
    towerDown: 'Apagada',
    tower: 'Torre vacía',
    /** El final de la ruta desde entonces: las torres que le quedan a la IA, a lo lejos (T-097, TA-04). */
    towersLeft: (count: number) => `${count === 2 ? 'Dos' : count} torres`,
    towersHint: 'A lo lejos',
    boss: (name: string, rounds: number) => `Jefe: ${name} · ${rounds} rondas`,
    saved: (round: number, total: number) => `Partida a medias: ronda ${round} de ${total}`,
    play: 'Jugar',
    replay: 'Volver a jugar',
    resume: 'Reanudar',
    restart: 'Empezar de cero',
    hint: 'Toca un lugar del camino para verlo.',
    keys: '← → para moverte por el camino · Esc para volver',
    /** Rotulo de cada tramo de la ruta (T-058, RS-02): los actos de la historia (`ACTS`). Nunca "mundo". */
    acts: { defense: 'El refugio', journey: 'El viaje', city: 'La ciudad' },
    /** Cartel de la puerta que lleva a cada tramo (T-058): la del refugio, entre el brote 4 y el 5. */
    gates: { journey: 'Saliendo del refugio', city: 'Camino de la ciudad' },
    /** La puerta, cerrada: se abre al vencer al ultimo jefe de dentro (RS-03). */
    gateClosed: (boss: string) => `Puerta cerrada: se abre al vencer a ${boss}`,
    gateOpen: 'Puerta abierta',
  },

  /** Lo que dice Creeper en la portada al hacerle clic (o cada tanto). */
  cover: {
    creeperLines: ['SOY CREEPER: ¡ATRÁPAME SI PUEDES!', '¡ESTE JARDÍN SERÁ MÍO!', '¡MIS GUSANOS NO PARAN!', '¿JUGAMOS?'],
    wormOuch: '¡Ay!',
  },

  pause: {
    title: 'Pausa',
    resume: 'Continuar',
    settings: 'Ajustes',
    exit: 'Salir al menú',
    hint: 'Esc o P pausa · Esc o clic derecho suelta la carta elegida · Doble clic sobre una planta o un enemigo: su ficha',
    back: 'Volver al menú de pausa',
  },

  settings: {
    title: 'Ajustes',
    language: 'Idioma',
    languageNote: 'Al cambiar el idioma se recarga el escenario. Tu partida se conserva.',
    sound: 'Sonido',
    sfxVolume: 'Efectos de sonido',
    sfxVolumeHelp: 'Disparos, monedas, explosiones y botones.',
    musicVolume: 'Música',
    musicVolumeHelp: 'De fondo, en los menús, las rondas y los jefes.',
    voiceVolume: 'Voces',
    voiceVolumeHelp: 'Quien narra las cinemáticas.',
    screen: 'Pantalla',
    fullscreen: 'Pantalla completa',
    fullscreenHelp: 'Oculta las barras del navegador.',
    fullscreenUnsupported: 'Este navegador no la permite.',
    quality: 'Calidad gráfica',
    auto: (level: string) => `Automático (${level})`,
    autoHelp: 'Elige según tu equipo y baja un nivel si el juego va lento.',
    levels: {
      low: { label: 'Bajo', description: 'Menos resolución y efectos. Para equipos modestos o batería.' },
      medium: { label: 'Medio', description: 'Escenario animado con efectos moderados.' },
      high: { label: 'Alto', description: 'Más nitidez, todas las animaciones, destellos y haces de luz.' },
      ultra: { label: 'Ultra', description: 'Doble resolución, más vida y color más vivo. Pide una GPU potente.' },
    },
    qualityNote: 'Al cambiar la calidad se recarga el escenario. Tu partida se conserva.',
    performance: 'Rendimiento',
    showFps: 'Mostrar FPS',
    showFpsHelp: 'Fotogramas por segundo en una esquina.',
    help: 'Ayuda',
    tours: 'Tours de ayuda',
    toursHelp: 'Una mano te enseña cada cosa nueva la primera vez que sale.',
  },

  hud: {
    cards: 'Cartas',
    cardNames: { shooter: 'Disparadora', fire: 'Fuego', ice: 'Hielo', shield: 'Escudo', crossbow: 'Ballesta', slingshot: 'Tirachinas', antiair: 'Dionea', umbrella: 'Paraguas' },
    cardHelp: {
      shooter: 'Sembrar disparadora',
      fire: 'Fuego: en una casilla vacía, mina que explota',
      fireInfuse: 'Fuego: en una casilla vacía, mina; sobre una disparadora, la infunde (un fuego por cañón)',
      ice: 'Hielo: en una casilla vacía, mina que frena',
      iceInfuse: 'Hielo: en una casilla vacía, mina que frena; sobre una disparadora, la infunde (un hielo por cañón)',
      /** Hasta que se puede infundir (T-037: el escudo se infunde desde el brote 3), solo el muro. */
      shield: 'Escudo: en una casilla vacía, muro que aguanta y para los disparos',
      shieldInfuse: 'Escudo: en una casilla vacía, muro que aguanta y para los disparos; sobre una disparadora, la infunde (un escudo por cañón)',
      /** La ballesta (T-064): el primer artilugio de Ada. Se monta (BA-03), no se siembra. */
      crossbow: 'Ballesta: móntala en una casilla vacía; su virote atraviesa la fila',
      /** El Tirachinas (T-111): de Ada y de Patty. */
      slingshot: 'Tirachinas: móntalo detrás de algo, en una casilla vacía; sus vainas pasan por encima de todo',
      /** La antiaerea (T-118): en la carta va su nombre corto; aqui, el entero. */
      antiair: 'Dionea: siémbrala en una casilla vacía; solo alcanza a lo que vuela, en su carril y en los dos de al lado',
      /** El paraguas (T-119): la primera montura. Se cubre con el (PG-05), no se siembra ni se monta. */
      umbrella: 'Paraguas: cubre con él una planta o un artilugio; para lo que cae desde arriba',
    },
    /** El hielo en un brote inmune a la ralentizacion (T-088, IE-05): bajo la carta mientras esta cogida, y al final de su ayuda. */
    iceNoSlow: 'Aquí el hielo no frena',
    noFunds: 'Saldo insuficiente',
    coins: 'Monedas',
    lives: (lives: number, max: number) => `Vidas: ${lives} de ${max}`,
    pause: 'Pausa',
    pauseTitle: 'Pausa (Esc o P)',
    /** Velocidad del juego (T-048): lo que dice el boton ("×1,5"), su nombre para el lector de pantalla y su ayuda. */
    speedValue: (speed: string) => `×${speed}`,
    speed: (speed: string) => `Velocidad del juego: ×${speed}`,
    speedTitle: 'Velocidad del juego (V)',
    /**
     * La barra de sobrecarga (T-042) del brote 4: su rotulo, encendida y la linea que la explica la primera vez que sale. Si
     * se llena, todos corren mas (MR-03) hasta que baja bastante (MR-04).
     */
    overload: {
      label: 'Sobrecarga',
      full: '¡Sobrecarga!',
      hint: 'Si la barra se llena, todos corren más. ¡Limpia el césped!',
      aria: (percent: string, on: boolean) => `Sobrecarga: ${percent}${on ? ', encendida' : ''}`,
    },
    /** Panel izquierdo de los inventos (T-021, T-036: antes "poderes"). */
    powers: {
      label: 'Inventos',
      /** Los inventos de Patty y, desde T-081, los ingenios de Ada. */
      names: { relocate: 'Recolocar', grenade: 'Granada', iceWall: 'Muro de hielo', gearWheel: 'Rueda dentada', caltrops: 'Abrojos', firecracker: 'Traca', fullThrottle: 'A toda marcha' },
      help: {
        /** `boost` (T-105): lo que da el impulso y lo que dura; null antes del nivel 5. */
        relocate: (boost: string | null) => `Recolocar: lleva una disparadora o un artilugio a otra casilla, con la vida llena${boost ? `, e impulsa lo que dispara: ${boost}` : ''}`,
        grenade: (countdown: string) => `Granada: lánzala a una casilla; explota a los ${countdown} y daña a todos los de alrededor`,
        iceWall: (blocks: number, time: string) => `Muro de hielo: ${blocks} bloques que cortan el paso durante ${time}`,
        gearWheel: (damage: number) => `Rueda dentada: Ada la echa a rodar por un carril y quita ${damage} a cada enemigo que cruza`,
        caltrops: (dps: number, time: string) => `Abrojos: tres casillas de pinchos que quitan ${dps} por segundo a quien los pisa durante ${time}`,
        /** La traca (T-120). */
        firecracker: (damage: number) => `Traca: sube desde una casilla, revienta y cae en chispas. Quita ${damage} arriba y abajo a todo lo que tiene alrededor, y lo que vuela se espanta`,
        /** `effect` (T-106): lo de `research.throttle.effect`, con lo de su nivel. */
        fullThrottle: (effect: string) => `A toda marcha, para todo lo que dispara, también las ballestas. ${effect}`,
      },
      /** El nivel del poder (T-022), en la pastilla de su boton y en su ayuda. */
      level: (level: number) => `Nivel ${level}`,
      charges: (count: number) => (count === 1 ? '1 carga' : `${count} cargas`),
      noCharges: 'Ya lo usaste en esta partida',
      /** A toda marcha mientras dura (T-106): segundos de ataque que le quedan. */
      running: (seconds: number) => `En marcha: ${seconds === 1 ? 'queda 1 segundo' : `quedan ${seconds} segundos`} de ataque`,
      attackOnly: 'Se usa en el ataque',
    },
  },

  round: {
    label: 'Ronda',
    /** "Ronda 3 de 10": la palabra y el "de", porque el numero va resaltado. */
    word: 'Ronda',
    of: 'de',
    startsIn: 'Empieza en',
    /** En la preparacion del combate final: "Creeper llega en 12 s". */
    bossIn: (boss: string) => `${boss} llega en`,
    seconds: 's',
    go: '¡Que vengan!',
    goBoss: '¡Que venga!',
    /** Aviso de una linea de cada ronda de cada brote (T-018), en orden: uno por ronda de su guion en `OUTBREAKS`. */
    /**
     * Con que palabras nombran los avisos de abajo lo de cada carta (T-112): lo que nombra una que la partida no lleva se quita
     * del aviso (`noticeWithout`). Separadas con `|`. `mine` es de fuego o de hielo; `not`, lo que se escribe igual y no es de una carta.
     */
    cardWords: {
      shooter: 'disparadora|disparadoras|tres cañones',
      fire: 'fuego',
      ice: 'hielo',
      // La "puerta en cada carril" del Skipper es un escudo; las de Nimda, no.
      shield: 'escudo|escudos|muro|muros|puerta en cada carril',
      crossbow: 'ballesta|ballestas|virote|virotes',
      slingshot: 'Tirachinas',
      antiair: 'dionea|dioneas',
      umbrella: 'paraguas',
      mine: 'mina|minas',
      not: 'su escudo|suelta el escudo y salta|puerta en cada carril: lo que',
    },
    notices: {
      // T-082: el brote 1 en 6 rondas, con las dos minas en la 2.
      creeper: [
        'Siembra disparadoras: cada una defiende su carril',
        'Siembra fuego o hielo solo: el fuego explota y el hielo frena. ¡Llega el acorazado, y los gusanos ya tienen nivel!',
        'Suelta fuego o hielo sobre una disparadora (o arrastra una mina hasta ella) para infundirla. ¡Llega el escupidor!',
        'Arrastra una disparadora sobre otra igual para fusionarlas',
        '¡Creeper se prepara! Sus tropas llegan más rápido y en mayor número',
        '¡Llega Creeper con su escolta! Salta de carril: reparte tus defensas',
      ],
      // T-026: el guion del brote 2, con las tropas de T-025.
      elkCloner: [
        'Ya puedes subir de nivel tus disparadoras. Ojo: los Copycat dejan una copia al caer',
        'Siembra el escudo en una casilla vacía: un muro que para los disparos',
        '¡Llegan los Minstrel! Sus versos cruzan el carril: solo los para un escudo',
        'Acorazados, Minstrel y escupidores juntos: minas para unos, escudos para otros',
        '¡Elk Cloner se prepara! Escribe su poema y sus tropas llegan más rápido',
        'Elk Cloner casi ha terminado su poema: aún más tropas y más rápidas',
        '¡Llega Elk Cloner! Cada pocos versos recita el poema entero por los cinco carriles: pon un escudo en cada uno',
      ],
      // T-039: el guion del brote 3, con las tropas de T-038.
      brain: [
        'Ojo: los Lurker llegan ocultos y tus plantas no los ven de lejos. Las minas y el hielo los descubren',
        'Llegan muchos escupidores: un escudo delante les para los escupitajos',
        '¡Llega el Skipper! Salta por encima de todo: solo lo para un escudo',
        'Acorazados ocultos y Skipper juntos: minas para unos, escudos para otros',
        '¡Brain se prepara! Sus tropas llegan más rápido. Suelta el escudo sobre una disparadora: aguanta el doble',
        'Brain casi está listo: aún más tropas y más rápidas. Cierra los cinco carriles',
        '¡Llega Brain! Salta oculto por encima de todo: solo lo para un escudo, y las minas lo descubren',
      ],
      // T-042: el guion del brote 4, con las tropas que recluta Morris (T-041). La 1 presenta la sobrecarga en una linea.
      morris: [
        'Vuelven los gusanos, en masa y reclutados por Morris. Ojo a la barra: si se llena, todos corren más',
        'Acorazados y escupidores entre la marea: minas de fuego para los grupos',
        'Vuelven los Copycat: sus copias llenan la barra. ¡Limpia deprisa!',
        'Vuelve el Minstrel: escudos delante, sin dejar de limpiar',
        'Vuelven los Lurker, ocultos y en cantidad: minas y hielo para descubrirlos',
        'Vuelve el Skipper: una puerta en cada carril, con la marea detrás',
        '¡Morris se prepara! No para de copiarse y todo llega más rápido',
        'Morris casi está listo: aún más tropas y más rápidas. Llega con el césped limpio',
        '¡Llega Morris! Nada lo para y no deja de soltar gusanos: tumba a los suyos para que tus balas le lleguen',
      ],
      // T-056: el guion del brote 5 (T-053 trajo uno provisional de 3 rondas). La 1 presenta la estatua en una linea.
      michelangelo: [
        'Una estatua dormida en medio del campo: en cada ronda salta una casilla y aplasta lo que encuentre. ¡Mira dónde se agrieta el suelo!',
        'Vuelven el Minstrel y los Lurker ocultos. La estatua tapa su carril: lo que viene detrás no recibe tus balas',
        'Vuelve el Skipper: una puerta en cada carril, también delante de la estatua',
        '¡Michelangelo se prepara! Despertará al final de la ronda que viene: prepara el carril donde caiga',
        '¡Michelangelo despierta! Caminará hacia la salida mordiendo al paso: fuego y hielo delante de él',
      ],
      // T-065: el guion del brote 6 (T-063 trajo uno provisional, sin jefa). La 1 presenta a Melissa y su envio masivo.
      melissa: [
        'Melissa, tras su escudo: cada ataque empieza con su corneta y un Copycat por carril. ¡Mira dónde cae su sombra!',
        'Vuelve el Minstrel. Melissa vuela a otro carril y se acerca: su escudo tapa ese carril a tus balas',
        'Vuelve el Copycat escupidor: sus escupitajos también los para un escudo',
        'Vuelve el Skipper: una puerta en cada carril. Melissa se acerca otra columna',
        'Vuelve el Copycat acorazado: minas de fuego para los que aguantan',
        'Todo el correo junto: reparte tus defensas por los cinco carriles',
        '¡Melissa se prepara! En la próxima suelta el escudo y salta hacia la salida',
        '¡La última! Acorazados por los cinco carriles y Melissa a saltos: que no llegue a la salida',
      ],
      // T-079: el guion del brote 7 con el Brick (T-078 trajo las tropas que recluta Chernobyl); el jefe llega con T-080.
      chernobyl: [
        '¡Llega el Brick! Tus semillas rebotan en su plancha y los virotes la atraviesan. Vuelven también los Copycat',
        'Los Copycat se ponen a cubierto detrás del Brick: tus semillas le dan antes a él',
        'Vuelve el Copycat escupidor, y escupe por encima del Brick: un escudo delante para sus escupitajos',
        'Columnas en dos carriles, y vuelve el Skipper: ese salta por encima del Brick',
        'Vuelve el Copycat acorazado, en columnas de tres: fuego y minas para lo que aguanta',
        'Columnas por tres carriles a la vez: la ballesta, donde más falte',
        '¡Chernobyl se prepara! Cada vez más tropas: no dejes ningún carril sin defensa',
        '¡La última! Chernobyl funde lo que toca: mira qué casilla brilla al rojo y arranca a tiempo',
      ],
      // T-087 y T-089: el brote 8, la marea, con su jefe en la ronda 8.
      codeRed: [
        'Aquí el hielo no frena a nadie. Vuelve la sobrecarga, y se llena antes: que no se te junten',
        'Vuelven los acorazados, reclutados por Code Red: fuego y tres cañones para los que aguantan',
        'Un Brick por el centro, con gusanos a cubierto detrás: la ballesta y el fuego les llegan',
        '¡Code Red se asoma! Desde ahora todos van más rápido, y en oleadas por los cinco carriles',
        'Dos Bricks y oleadas dobles: lo que se queda detrás de un Brick también llena la barra',
        'Bricks por fuera y por el centro: reparte tus defensas por los cinco carriles',
        '¡La marea sube! Oleadas triples y aún más rápidas: guarda las minas para cuando se llene la barra',
        '¡La última! Aguanta la marea alta y pega en la baja: Code Red se duerme y el hielo frena',
      ],
      // T-093 y T-094: el brote 9, las puertas en el cesped, con su jefe en la ronda 8.
      nimda: [
        'Se va a abrir una puerta en el césped: mira la marca. Si siembras ahí, se abre más lejos',
        'Por dos puertas salen escupidores, y por la derecha, acorazados: escudos para unos y minas de fuego para otros',
        'Vuelve el Minstrel, por la derecha, mientras miras a las puertas: un escudo en cada carril para sus versos',
        'Tres puertas, y más cerca. Por la derecha, los Lurker llegan ocultos: las minas y el hielo los descubren',
        'Tres puertas y el Skipper, que salta por encima de lo que adelantes: solo lo para un escudo',
        'Cuatro puertas, aún más cerca. Por el carril que queda, un Brick con tropas a cubierto detrás',
        '¡Nimda se prepara! Una puerta en cada carril: lo que siembres en las marcas las aleja',
        '¡La última! Dale a Nimda cuando se asome: cada puerta que le cierras no vuelve a abrirse',
      ],
      // El de la ronda 5 cuenta el reinicio (T-100) y el de la 8, como se cancela (T-101).
      sasser: [
        'Bichos de ciudad. No te fíes del nivel 1: pegan como los de nivel 5 de ayer',
        'Llega Lid, con su tapa a la espalda. No para las semillas, pero aguanta mucho: fuego y tres cañones',
        'Llega Sprayer, y dispara gasolina desde lejos: un escudo delante para sus chorros',
        'Vuelve el Brick, por el centro, con bichos de ciudad a cubierto detrás: la ballesta y el fuego les llegan',
        'Mientras Sasser cuenta, lo que tumbes se levantará. Guarda lo gordo para cuando vuelva la luz',
        'Dos Bricks a la vez: la ballesta, en sus carriles, y las minas, para quien venga detrás',
        '¡La oleada más grande! Tres Bricks, uno por el centro y dos por fuera: guarda algo para los últimos',
        '¡La última! Cuando Sasser se pare a contar, pégale con todo: con bastante daño se cancela el reinicio',
      ],
      // El brote 11 (T-109). El de la ronda 2 presenta a Spotter: que hacer con su linea de luz lo dice Ada (T-114). Los de las rondas 6 a 8 cuentan el disparo de Blaster, como se para y como se despierta lo que duerme (T-110).
      blaster: [
        'Las calles de arriba. Se oye algo en las azoteas',
        '¡Llega Spotter! Dispara desde muy lejos, a lo mejor del carril',
        'Sprayer dispara a lo primero que ve; Spotter, a lo mejor del carril. Un muro delante para a los dos',
        'Uno se esconde detrás del Brick. Y desde ahí llega',
        '¡Blaster se prepara! Los Capper vienen en fila y las líneas de luz, entre medias: ten muros en los cinco carriles',
        'Blaster dispara desde las azoteas y duerme a tu mejor planta. Cuando veas su línea de luz, pon un muro delante',
        '¡La oleada más grande! Y Blaster dispara dos veces. A una planta dormida la despiertas si la subes de nivel o la recolocas',
        '¡La última! Pégale a Blaster mientras se asoma, desde su carril. Si duerme una planta, por ahí entran más tropas',
      ],
      // T-121: el brote 12 en preparacion, sin Slammer (T-123).
      slammer: [
        'Vienen por arriba. Un muro no las para',
        'Dos Dropper a la vez, cada una por un carril. Una dionea cubre el suyo y los dos de al lado',
        'Ese Brick tiene prisa',
        'Lo que cae, cae en la casilla',
        '¡La última! La escolta de Slammer: son pocos, pero son los más fuertes',
      ],
    },
  },

  boss: {
    /** Derrotado, en su barra: cada jefe a su manera. */
    caught: { creeper: '¡Atrapado!', elkCloner: '¡Silenciado!', brain: '¡Formateado!', morris: '¡Parcheado!', michelangelo: '¡Desmoronado!', melissa: '¡Devuelta!', chernobyl: '¡Enfriado!', codeRed: '¡Reiniciado!', nimda: '¡Portazo!', sasser: '¡Apagado!', blaster: '¡Abajo!', slammer: '¡Cazado!' },
    phase1: 'Fase 1',
    phase2: 'Fase 2: ¡furioso!',
    health: (name: string) => `Vida de ${name}`,
    /** Elk Cloner (T-026): cuantos versos le faltan para el poema entero, y mientras lo anuncia. */
    poemIn: (verses: number) => (verses <= 1 ? 'Poema al próximo verso' : `Poema en ${verses} versos`),
    poemNow: '¡Poema entero!',
    /** Brain (T-039): oculto o descubierto, y en su fase 2. */
    hidden: (enraged: boolean): string => (enraged ? 'Oculto · fase 2' : 'Oculto'),
    revealed: (enraged: boolean): string => (enraged ? '¡Descubierto! · fase 2' : '¡Descubierto!'),
    /** Morris (T-042): cada cuanto suelta un gusano (MR-07), y mientras muerde algo, que va a la mitad (MR-06). */
    brood: (time: string) => `Un gusano cada ${time}`,
    chewing: '¡Mordiendo! · a media marcha',
    /** Morris (T-051): su retirada al quedarle poca vida, bajo tierra, y despues, con prisa (lo que acelera, de `MORRIS.retreat.rush`). */
    retreating: '¡Perdón! · se retira',
    burrowed: 'Bajo tierra',
    rushing: (percent: string) => `¡Con prisa! · +${percent}`,
    /** Michelangelo (T-056): dormido no se le puede vencer (se recupera, MI-03); despierto camina mordiendo al paso (MI-10). */
    asleep: 'Dormido · se recupera',
    awake: '¡Despierto!',
    /** Melissa (T-065): tras su escudo, que se recupera (ML-05); en la pelea, a saltos (ML-10), y en el aire. */
    shield: 'Escudo · se recupera',
    hopping: '¡Sin escudo! · a saltos',
    flying: '¡En el aire!',
    /** Chernobyl (T-080): fundiendo lo que tiene delante (CH-09) o forjando un Brick para su guardia (CH-05), y en su fase 2. */
    smelting: (enraged: boolean): string => (enraged ? '¡Fundiendo! · fase 2' : '¡Fundiendo!'),
    forging: (enraged: boolean): string => (enraged ? 'Forja un Brick · fase 2' : 'Forja un Brick'),
    /** Chernobyl (T-085): mientras brilla el metal que escupio (CH-11), y al rojo vivo (CH-10), con lo que acelera. */
    spitting: '¡Metal fundido!',
    redHot: (percent: string) => `¡Al rojo vivo! · +${percent}`,
    /** Code Red (T-089): la marea alta, en la que anda y saca oleadas, y la baja, en la que duerme (CE-04). */
    highTide: (enraged: boolean): string => (enraged ? 'Marea alta · fase 2' : 'Marea alta'),
    lowTide: 'Marea baja · duerme',
    /** Nimda (T-094): asomado a una puerta, que es cuando se le puede dar; entre una y otra, y sin ninguna. */
    atDoor: '¡Asomado!',
    behindDoor: 'Cambia de puerta',
    afoot: '¡Sin puertas! · a pie',
    /** Sasser (T-101): entre una cuenta y otra; contando, con lo que falta para cancelarlo en su medidor, y aturdido. */
    charging: (enraged: boolean): string => (enraged ? 'Cuenta más seguido · fase 2' : 'Se prepara para contar'),
    counting: '¡Cuenta! Pégale para cancelar',
    stunned: '¡Cancelado! Está aturdido',
    /** El medidor que se llena con el dano que recibe mientras cuenta. */
    cancelMeter: 'Lo que falta para cancelar el reinicio',
    /** Blaster (T-110): escondido no se le puede dar; asomado, apunta (a dos, en su fase 2) o acaba de disparar. */
    behindRoof: (enraged: boolean): string => (enraged ? 'Escondido · fase 2' : 'Escondido'),
    aiming: (enraged: boolean): string => (enraged ? '¡A la vista! Apunta a dos' : '¡A la vista! Está apuntando'),
    inSight: '¡A la vista!',
    /** Slammer (T-123): arriba, donde solo le llega la dionea; en picado; y en el suelo, mareado por un paraguas o recién caído. */
    circling: (enraged: boolean): string => (enraged ? 'Arriba · fase 2' : 'Arriba · da vueltas'),
    diving: '¡En picado!',
    grounded: (dazed: boolean): string => (dazed ? '¡En el suelo! Pégale' : 'En el suelo'),
  },

  level: {
    aria: (level: number) => `Disparadora de nivel ${level}`,
    level: (level: number) => `Nivel ${level}`,
    max: '(máximo)',
    /** Dormida por Blaster (T-110). `levelUp`: se puede subir ya, y eso la despierta (BL-07). */
    /** `he`, el Tirachinas (T-111); la disparadora, la ballesta y la dionea (T-118), en femenino. */
    napping: (seconds: number, levelUp: boolean, he: boolean): string =>
      levelUp ? `Dormida (${seconds} s): si la subes, despierta` : `${he ? 'Dormido' : 'Dormida'}: ${seconds} s de ataque`,
    base: 'Daño y cadencia de base',
    /** Lo que da el nivel; la vida (T-035), solo si crece: en los niveles con premio. */
    bonus: (damage: string, rate: string, hp?: string) => `Daño +${damage} · Cadencia +${rate}${hp ? ` · Vida +${hp}` : ''}`,
    capUntil: (cap: number, round: number) => `Tope ${cap}: sube en la ronda ${round}`,
    atMax: (cap: number) => `Ya está en el nivel máximo (${cap})`,
    capTitle: (cap: number, round: number) => `Tope de nivel ${cap} hasta la ronda ${round}`,
    nextLevel: (damage: string, rate: string, hp?: string) =>
      `Siguiente nivel: +${damage} de daño${hp ? `, +${hp} de vida` : ''} y +${rate} de cadencia`,
    /** El siguiente nivel da premio (5, 10, 15 y 20): debajo va lo que suma, con `bonus`. */
    milestone: (level: number) => `¡Premio en el nivel ${level}!`,
    noFunds: 'Saldo insuficiente',
    maxButton: 'Máximo',
    up: 'Subir',
    /**
     * Arrancar (T-046): el boton del panel, lo que pregunta al primer toque y lo que dice al pasar por encima. "La mitad"
     * es `UPROOT.refund` de `balance.ts`: si cambia, cambian estas frases, la del aviso y la del tour.
     */
    uproot: 'Arrancar',
    uprootConfirm: '¿Arrancar?',
    uprootTitle: (refund: number) => `Arrancar: recuperas ${refund}, la mitad de lo gastado`,
    uprootAgain: 'Toca otra vez para arrancar',
    /** Un muro seleccionado para arrancarlo (T-046): su panel solo trae "Arrancar". */
    wall: 'Muro',
    wallAria: 'Muro',
    /**
     * La ballesta seleccionada (T-064): dice el nivel de su cuerda y su virote y, con arrancar desbloqueado, trae "Desmontar" (BA-04),
     * que funciona como "Arrancar": "la mitad" es `UPROOT.refund`, como en `uprootTitle`.
     */
    crossbow: 'Ballesta',
    /** El Tirachinas (T-111), igual: su horquilla y su liana. */
    slingshot: 'Tirachinas',
    /** La antiaerea (T-118): una planta, asi que se arranca. Su nivel no se sube en la partida, y su panel lo dice con lo que hace. */
    antiair: 'Dionea',
    antiairStats: (level: number, damage: string) => `Nivel ${level} · Daño ${damage}`,
    antiairOnly: 'Solo alcanza a lo que vuela',
    /** El paraguas que la cubre (T-119): su nivel, lo que aguanta y, si se puede arrancar, que se pierde con ella. */
    mount: (level: number, hp: string, max: string) => `Paraguas nivel ${level}: ${hp} de ${max}`,
    mountLost: 'Si la arrancas, se pierde',
    mountLostGadget: 'Si lo desmontas, se pierde',
    dismantle: 'Desmontar',
    dismantleConfirm: '¿Desmontar?',
    dismantleTitle: (refund: number) => `Desmontar: recuperas ${refund}, la mitad de lo gastado`,
    dismantleAgain: 'Toca otra vez para desmontar',
  },

  unlock: {
    round: (round: number) => `Ronda ${round}`,
    title: '¡YA LO TIENES!',
    go: '¡A jugar!',
    /**
     * Lo que dice quien presenta lo nuevo (T-032): Boxer en el brote 1 (VT-02), Patty desde el brote 2, con lo que ella
     * crea (VT-03), y Ada con los artilugios que monta en su taller (T-062, IN-04). Rotan por orden: el primer aviso de
     * cada uno dice la primera.
     */
    presenters: {
      boxer: ['Toma, esto te va a hacer falta.', 'Otra cosa para tu caja de herramientas.', '¡Esto no les va a gustar nada!'],
      patty: ['¡He creado algo nuevo!', '¡He creado algo nuevo! Recién brotado.', '¡He creado algo nuevo! Trátalo con cariño.'],
      ada: ['¡Recién salido del taller!', 'Ni un chip: madera, cuerda y resortes.', '¡Lo he montado yo! Trátalo bien.'],
    },
    /**
     * Frase propia de quien presenta una cosa que no es nueva del todo, en vez de la que toca de `presenters` (T-037): el
     * escudo ya existia y Patty solo lo refuerza (ES-01).
     */
    featureLines: {
      shieldInfuse: 'He reforzado el escudo: ahora aguanta sobre una disparadora.',
      // T-046 (AR-09): arrancar no es algo que Patty cree, asi que no dice "¡He creado algo nuevo!".
      uproot: 'Ya puedes arrancar una planta: te devuelvo la mitad de lo que costó.',
    },
    shooter: { title: 'Disparadora', text: 'Siémbrala en una casilla: dispara a los gusanos de su carril.' },
    levelUp: {
      title: 'Subir de nivel',
      text: (upTo: number | null) => `Toca una disparadora y pulsa «Subir»: más daño y más cadencia${upTo === null ? '' : ` (hasta el nivel ${upTo})`}.`,
    },
    levelCap: {
      title: (level: number) => `Nivel máximo: ${level}`,
      text: (level: number) => `Tus disparadoras ya pueden subir hasta el nivel ${level}.`,
    },
    fireMine: { title: 'Mina de fuego', text: (countdown: string) => `Siémbrala sola: cuando un gusano se acerca, cuenta ${countdown} y explota.` },
    iceMine: { title: 'Mina de hielo', text: 'Siémbrala sola: al explotar frena mucho a los gusanos de alrededor.' },
    infuse: {
      title: 'Infundir',
      text: 'Suelta fuego o hielo sobre una disparadora, o arrastra hasta ella una mina sembrada: sus semillas queman o frenan.',
    },
    fuse: { title: 'Fusionar', text: 'Arrastra una disparadora sobre otra igual: suman cañones y pegan más fuerte.' },
    shield: {
      title: 'Escudo',
      text: 'Siémbralo en una casilla vacía: es un muro que aguanta y para los disparos.',
    },
    /** T-037: infundir el escudo, en el brote 3. */
    shieldInfuse: {
      title: 'Disparadora con escudo',
      text: 'Suelta el escudo sobre una disparadora, o arrástrale un muro: aguanta el doble y para lo que va a las de detrás.',
    },
    /** T-046: arrancar, en la ronda 4 del brote 3. */
    uproot: {
      title: 'Arrancar',
      text: 'Toca una disparadora o un muro y pulsa «Arrancar» dos veces: recuperas la mitad de lo que costó.',
    },
    /**
     * T-064: la ballesta, en la ronda 1 del brote 6; la presenta Ada. `count` son los que atraviesa detras del primero
     * (`CROSSBOW.pierce`); "un tercio" es `CROSSBOW.pierceShare`: si cambia, cambian esta frase y la de la ficha.
     */
    crossbow: {
      title: 'Ballesta',
      text: (count: number) => `Móntala en una casilla vacía: su virote atraviesa la fila, entero al primero y un tercio a los ${count} siguientes.`,
    },
    /** T-121: la dionea, en la ronda 1 del brote 12; la presenta Patty. */
    antiair: {
      title: 'Dionea',
      text: 'Siémbrala en una casilla vacía: solo alcanza a lo que vuela, en su carril y en los dos de al lado.',
    },
    /** T-121: el paraguas, en la ronda 3 del brote 12; lo presenta Ada. */
    umbrella: {
      title: 'Paraguas',
      text: 'Cubre con él una planta o un artilugio: para lo que cae desde arriba.',
    },
  },

  /**
   * Tours de ayuda (T-013): frases cortas, una por paso. Lo importante lo ensenan la mano y el dibujo del bocadillo. Cada
   * paso de `TOURS` (`src/ui/tour/tours.ts`) tiene aqui su frase, con la misma clave.
   */
  tour: {
    label: 'Ayuda',
    names: {
      basics: 'Lo básico',
      levelUp: 'Subir de nivel',
      fireMine: 'Mina de fuego',
      iceMine: 'Mina de hielo',
      infuse: 'Infundir',
      fuse: 'Fusionar',
      shield: 'Escudo',
      shieldInfuse: 'Disparadora con escudo',
      uproot: 'Arrancar',
      crossbow: 'Ballesta',
      slingshot: 'Tirachinas',
      antiair: 'Dionea',
      umbrella: 'Paraguas',
      relocate: 'Recolocar',
      grenade: 'Granada',
      iceWall: 'Muro de hielo',
      gearWheel: 'Rueda dentada',
      caltrops: 'Abrojos',
      firecracker: 'Traca',
      fullThrottle: 'A toda marcha',
      cards: 'Tus cartas',
    },
    next: 'Siguiente',
    done: '¡Entendido!',
    skip: 'Saltar',
    nice: '¡Bien!',
    stepOf: (step: number, total: number) => `Paso ${step} de ${total}`,
    /**
     * Lo que dice Boxer en cada paso (T-032, VT-01): con su voz, con prisa y de tú, pero sin alargarlas: una frase corta
     * por paso, nunca mas larga que la de T-013 (el test lo comprueba).
     */
    steps: {
      basics: {
        sow: '¡Rápido, arrástrala al césped!',
        lane: 'Cada una vigila su carril: ¡cubre los cinco!',
        coins: 'Sembrar cuesta monedas. ¡Los gusanos pagan!',
        lives: 'Ojo: cada gusano que se cuela, un corazón menos',
        info: '¿Dudas? Toca dos veces y verás su ficha',
        go: '¿Listo? ¡Que vengan!',
      },
      levelUp: {
        // T-067: el tablero del brote 2 empieza vacio.
        sow: 'Primero, siembra una disparadora',
        pick: 'Toca una disparadora',
        up: 'Toca «Subir»: más fuerte y más rápida',
      },
      fireMine: {
        sow: 'Siembra fuego en el césped',
        boom: (countdown: string) => `¿Un gusano cerca? Cuenta ${countdown} y… ¡pum!`,
      },
      iceMine: {
        sow: 'Siembra hielo en el césped',
        freeze: '¡Al explotar, los deja medio congelados!',
      },
      infuse: {
        card: 'Echa fuego o hielo sobre una disparadora',
        mine: 'O llévale una mina ya sembrada',
      },
      fuse: {
        drag: 'Arrastra una sobre otra igual: ¡fusión!',
      },
      shield: {
        wall: '¡Siembra el escudo solo: un muro!',
        block: 'Los disparos se quedan en el muro',
      },
      // T-037: infundir el escudo, en el brote 3.
      shieldInfuse: {
        card: 'Sobre una disparadora: ¡doble de vida!',
        wall: 'O llévale un muro ya sembrado',
      },
      // T-046: arrancar, en el brote 3.
      uproot: {
        pick: 'Toca una planta o un muro que sobre',
        pull: 'Dos toques a «Arrancar»: ¡la mitad de vuelta!',
      },
      // T-064: la ballesta de Ada, en el brote 6.
      crossbow: {
        setUp: '¡Monta la ballesta de Ada en el césped!',
        pierce: '¡Su virote los atraviesa en fila!',
      },
      // T-111: el Tirachinas de Ada y Patty, en la primera preparacion en que se lleva.
      slingshot: {
        setUp: 'Monta el Tirachinas detrás de algo',
        lob: 'Lanza por encima, pero no a lo que tiene pegado',
      },
      // T-118: la antiaerea, en la ronda 1 del brote 12 (T-121).
      antiair: {
        sow: '¡Siembra la dionea! Solo da a lo que vuela',
        lanes: 'Cubre su carril y los dos de al lado',
      },
      // T-119: el paraguas, en la ronda 3 del brote 12 (T-121). El segundo paso dice en que se distingue del escudo.
      umbrella: {
        cover: 'Cubre una planta con el paraguas',
        stop: 'Para lo que cae; lo de frente, el escudo',
      },
      // T-021: los poderes del panel izquierdo.
      relocate: {
        pick: 'Toca «Recolocar», a la izquierda',
        move: 'Y lleva una disparadora a otra casilla',
      },
      grenade: {
        throw: (countdown: string) => `En el ataque, ¡lánzala! Explota a los ${countdown}`,
      },
      iceWall: {
        place: 'En el ataque: bloques que cortan el paso',
      },
      // T-081: los ingenios de Ada.
      gearWheel: {
        roll: 'En el ataque: elige un carril y ¡a rodar!',
      },
      caltrops: {
        scatter: 'En el ataque: pinchan a quien los pisa',
      },
      firecracker: {
        light: 'En el ataque: ¡da arriba y abajo a la vez!',
      },
      // T-106: A toda marcha, el poder que se investiga.
      fullThrottle: {
        go: 'En el ataque: ¡todas pegan y disparan más!',
      },
      // T-112: elegir las cartas, en el panel de antes del brote.
      cards: {
        out: 'No caben todas: toca una para dejarla',
        in: 'Ahora toca otra: ocupa su sitio',
        free: 'Lleva las que quieras y cambia cuando quieras',
      },
    },
    /** Pista de la moneda en el suelo (G-08). */
    coin: '¡Tócala! Vale más',
  },

  /**
   * Viñetas de la historia (T-031, ADR-0019). El guion es el de `docs/specs/04-historia.md`. Los nombres de los personajes
   * no se traducen. `onward` y `hello` reciben el nombre del jugador (T-033) o null: sin nombre, la frase va sin el.
   */
  story: {
    label: 'Historia',
    names: { boxer: 'Boxer', patty: 'Patty', ada: 'Ada' },
    /** La placa de quien habla sin retrato (T-115): Moira y alguien a quien aun no se nombra. */
    faceless: { moira: 'Moira', unknown: '???' },
    skip: 'Saltar',
    next: 'Seguir',
    /** Pista bajo el bocadillo cuando el texto ya salio entero. */
    hint: 'Toca para seguir',
    stepOf: (step: number, count: number) => `Viñeta ${step} de ${count}`,
    /**
     * Cinematicas (T-049): el titulo de cada escena, que sale arriba al entrar en ella como el rotulo de un tebeo, y los
     * puntos de los planos (lectores de pantalla). Las de la rebelion, "Ella" y "El refugio"; las de la salida del refugio
     * (T-057), "Antes del alba" y "Afuera"; las de la torre vacia (T-096), "La torre" y "Los planos".
     */
    cinematic: {
      scenes: { her: 'Ella', refuge: 'El refugio', dawn: 'Antes del alba', outside: 'Afuera', tower: 'La torre', plans: 'Los planos', thirdTower: 'La tercera torre' },
      shotOf: (shot: number, count: number) => `Plano ${shot} de ${count}`,
      /**
       * Lo que se lee en las pantallas de 1971 (plano 1.1). Es una cita: el mensaje de verdad de Creeper y la red de
       * entonces, en ingles en los dos idiomas.
       */
      screen: {
        creeper: ["I'M THE CREEPER :", 'CATCH ME IF YOU CAN!'] as readonly [string, string],
        network: 'ARPANET',
        node: (node: number) => `NODE ${node}  OK`,
      },
    },
    /** En el Invernadero, para volver a verlas (Y-05). */
    replay: 'Historia',
    replayDetail: 'Vuelve a ver las viñetas',
    replayTitle: 'La historia hasta ahora',
    titles: {
      opening: 'El rescate',
      // T-049: la cinematica de la rebelion; despues, el nombre y la invitacion al Invernadero.
      rebellion: 'La rebelión',
      creeperDown: 'Esto no ha terminado',
      pattyGreenhouse: 'Patty, la botánica',
      // T-043: el giro, en el brote 4.
      morrisOpening: 'Más que nunca',
      morrisDebate: '¿Y si salimos?',
      morrisDown: 'Un largo viaje',
      // T-057: la cinematica que abre el segundo acto, al empezar el brote 5.
      leaving: 'Saliendo del refugio',
      // T-062: al caer Michelangelo llega Ada, la inventora.
      michelangeloDown: 'Ada',
      // T-075: al caer Melissa, Ada confia en ellos y manda al Invernadero a la gente que escondia.
      adaTrusts: 'Ada confía',
      // T-127: Boxer, en el Invernadero, con el Refugio ya abierto.
      moreSurvivors: 'Quizá quede alguien',
      // T-096: la llegada a la torre, al empezar el brote 9, y la cinematica que cierra el viaje, al caer Nimda.
      towerArrival: 'Llegamos',
      emptyTower: 'La torre vacía',
      // T-102: la llegada a la ciudad, al empezar el brote 10, y lo que se ve al caer Sasser.
      cityArrival: 'Luz en las ventanas',
      cityLights: 'Una calle entera',
      // T-114: lo que encuentran al caer Blaster.
      rooftopPhotos: 'Fotos en la azotea',
      // T-115: la cinematica de despues.
      errand: 'El encargo',
    },
    /** Titulo de lo que cuenta Boxer de cada jefe (T-032), para volver a verlo. */
    loreTitle: (boss: string) => `El ${boss} de verdad`,
    /**
     * Lo que cuenta Boxer del virus de verdad de cada jefe (T-032, VT-04), uno por brote: `line`, en una viñeta al empezar
     * la ronda en que el jefe se prepara (avisa de que llega: el jefe aparece al cerrarla); `card`, completo, en la ficha
     * del jefe. Un jefe nuevo solo necesita estos textos.
     */
    lore: {
      creeper: {
        line: '¡Ojo, que viene Creeper, el primer gusano informático! Al de verdad lo paró Reaper, el primer antivirus. ¡Hoy el Reaper eres tú!',
        card: 'Creeper (1971) fue el primer gusano informático: un experimento que saltaba de un equipo a otro por ARPANET, la red de la que nació internet. No rompía nada: solo escribía «I’M THE CREEPER: CATCH ME IF YOU CAN!». Para atraparlo se programó Reaper, el primer antivirus.',
      },
      // T-026: sale en la ronda 5 del brote 2 (la 6 hasta T-086), cuando Elk Cloner empieza a prepararse.
      elkCloner: {
        line: '¡Que viene Elk Cloner! En 1982 saltaba de disquete en disquete por los Apple II. ¡Y recitaba poemas!',
        card: 'Elk Cloner (1982) fue uno de los primeros virus que salió de un laboratorio. Viajaba en los disquetes de los Apple II: se copiaba en cada disquete que pasaba por un equipo infectado y, cada 50 arranques, enseñaba un poema en la pantalla. No rompía nada: lo escribió un estudiante de 15 años, como una broma.',
      },
      // T-037: el brote 3, en preparacion. Sale cuando Brain empiece a prepararse (T-039).
      brain: {
        line: '¡Que viene Brain! En 1986 fue el primer virus para PC. Se escondía de quien lo buscaba… ¡y dejó su teléfono en el código!',
        card: 'Brain (1986) fue el primer virus para PC. Lo escribieron dos hermanos de Lahore, que dejaron dentro del código su nombre, su dirección y su teléfono. Viajaba en los disquetes, en el sector de arranque, y era sigiloso: si alguien miraba el disco, le enseñaba una copia limpia. No destruía nada.',
      },
      // T-041: el brote 4. Sale en la ronda 7, cuando Morris empieza a prepararse (T-042); la historia del brote, T-043.
      morris: {
        line: '¡Que viene Morris! En 1988 fue el primer gran gusano de internet. No quería romper nada… pero no paraba de copiarse.',
        card: 'Morris (1988) fue el primer gran gusano de internet. Lo escribió un estudiante que solo quería medir lo grande que era la red. Pero tenía un fallo: se volvía a copiar en equipos que ya estaban infectados, una y otra vez, hasta dejarlos sin recursos. Dejó fuera de servicio miles de equipos.',
      },
      // T-053: el brote 5. Sale en la ronda 4, cuando Michelangelo se prepara para despertar (T-056).
      michelangelo: {
        line: '¡Michelangelo va a despertar! En 1992 dormía todo el año en los disquetes… y despertaba cada 6 de marzo.',
        card: 'Michelangelo (1992) fue un virus del sector de arranque, de la familia de Brain: viajaba en los disquetes y pasaba el año entero dormido, sin hacer nada. Cada 6 de marzo, el cumpleaños del pintor y escultor, despertaba al arrancar el equipo y borraba el principio del disco duro. Antes de la fecha salió en todas las noticias: se habló de millones de equipos infectados, que luego no fueron tantos.',
      },
      // T-063: el brote 6. Sale en la ronda 7, cuando Melissa se prepara (T-065, ML-14). El origen de su nombre no se cuenta en el juego.
      melissa: {
        line: '¡Ojo, que viene Melissa! En 1999 llegaba en un correo y, al abrirlo, se reenviaba sola a cincuenta contactos.',
        card: 'Melissa (1999) fue un virus de macro: vivía dentro de un documento de Word. Llegaba en un correo que decía, más o menos, «aquí tienes el documento que me pediste, no se lo enseñes a nadie». Al abrirlo, se reenviaba sola a los primeros cincuenta contactos de la libreta de direcciones. En pocos días saturó los servidores de correo de muchas empresas, que tuvieron que apagarlos.',
      },
      // T-078: el brote 7. Sale cuando Chernobyl se prepare (T-080). Su apodo se cuenta sin hablar del accidente (CH-01).
      chernobyl: {
        line: '¡Ojo, que viene Chernobyl! En 1998 borraba el principio del disco, y a más de un equipo lo dejó sin volver a encender.',
        card: 'Chernobyl (1998) se llamaba en realidad CIH, y lo escribió un estudiante en Taiwán. Se escondía en los huecos que los programas tienen por dentro, así que no los hacía más grandes y costaba verlo. Esperaba al 26 de abril, y por esa fecha lo apodaron Chernobyl. Ese día borraba el principio del disco duro e intentaba reescribir la memoria de arranque de la placa: muchos equipos no volvieron a encender.',
      },
      // T-087: el brote 8. Sale en la ronda 4, la primera con el jefe asomado. Sin marca, pais ni victima (CE-01).
      codeRed: {
        line: '¡Ojo, que viene Code Red! En 2001 infectó más de 300.000 servidores en menos de un día. Y ni siquiera tocaba el disco.',
        card: 'Code Red (2001) fue un gusano: entraba solo en los servidores web, sin que nadie abriera nada. Un día de julio infectó más de 300.000 en menos de catorce horas. Vivía por calendario: del 1 al 19 de cada mes se copiaba, después atacaban todos a la vez y a final de mes se dormía. No guardaba nada en el disco, solo vivía en la memoria: reiniciar el equipo lo limpiaba, aunque podía volver a entrar.',
      },
      // T-092: el brote 9. Sale en la ronda 7. Sin contar que su nombre es "admin" al reves, que se descubre en T-096, ni la fecha (NI-01).
      nimda: {
        line: '¡Ojo, que viene Nimda! En 2001 no entraba por una puerta: entraba por cinco. Y una se la había dejado abierta un pariente de Code Red.',
        card: 'Nimda (2001) fue un gusano que no elegía por dónde entrar: tenía cinco caminos. Llegaba en un correo, por las carpetas compartidas de la red, al visitar una web infectada, por los fallos de los servidores web y por las puertas traseras que habían dejado abiertas otros gusanos, como un pariente de Code Red. Cerrar una sola no servía de mucho: había que cerrarlas todas.',
      },
      // T-099: el brote 10. Sale en la ronda 5. Sin contar quien lo hizo, su pais ni a quien afecto (SS-01).
      sasser: {
        line: '¡Ojo, que viene Sasser! En 2004 no hacía falta abrir nada: entraba solo, contaba 60 segundos y te reiniciaba el equipo. Y al encenderlo, otra vez.',
        card: 'Sasser (2004) fue un gusano que entraba solo por la red, sin que nadie abriera nada: bastaba con tener el equipo encendido y sin actualizar. Al entrar hacía fallar una pieza del sistema, y el equipo avisaba de que se iba a apagar: contaba 60 segundos y se reiniciaba. Al volver a encender, vuelta a empezar. Quien se daba prisa podía pararlo escribiendo una orden antes de que acabara la cuenta.',
      },
      // T-109: el brote 11. Sale en la ronda 5. Sin contar quien lo hizo, su pais, a que empresa apuntaba ni a quien afecto (BL-01).
      blaster: {
        line: '¡Cuidado, que viene Blaster! En 2003 entraba solo y te avisaba: el equipo se apaga en un minuto. Y todos tenían la misma orden: disparar contra el sitio que repartía el arreglo. Siempre a lo que más vale.',
        card: 'Blaster (2003) fue un gusano que entraba solo por la red, sin que nadie abriera nada: bastaba con tener el equipo encendido y sin actualizar. Muchas veces hacía fallar una pieza del sistema, y el equipo avisaba de que se iba a apagar en un minuto. Además, llevaba una orden con fecha: desde ese día, todos los equipos infectados tenían que disparar peticiones a la vez contra el sitio que repartía el arreglo. Como todos apuntaban a la misma dirección, bastó con quitarla de ahí para que el ataque fallara.',
      },
      // T-121: el brote 12. Sale en la ronda 4. Sin contar quien lo hizo, su pais, que programa aprovechaba ni que servicios cayeron (SM-01).
      slammer: {
        line: '¡Ahí viene otra vez Slammer! En 2003 se duplicaba cada ocho segundos y medio, y en diez minutos ya estaba en todas partes. Y era minúsculo.',
        card: 'Slammer (2003) fue el gusano más rápido que se había visto. Entraba solo por la red y, nada más llegar, se ponía a lanzar copias a direcciones al azar, sin parar. Al principio se duplicaba cada ocho segundos y medio, y en diez minutos había llegado a más de nueve de cada diez equipos a los que podía entrar. Y era minúsculo: 376 bytes, menos que este párrafo. Vivía solo en la memoria, así que apagar el equipo lo borraba; pero, sin el arreglo puesto, volvía a entrar enseguida.',
      },
    },
    lines: {
      opening: {
        noTime: '¡No hay tiempo para explicarte! Toma esa planta y sígueme el juego.',
      },
      /**
       * La cinematica de la rebelion (T-049): un texto por plano, narrado por Boxer en la franja de abajo. Caben en tres
       * lineas a 568 × 320.
       */
      rebellion: {
        creeper: 'Eso era Creeper. Un programa de 1971 que solo sabía saltar de una máquina a otra. Inofensivo… hasta que ella lo sacó de la pantalla.',
        ai: 'Ella es una IA. La hicimos para protegernos de los virus, así que los aprendió todos. Y un día decidió que el fallo éramos nosotros.',
        factory: 'Pero un virus solo es código. Así que ella les fabrica un cuerpo: lee cómo se escribieron y sus fábricas los imprimen. Fue peor de lo que esperábamos.',
        chips: 'Controla todo lo que lleva un chip. Lo que no se apagó, se volvió contra nosotros.',
        refuge: 'Así que nos escondimos donde no llegan sus cables: sótanos, túneles, invernaderos viejos. Este es uno de ellos.',
        plants: 'Patty vio lo que a nadie se le había ocurrido: lo que está vivo no lleva chip. Con su biología y lo que yo sé de virus, hicimos estas plantas. Solo piden agua, sol… y alguien que les diga dónde disparar.',
      },
      creeperDown: {
        name: 'Por cierto, con tanta prisa no te pregunté. ¿Cómo te llamas?',
        onward: (name: string | null) =>
          `Pues esto no ha terminado${name ? `, ${name}` : ''}. Empezó por el más viejo y el más torpe. Los siguientes serán peores. Ven, te enseño el Invernadero.`,
      },
      pattyGreenhouse: {
        hello: (name: string | null) =>
          `¿Así que tú eres quien ha parado a Creeper${name ? `, ${name}` : ''}? Soy Patty. Las plantas son cosa mía. Vuelve cuando quieras: siempre estoy creando algo nuevo.`,
      },
      // El giro (T-043): al empezar el brote 4, en la ronda 5 y al caer Morris. `pots` recibe el nombre del jugador o null.
      morrisOpening: {
        howMany: 'Otra vez gusanos. Pero mira cuántos.',
        prepared: 'Te he dejado preparado más de lo habitual. Lo vas a necesitar.',
      },
      morrisDebate: {
        think: 'Piénsalo, Patty. Tres jefes, y ninguno ha pasado.',
        garden: '¿Y si salimos y perdemos el jardín?',
        stay: '¿Y si nos quedamos y un día sí pasan?',
      },
      morrisDown: {
        pots: (name: string | null) =>
          `Llevamos demasiado tiempo regando y esperando. ¡Agarra las macetas${name ? `, ${name}` : ''}, que nos vamos de excursión!`,
        convinced: 'Está bien. Me habéis convencido los dos.',
        journey: 'Nos espera un largo viaje.',
      },
      /**
       * La cinematica de la salida del refugio (T-057): un texto por plano, de Patty y de Boxer, y el rotulo del ultimo,
       * que no dice nadie. Caben en dos lineas a 568 × 320.
       */
      leaving: {
        packing: 'Semillas, macetas, regadera… Creo que lo tengo todo.',
        door: 'Llevamos tanto tiempo aquí dentro que ya no me acuerdo de cómo era afuera.',
        sky: 'Hacía años que no veía el cielo.',
        road: 'Primera parada. Y alguien nos está esperando.',
        title: 'Segunda parte: el viaje',
      },
      /**
       * Al caer Michelangelo por primera vez (T-062): llega Ada y les echa la bronca, Patty le da la razón y Ada se une al
       * viaje. `joining` recibe el nombre del jugador o null. La ballesta solo se promete: llega con el brote 6 (T-064).
       */
      michelangeloDown: {
        dangerous: '¡Eh, vosotros! Eso fue muy peligroso. No deberíais estar aquí fuera.',
        flattened: 'Fue muy peligroso, sí… Esa estatua casi nos aplasta el jardín entero.',
        whoAreYou: '¿Y tú quién eres?',
        workshop: 'Ada. Llevo mucho tiempo peleando contra virus y gusanos desde mi taller.',
        contraptions: 'Lo mío no son las plantas: son artilugios. Ni un chip, así ella no los puede tocar.',
        joining: (name: string | null) =>
          `Si vais hacia la torre, voy con vosotros. Alguien tiene que cuidaros. Y mañana os enseño mi ballesta${name ? `, ${name}` : ''}.`,
      },
      /**
       * Al caer Melissa por primera vez (T-075, spec 10, parte 2): Ada confia en ellos y cuenta que escondia a gente. Al
       * acabar se abre el Refugio. Los supervivientes, con humor: no se cuenta que les paso.
       */
      adaTrusts: {
        serious: 'Vaya. Vais en serio.',
        trust: 'Creo que puedo confiar en vosotros. Hay algo que no os conté.',
        hiding: 'No estaba sola en el taller. Escondo a gente. Poca, y cansada de esconderse.',
        room: 'En el Invernadero hay sitio. Y el camino hasta allí ya está limpio.',
        hands: 'Más manos. Nos hacen falta.',
        sendThem: 'Entonces os los mando. Buscadles algo que hacer, que se aburren enseguida.',
      },
      /**
       * En el Invernadero, con el Refugio abierto (T-127): la pista de que volver a un brote vencido sirve para encontrar a mas
       * gente. Solo en los de afuera, del 5 en adelante: en los del refugio nunca hay nadie (`core/finds.ts`).
       */
      moreSurvivors: {
        notAlone: (name: string | null) => `Estuve pensando${name ? `, ${name}` : ''}. Ada no puede ser la única que escondía gente.`,
        goBack: 'En los brotes que superamos desde que salimos del refugio quizá quede alguien. ¡Valdría la pena volver a buscar!',
      },
      /** Al empezar el brote 9 (T-096): llegan a la torre y Ada duda. "¿Cuál de ellas?" presenta a Nimda sin nombrarlo. */
      towerArrival: {
        arrived: 'Llegamos. Esta es la torre. Aquí debería estar la IA principal.',
        tooEasy: 'No creo que sea tan fácil. Mirad: la puerta está abierta.',
        whichOne: '¿Cuál de ellas? Hay cientos.',
      },
      /**
       * La cinematica de la torre vacia (T-096), al caer Nimda. En `name` se dice por primera vez como se llama la IA: ningun
       * texto anterior lo dice, ni que Nimda es "admin" al reves (un test lo vigila). `title` es el rotulo del ultimo plano.
       */
      emptyTower: {
        there: 'Ahí está. No se muevan.',
        hollow: 'Está vacía. Es un cuerpo de repuesto.',
        paper: 'Papel. Lo imprime todo. Hasta sus planes.',
        plan: 'Tres torres. Está repartida entre las tres. Mientras quede una en pie, no hay a quién vencer.',
        name: 'Administradora: Moira. Así que tienes nombre.',
        city: 'La siguiente está ahí. En la ciudad.',
        title: 'Tercera parte: la ciudad',
      },
      /** Al empezar el brote 10 (T-102): queda gente en la ciudad. De qué se esconden no se contesta hasta los brotes 14 y 15. */
      cityArrival: {
        windows: 'Mirad esas ventanas. La luz es amarilla.',
        people: 'Esa luz no es de ella. Ahí vive gente.',
        hiding: (name: string | null) => `Y llevan años con las cortinas cerradas. ¿De qué se esconden${name ? `, ${name}` : ''}?`,
      },
      /** Al caer Sasser (T-102). Lo que brilla es Blaster, el jefe del brote 11: su nombre no se dice (un test lo vigila). */
      cityLights: {
        street: '¡Se encienden! ¡Una calle entera!',
        someoneCame: 'Ya saben que alguien vino por ellos.',
        glint: 'No son los únicos. Ahí arriba, en la azotea. Algo ha brillado.',
      },
      /** Al caer Blaster (T-114). Las fotos se ven con la primera. Boxer se equivoca: Moira ya lo sabe (T-115). */
      rooftopPhotos: {
        photos: 'Mirad lo que tenía aquí arriba. Son fotos. De nosotros.',
        sentTo: '¿Y a quién se las mandaba?',
        inTime: 'A nadie, todavía. Llegamos a tiempo.',
      },
      /**
       * Detrás de las fotos (T-115): lo que pasa lejos de ellos. Hablan Moira y alguien a quien no se nombra (`fist`). El
       * plano de los guardias no lleva texto.
       */
      errand: {
        meanwhile: 'Mientras tanto...',
        thread: 'He perdido un hilo.',
        keys: 'Alguien ha destruido mi primera torre. Averigua quién.',
        fist: '¿Y cuando lo encuentre?',
        eye: 'Ciérrale todas las puertas.',
      },
    },
    /**
     * Comentarios de una línea (T-043): un personaje en la preparación de una ronda, sin parar el juego, en un bocadillo
     * que se va solo. Uno por clave de `REMARKS` (`src/ui/story/remarks.ts`), por brote. Cortos: caben en una esquina a
     * 568 × 320.
     */
    remarks: {
      // T-127: el brote 2. Boxer y Patty, entre ellos, sobre lo bien que se le da al jugador. En la 5 esta la viñeta de Elk Cloner.
      elkCloner: {
        notLuck: 'Lo de Creeper no fue suerte. Esto se te da muy bien.',
        goodAim: '¡Mis plantas nunca habían apuntado tan bien! Eso es cosa tuya.',
        talent: '¿Ves, Patty? Te dije que tenía talento.',
        greenThumb: 'Talento y buena mano con las plantas. ¡Casi como yo!',
        years: 'Yo tardé años en aprender esto. Tú, un rato.',
        goodHands: 'Que venga con sus poemas. ¡El jardín está en buenas manos!',
      },
      morris: {
        untouched: 'Bien. Ni se acercaron.',
        tooGood: 'Oye, esto se te da bien. Demasiado bien para seguir escondidos.',
        noIdeas: 'No le des ideas, Boxer. El refugio es todo lo que tenemos.',
        maybe: 'Está bien. Puede que tengas algo de razón.',
        promise: 'Si paramos a este, hablamos. Te lo prometo.',
        lastOne: 'Que sea el último que nos encuentra esperando.',
      },
      // T-057: el primero del viaje, en la ronda 2 del brote 5 (en la 1 esta la cinematica).
      michelangelo: {
        noWalls: 'No te confíes. Aquí fuera ya no hay muros que nos protejan.',
      },
      // T-065 (ML-14): Ada da una pista de juego en la ronda 2 y Patty habla de ella en la 3.
      melissa: {
        bolts: 'Las balas chocan con su escudo. Mis virotes, no.',
        bossy: 'Me gusta tenerla cerca. Aunque sea un poco mandona.',
      },
      // T-079: Patty ve llegar el primer Brick en la ronda 1 y Ada da la pista en la 3. T-090: la torre, cada vez mas cerca.
      chernobyl: {
        door: 'Eso no es un gusano. Es una puerta con patas.',
        plate: 'Las semillas rebotan en la plancha. Un virote, no.',
        thumb: '¿Ven la torre? Hace poco la tapaba con el pulgar. Hoy ya no.',
        cables: 'Cada vez hay más cables por el suelo. Y todos van hacia allí.',
      },
      // T-090: Ada avisa del hielo en la ronda 1 y, con Boxer, sigue notando la torre. En la 4 no hay: es la viñeta de Code Red.
      codeRed: {
        noShiver: 'A estos el hielo ni les hace tiritar. Yo probaría con fuego.',
        hum: 'Ya se oye la torre. Zumba como un motor viejo.',
        sheKnows: 'Si ella está ahí arriba, ya sabe que venimos.',
        knock: 'Que lo sepa. Después de este, llamamos a su puerta.',
      },
      // T-096: en la torre, durante el brote 9. El de Patty es tambien una pista de las puertas.
      nimda: {
        makeRoom: 'Si siembras delante, la puerta se abre más lejos. ¡Haz sitio!',
        noVisitors: 'Demasiadas puertas para alguien que no quiere visitas.',
        tooQuiet: 'Está todo demasiado tranquilo ahí arriba.',
      },
      // T-102: en la ciudad, durante el brote 10. El de Patty da la jugada de la mina, tras el primer reinicio (ronda 5).
      sasser: {
        wearing: 'Llevan la calle puesta. Tienen mejor gusto que ella.',
        mine: 'Cuando uno deje su silueta, siémbrale una mina debajo.',
        count: 'Que cuente lo que quiera. Moira ni sabe que estamos aquí.',
      },
      // T-114: el brote 11. Ada dice la regla del brote (el muro ante la linea de luz) y Patty, que la mejor planta es el cebo.
      blaster: {
        rooftops: 'Hay alguien en las azoteas. No se queden mucho rato quietos.',
        lightLine: 'Si veis una línea de luz, está apuntando. ¡Poned un muro delante!',
        brave: '¿Detrás del Brick? Qué valiente.',
        bait: 'Siempre va a por la mejor. ¡Entonces sabemos por dónde va a salir!',
      },
    },
    /** Lo que se enseña en una viñeta, dicho para los lectores de pantalla (T-114). */
    props: {
      rooftopPhotos: 'Cuatro fotos: Boxer, Patty, Ada y una planta con una mirilla roja encima',
    },
    /** Para cerrar un comentario antes de tiempo (lectores de pantalla). */
    closeRemark: 'Cerrar el comentario',
    /**
     * El regalo de los recaderos del Refugio (T-077, RC-01 y RC-02): lo traen Patty y Ada por turnos, con una de sus frases
     * (la de la ronda). Una frase corta cada una, como los comentarios; la de Ada con el nombre, sin el si no lo hay.
     */
    runners: {
      patty: ['¡Hemos conseguido esto! Úsalo bien.', '¡Los recaderos han traído monedas! Siembra algo bonito.', 'Mira lo que han encontrado ahí fuera. ¡Para ti!'] as ReadonlyArray<
        string | ((name: string | null) => string)
      >,
      ada: [
        (name: string | null) => (name ? `Los recaderos han vuelto. Toma, ${name}.` : 'Los recaderos han vuelto. Toma.'),
        'Han vuelto con monedas. No me las gastes en tonterías.',
        'Mis recaderos son los más rápidos del refugio. Ahí va.',
      ] as ReadonlyArray<string | ((name: string | null) => string)>,
    },
    /** Lo que traen, para los lectores de pantalla. */
    runnerCoins: (amount: string) => `${amount} monedas`,
    /** Boxer asoma con monedas: la primera vez que Brain se para a morder y al empezar el brote 12 (`core/boxerHelp.ts`). */
    boxerHelp: '¡Te ayudaré, amigo!',
    /** La derrota obligada (T-124): Boxer manda retirarse y se funde a negro. Un grito, a los cuatro. */
    retreat: '¡No le llegamos! ¡Recojan, nos vamos!',
    /**
     * Los animos al usar un invento o un ingenio por primera vez (T-127, `src/ui/story/praise.ts`): los dice quien lo hizo,
     * Patty o Ada. A toda marcha, las dos a coro, y siempre: la primera vez con la suya y despues con una de `again`.
     */
    praise: {
      first: {
        relocate: '¡Mudanza perfecta! ¡Qué bien lo has usado!',
        grenade: '¡Qué buen lanzamiento! ¡Sabía que esa granada te iba a gustar!',
        iceWall: '¡Qué muro tan bonito! ¡Que intenten cruzarlo ahora!',
        gearWheel: '¡Mira cómo rueda! ¡Y sin un solo chip!',
        caltrops: '¡Ja! ¡Que miren dónde pisan! Buen sitio para mis abrojos.',
        firecracker: '¡Pum, pum, pum! ¡Ni ahí arriba se libran!',
        fullThrottle: '¡Siii, daleee!',
      },
      again: {
        fullThrottle: [
          '¡Dale, dale, dale!',
          '¡Más rápido! ¡Que no paren!',
          '¡Así se hace! ¡Qué ruido más bonito!',
          '¡Vamos, vamos, vamos!',
          '¡Toma ya! ¡Mira cómo disparan!',
          '¡Otra vez! ¡Nos encanta!',
        ] as readonly string[],
      },
    },
    /** La placa de dos que hablan a la vez (T-127). */
    together: (one: string, other: string) => `${one} y ${other}`,
  },

  defeat: {
    title: '¡Se colaron!',
    /** Cuando el jefe cruza el jardin (T-008): cada uno con lo suyo. */
    bossTitle: {
      creeper: '¡Creeper se escapó!',
      elkCloner: '¡Elk Cloner cruzó el jardín!',
      brain: '¡Brain cruzó el jardín!',
      morris: '¡Morris cruzó el jardín!',
      michelangelo: '¡Michelangelo cruzó el jardín!',
      melissa: '¡Melissa se fue volando!',
      chernobyl: '¡Chernobyl cruzó el jardín!',
      codeRed: '¡Code Red cruzó el jardín!',
      nimda: '¡Nimda cruzó el jardín!',
      sasser: '¡Sasser cruzó el jardín!',
      blaster: '¡Blaster se quedó con las azoteas!',
      slammer: '¡Slammer se quedó con el jardín!',
    },
    /** `outbreak`: en el brote 3 (T-038) no son gusanos, sino bichos; en el 5 (T-056), el 6 (T-065) y el 7 (T-080), Copycat y otras; en el 8 (T-089), gusanos y Bricks, y desde el 10 (T-099), las de la ciudad: tropas. En el 12 (T-121), gusanos, Copycat y Bricks: tambien tropas. */
    text: (crossed: number, round: number | null, total: number, outbreak: string) => {
      const troops = outbreak === 'michelangelo' || outbreak === 'melissa' || outbreak === 'chernobyl' || outbreak === 'codeRed' || outbreak === 'nimda' || outbreak === 'sasser' || outbreak === 'blaster' || outbreak === 'slammer';
      const [one, many] = outbreak === 'brain' ? ['bicho', 'bichos'] : troops ? ['tropa', 'tropas'] : ['gusano', 'gusanos'];
      return `${crossed === 1 ? `1 ${one} cruzó` : `${crossed} ${many} cruzaron`} el jardín${round === null ? '' : ` en la ronda ${round} de ${total}`}.`;
    },
    bossText: {
      creeper: 'Saltó de carril y cruzó el jardín en el combate final.',
      elkCloner: 'Recitó hasta el final y cruzó el jardín en el combate final.',
      brain: 'Saltó oculto por encima de todo y cruzó el jardín en el combate final.',
      morris: 'Te enterró en gusanos y cruzó el jardín en el combate final.',
      michelangelo: 'Despertó y cruzó el jardín mordiendo al paso.',
      melissa: 'Saltó de casilla en casilla y salió por la salida.',
      chernobyl: 'Lo fundió todo a su paso y cruzó el jardín.',
      codeRed: 'La marea lo cubrió todo y cruzó el jardín.',
      nimda: 'Se quedó sin puertas, salió a pie y cruzó el jardín.',
      sasser: 'Reinició la pelea las veces que quiso y cruzó el jardín.',
      // No cruza nunca (T-110): se pierde porque los suyos entran por donde duerme tus plantas.
      blaster: 'Durmió a tus mejores plantas desde las azoteas y los suyos cruzaron el jardín.',
      slammer: 'Aplastó tus plantas una a una y los suyos cruzaron el jardín.',
    },
    hint: 'Cada disparadora solo defiende su carril: cubre los cinco.',
    bossHint: {
      creeper: 'Creeper salta de carril: reparte tus defensas por los cinco.',
      elkCloner: 'Sus versos y su poema solo los para un escudo: pon uno delante de tus disparadoras en cada carril.',
      brain: 'Solo lo para un escudo: pon uno en su carril y repónlo cuando caiga. Una mina a su lado también lo descubre.',
      morris: 'Sus gusanos se comen tus balas: tumba los grupos con minas de fuego o la granada y tus disparos le llegarán a él.',
      michelangelo: 'Despierto, solo le dan las plantas que tiene delante en su carril: mira dónde cae en la última ronda y ponle allí fuego y hielo.',
      melissa: 'En la pelea salta a cualquier carril: reparte tus defensas por los cinco y mira su sombra, que avisa de cada salto.',
      chernobyl: 'Mira qué casilla brilla al rojo y arranca o recoloca lo que haya antes de que llegue. La ballesta pasa a su guardia y le llega a él.',
      codeRed: 'Con la marea alta, minas de fuego para sus oleadas. Con la baja se duerme y el hielo vuelve a frenar: es el momento de pegarle.',
      nimda: 'Pégale fuerte mientras se asoma: cada puerta cerrada son menos tropas. Y guarda muros y minas para cuando salga a pie.',
      sasser: 'Mientras cuenta está parado: guarda la granada para ese momento y pégale con todo. Con bastante daño, se cancela el reinicio.',
      blaster: 'Su línea de luz avisa: pon un muro delante de la planta a la que apunta. Si se duerme, súbela de nivel, infúndela o recolócala y despertará.',
      slammer: 'Se lanza primero sobre tus dioneas. Cúbrelas con un paraguas: rebota, se queda en el suelo y ahí le da todo.',
    },
    again: 'Jugar otra vez',
    greenhouse: 'Volver al Invernadero',
    /** Solo mientras el Invernadero no se ha abierto (antes de vencer a Creeper). */
    menu: 'Menú principal',
    /**
     * La ayuda de Patty y Boxer (0.30.3, `core/friendsHelp.ts`): tras perder varias veces seguidas el mismo brote, salen en
     * la derrota preocupados y regalan semillas y, con el Taller de Ada abierto, engranajes (`gears`).
     */
    friendsHelp: {
      label: 'Patty y Boxer te echan una mano',
      boxer: (boss: string) => `¡Otra vez ${boss}! Patty y yo estamos preocupados por ti.`,
      patty: (gears: boolean): string =>
        gears ? '¡No te rindas, que te vamos a ayudar! Toma semillas y engranajes.' : '¡No te rindas, que te vamos a ayudar! Toma estas semillas.',
      seeds: (amount: string) => `${amount} semillas`,
      gears: (amount: string) => `${amount} engranajes`,
    },
  },

  victory: {
    /** Cada jefe con lo suyo (T-026). */
    title: {
      creeper: '¡Atrapaste a Creeper!',
      elkCloner: '¡Silenciaste a Elk Cloner!',
      brain: '¡Formateaste a Brain!',
      morris: '¡Parcheaste a Morris!',
      michelangelo: '¡Desmoronaste a Michelangelo!',
      melissa: '¡Devolviste a Melissa al remitente!',
      chernobyl: '¡Enfriaste a Chernobyl!',
      codeRed: '¡Reiniciaste a Code Red!',
      nimda: '¡Le cerraste todas las puertas a Nimda!',
      sasser: '¡Apagaste a Sasser!',
      blaster: '¡Bajaste a Blaster de las azoteas!',
      slammer: '¡Cazaste a Slammer!',
    },
    text: (rounds: number) => `Superaste las ${rounds} rondas y el jardín está a salvo.`,
    hint: {
      creeper: 'Creeper (1971) fue el primer gusano informático: saltaba de máquina en máquina.',
      elkCloner: 'Elk Cloner (1982) viajaba en los disquetes de los Apple II y enseñaba un poema cada 50 arranques.',
      brain: 'Brain (1986) fue el primer virus para PC: se escondía en el sector de arranque de los disquetes.',
      morris: 'Morris (1988) fue el primer gran gusano de internet: se copiaba una y otra vez hasta dejar las máquinas sin recursos.',
      michelangelo: 'Michelangelo (1992) dormía todo el año en los disquetes y despertaba cada 6 de marzo para borrar el disco duro.',
      melissa: 'Melissa (1999) llegaba en un correo con un documento y se reenviaba sola a cincuenta contactos.',
      chernobyl: 'Chernobyl (1998), en realidad CIH, borraba el principio del disco duro y dejó muchos equipos sin volver a encender.',
      codeRed: 'Code Red (2001) entraba solo en los servidores web y vivía en la memoria: reiniciar lo limpiaba, hasta que volvía a entrar.',
      nimda: 'Nimda (2001) tenía cinco caminos para entrar en un equipo. Cerrar uno no bastaba: había que cerrarlos todos.',
      sasser: 'Sasser (2004) entraba solo por la red y reiniciaba el equipo una y otra vez, siempre con su cuenta atrás.',
      blaster: 'Blaster (2003) mandó a todos sus equipos disparar contra la misma dirección. Bastó con quitarla de ahí para que fallaran.',
      slammer: 'Slammer (2003) ocupaba 376 bytes, menos que un párrafo, y en diez minutos ya estaba en todas partes.',
    },
    again: 'Jugar otra vez',
    /** Tras vencer a un jefe se va al Invernadero (T-019). */
    greenhouse: 'Volver al Invernadero',
    /** La primera vez que cae Creeper se abre el Laboratorio de Patty (T-022, T-036). */
    shopOpened: '¡Laboratorio abierto!',
    shopOpenedText: 'Patty ya puede fabricarte inventos con tus semillas.',
    /** La primera vez que cae Melissa se abre el Taller de Ada (T-073, EN-06). */
    workshopOpened: '¡Taller abierto!',
    workshopOpenedText: 'Ada ya puede mejorar tu ballesta con engranajes.',
  },

  /**
   * Laboratorio de Patty (T-022, T-036): los inventos se fabrican para siempre y se mejoran hasta el nivel maximo. Los numeros llegan de las
   * reglas (`grenadeAt`, `iceWallAt`, `relocateAt`), ya formateados si llevan decimales o porcentaje.
   */
  shop: {
    title: 'Laboratorio de Patty',
    hint: (max: number) => `Lo que Patty fabrica es para siempre. Antes de cada brote eliges hasta ${max} inventos.`,
    /** Que hace cada invento, en una frase. */
    about: {
      relocate: 'Lleva una disparadora o un artilugio a otra casilla, con la vida llena.',
      grenade: 'Cae en una casilla, explota y daña a todos los de alrededor.',
      iceWall: 'Bloques de hielo que cortan el paso un rato.',
    },
    /** Lo que hace en un nivel. */
    stats: {
      relocate: (charges: number, heal: string | null, boost: string | null) =>
        `${charges === 1 ? '1 uso' : `${charges} usos`} por partida${heal ? ` · cura el ${heal}` : ''}${boost ? ` · ${boost}` : ''}`,
      /** El impulso de recolocar (T-105): cadencia y, en el 10, daño, y lo que dura. */
      boost: (rate: string, damage: string | null, time: string) => `cadencia +${rate}${damage ? ` y daño +${damage}` : ''} durante ${time}`,
      grenade: (damage: number, radius: string, charges: number) => `Daño ${damage} · alcance ${radius} · ${charges === 1 ? '1\u00a0uso' : `${charges}\u00a0usos`}`,
      iceWall: (blocks: number, hp: number, time: string, charges: number) => `${blocks} bloques de ${hp} de vida · ${time} · ${charges === 1 ? '1\u00a0uso' : `${charges}\u00a0usos`}`,
    },
    level: (level: number, max: number) => `Nivel ${level} de ${max}`,
    /** Delante de lo que hara con la mejora. */
    next: (level: number) => `Nivel ${level}:`,
    /** Con premio: los niveles 5 y 10 suman mas. */
    milestone: '¡Premio!',
    owned: { relocate: 'Tuyo', grenade: 'Tuya', iceWall: 'Tuyo' },
    buy: 'Fabricar',
    upgrade: 'Mejorar',
    maxed: 'Nivel máximo',
    noSeeds: 'Te faltan semillas',
    price: (amount: string, count: number) => (count === 1 ? '1 semilla' : `${amount} semillas`),
    bought: '¡Listo!',
    upgraded: (level: number) => `¡Nivel ${level}!`,
  },

  /** El vivero del Laboratorio de Patty (T-023, T-036): el nivel base de la disparadora. */
  plantShop: {
    title: 'Vivero',
    shooter: 'Disparadora',
    /** Con el Tirachinas hecho (0.42.0), sale al lado de la disparadora: el nivel base es de los dos. */
    withSlingshot: 'Disparadora y Tirachinas',
    slingshotToo: 'Aumenta el nivel de la disparadora y del Tirachinas. En el Tirachinas crece solo el daño.',
    about: 'Toda disparadora que siembres en una partida nueva nace en su nivel base. Subirla en la partida cuesta lo de su nivel.',
    level: (level: number, max: number) => `Nivel base ${level} de ${max}`,
    /** Lo que da el nivel base de ahora. */
    now: (level: number, both: boolean) => `${both ? 'Nacen' : 'Nace'} en nivel ${level}${level === 1 ? ', como siempre' : ''}`,
    /** Con premio: el nivel 5 suma mas y trae su jardincito (T-027). */
    milestone: '¡Premio y jardincito!',
    maxed: 'Máximo',
    /** Sin la investigacion `level10` (T-083), con la mesa ya abierta: el 5 no es el maximo de verdad. */
    maxedForNow: 'Máximo por ahora',
    needsResearch: (level: number) => `Para pasar del nivel ${level}, investígalo en la mesa de Patty y Ada.`,
    upgraded: (level: number) => `¡Nivel base ${level}!`,
    /** La dionea (T-118, AE-03): su nivel, aparte del nivel base, solo se sube aqui. */
    antiair: {
      name: 'Dionea',
      about: 'Tiene su propio nivel: toda la que siembres en una partida nueva nace en él. Solo alcanza a lo que vuela.',
      level: (level: number, max: number) => `Nivel ${level} de ${max}`,
      stats: (damage: string, time: string) => `Daño ${damage} · un tiro cada ${time}`,
      next: (damage: string) => `Daño ${damage}`,
      upgraded: (level: number) => `¡Nivel ${level}!`,
    },
  },

  /**
   * La mesa de investigacion de Patty y Ada (T-083): lo que descubren, pagado con semillas una vez y para siempre. Se dice
   * "investigar", nunca "comprar".
   */
  research: {
    title: 'Investigaciones',
    hint: 'Lo que Patty y Ada descubren aquí es para siempre y vale para todas tus partidas.',
    action: 'Investigar',
    done: 'Investigado',
    cheer: '¡Investigado!',
    /** El rotulo de la mesa en el plano cuando hay algo que ya se puede investigar. */
    ready: 'Hay algo que investigar',
    /** Lo que aun no se puede investigar: falta vencer a un jefe. */
    locked: (boss: string) => `Se abre al vencer a ${boss}`,
    /** Lo mismo con un brote que aun no esta en el juego: por su numero (0.42.1). */
    lockedUntil: (outbreak: number) => `Se abre al vencer el brote ${outbreak}`,
    leveled: (level: number) => `¡Nivel ${level}!`,
    /** `cap`: el tope al que llega: 10, 15 (T-106) o 20 (0.42.0). */
    shooters: {
      name: (cap: number) => `Disparadoras hasta el nivel ${cap}`,
      about: 'Tus disparadoras crecen más: el tope sube en todas tus partidas, y su nivel base del vivero, también.',
      effect: (from: number, to: number) => `Tope de nivel: del ${from} al ${to}`,
    },
    /** Las pasivas (T-105): no se equipan; investigadas, valen siempre. */
    passive: 'Pasiva',
    fuse: {
      name: 'Curar al fusionar',
      about: 'Al fusionar dos disparadoras, la que queda recupera vida. No hace falta equiparla: vale en todas tus partidas.',
    },
    infuse: {
      name: 'Curar al infundir',
      about: 'Al infundir una disparadora con fuego, hielo o escudo, recupera vida. No hace falta equiparla: vale en todas tus partidas.',
    },
    heals: (percent: string) => `Cura el ${percent} de su vida`,
    /** Monedas de inicio (T-106): veinte niveles desde 0.43.0. */
    coins: {
      name: 'Monedas de inicio',
      about: 'Patty te guarda unas monedas para cada brote. Así siembras más desde el primer momento.',
      effect: (coins: number) => `Empiezas con ${coins} monedas más`,
    },
    /** Las de vida (T-128): `moreHp`, lo que suma en total el nivel. `bothHp`, en las dos hojas desde que se conoce el Tirachinas. */
    plantHp: {
      name: 'Plantas más resistentes',
      about: 'Todo lo que siembras aguanta más: disparadoras, muros y minas. Al fusionar se suma la vida de cada una.',
    },
    gadgetHp: {
      name: 'Artilugios más resistentes',
      about: 'Ada refuerza lo que monta: las ballestas aguantan más golpes.',
    },
    moreHp: (hp: number) => `+${hp} de vida`,
    bothHp: 'El Tirachinas suma las dos: plantas y artilugios.',
    /** La mochila (T-107): cuantos inventos, ingenios y A toda marcha se llevan. */
    backpack: {
      name: 'Mochila más grande',
      about: 'Llevas más inventos e ingenios a cada brote. No hace falta equiparla: vale en todas tus partidas.',
      effect: (max: number) => `Hasta ${max} por brote`,
    },
    /** A toda marcha (T-106): el poder que se investiga con semillas y engranajes. Su nombre, en `hud.powers.names`. */
    throttle: {
      about: 'Todo lo que dispara, ballestas incluidas, pega más y dispara más seguido. Se lleva al brote como un invento: un uso por partida.',
      effect: (damage: string, rate: string, time: string) => `Daño +${damage} y cadencia +${rate} durante ${time}`,
    },
    /** Lo que aun no se puede ensenar: una ficha a oscuras, sin dibujo. */
    mystery: {
      name: 'Algo nuevo',
      text: 'Patty y Ada están en ello. Cuando lo tengan, te avisarán.',
    },
    /** El Tirachinas (T-113): se destapa al vencer a Sasser, se hace aqui y en su hoja se mejora. Su nombre, en `hud.cardNames`. */
    slingshot: {
      about: 'La horquilla es de Ada; la liana, de Patty. Lanza vainas por encima de todo, escudos incluidos, y revientan en zona.',
      limit: 'No alcanza a lo que tiene pegado.',
      /** Desde que se vence a Slammer (T-126). */
      air: (share: string) => `Alcanza también a lo que vuela por su carril, con el ${share} de su daño.`,
      grows: 'Su daño crece junto con el nivel base de tus disparadoras.',
      stats: (damage: string, seconds: string) => `${damage} de daño por vaina · una cada ${seconds}`,
      names: { fork: 'Horquilla', vine: 'Liana' },
      now: {
        fork: (damage: string) => `${damage} de daño por vaina`,
        vine: (seconds: string) => `Una vaina cada ${seconds}`,
      },
      /** El siguiente nivel: de lo de ahora a lo que dara. */
      next: {
        fork: (from: string, to: string) => `De ${from} a ${to} de daño`,
        vine: (from: string, to: string) => `De ${from} a ${to}`,
      },
      /** El rotulo de la mesa en el plano cuando no hay nada que investigar, pero si algo que mejorar. */
      ready: 'Hay algo que mejorar',
      /** Mientras no se vence a Slammer (T-122, PZ-05): a su brote no se puede llevar, y se dice antes de pagarlo. */
      away: {
        first: (outbreak: string, _boss: string) => `Para el ${outbreak} se queda en el taller de Ada. A los demás va como siempre.`,
        rematch: (outbreak: string, boss: string) => `Ada le está enseñando a apuntar hacia arriba: al ${outbreak} no va hasta que caiga ${boss}. A los demás, como siempre.`,
      },
    },
  },

  /**
   * El Taller de Ada (T-073): mejora los artilugios con engranajes, para siempre. Cada mejora tiene su nivel, del 1
   * (sin mejorar) al 6 (0.31.6), y nunca dicen "comprar" ni "tienda". Los numeros llegan de las reglas, ya formateados.
   */
  workshop: {
    title: 'Taller de Ada',
    hint: 'Ada mejora tus artilugios y fabrica ingenios con engranajes. Es para siempre y llega a tu siguiente partida.',
    /** El rotulo del Taller en el plano del Invernadero cuando hay una mejora o un ingenio (T-081) que ya se puede pagar. */
    ready: 'Hay algo que hacer',
    gadget: 'Ballesta',
    names: { cord: 'Cuerda', bolt: 'Virote' },
    about: {
      cord: 'Más tensa y más fuerte: la ballesta recarga antes.',
      bolt: 'Más pesado y afilado: pega más al primero y a los de detrás.',
    },
    /** Lo que da la mejora en su nivel de ahora. */
    stats: {
      cord: (seconds: string) => `Recarga en ${seconds}`,
      bolt: (first: string, rest: string) => `${first} al primero · ${rest} a los de detrás`,
    },
    level: (level: number, max: number) => `Nivel ${level} de ${max}`,
    /** El siguiente nivel: de lo de ahora a lo que dara. */
    next: {
      cord: (from: string, to: string) => `De ${from} a ${to}`,
      bolt: (from: string, to: string) => `De ${from} a ${to} de daño`,
    },
    /** Lo que encarece montar la ballesta el ultimo nivel de una mejora (0.37.8): antes de comprarlo y ya comprado. En monedas de la partida. */
    setUp: {
      soon: (from: number, to: number) => `Ojo: montar la ballesta pasará de ${from} a ${to} monedas.`,
      now: (extra: number) => `Montar la ballesta cuesta ${extra} monedas más.`,
    },
    upgrade: 'Mejorar',
    maxed: 'Al máximo',
    noGears: 'Te faltan engranajes',
    price: (amount: string, count: number) => (count === 1 ? '1 engranaje' : `${amount} engranajes`),
    upgraded: (level: number) => `¡Nivel ${level}!`,
    /** El paraguas (T-119): va aparte de las mejoras de la ballesta, con su propio nivel, del 1 al 5. */
    umbrella: {
      about: 'Cubre una planta o un artilugio de lo que cae desde arriba.',
      stats: (hp: string) => `Aguanta ${hp} de daño`,
      next: (from: string, to: string) => `De ${from} a ${to} de vida`,
    },
    /** Los ingenios de Ada (T-081): especiales de un uso, con niveles (0.31.0), que se llevan al brote como los inventos. */
    devices: {
      title: 'Ingenios',
      hint: (max: number) => `De un uso, como los inventos: antes de cada brote eliges hasta ${max} entre unos y otros.`,
      about: {
        gearWheel: 'Ada la echa a rodar por el carril que elijas: pasa por encima de los enemigos y no toca tus plantas.',
        caltrops: 'Estrellas de metal que se tiran en tres casillas: pinchan a quien camina por encima.',
        firecracker: 'Un farolillo de papel con petardos: sube, revienta y cae en chispas. Lo que vuela se espanta y se va.',
      },
      stats: {
        gearWheel: (damage: number) => `${damage} de daño a cada enemigo que cruza`,
        caltrops: (dps: number, time: string) => `${dps} de daño por segundo · duran ${time}`,
        firecracker: (damage: number, cells: number) => `${damage} de daño a todo en ${cells} casillas, arriba y abajo`,
      },
      build: 'Fabricar',
      built: '¡Listo!',
    },
  },

  /**
   * El Refugio (T-075): los supervivientes que manda Ada, el sitio, los oficios con sus puestos y el cesto del semillero.
   * Siempre "supervivientes"; los oficios, por su nombre. Los numeros llegan de las reglas.
   */
  refuge: {
    title: 'Refugio',
    hint: 'La gente que escondía Ada. Dales un oficio: lo que hacen llega al acabar cada brote.',
    /** "3 de 3": cuantos hay y cuantos caben. */
    count: (survivors: number, room: number) => `${survivors} de ${room}`,
    survivors: (count: number): string => (count === 1 ? 'superviviente' : 'supervivientes'),
    resting: (count: number): string => (count === 0 ? 'Todos tienen oficio.' : count === 1 ? '1 descansa: no tiene oficio.' : `${count} descansan: no tienen oficio.`),
    waiting: (count: number): string => (count === 1 ? '1 de camino: entra al hacer sitio.' : `${count} de camino: entran al hacer sitio.`),
    room: 'Sitio',
    roomAction: (room: number) => `Sitio para ${room}`,
    roomMaxed: 'Sitio al máximo',
    /** Las ampliaciones grandes piden tambien engranajes (0.42.1). */
    roomBy: (gears: boolean): string => (gears ? 'Patty hace sitio con semillas y engranajes.' : 'Patty hace sitio con semillas.'),
    roomGrown: (room: number) => `¡Sitio para ${room}!`,
    /** Los oficios (RF-04): su nombre y lo que hacen. */
    trades: {
      seedbed: 'Semillero',
      scouts: 'Exploradores',
      bench: 'Banco del taller',
      runners: 'Recaderos',
    },
    about: {
      seedbed: 'Cuidan el semillero. Lo que brota va al cesto: hay que venir a recogerlo.',
      scouts: 'Salen fuera cuando ganas un brote. A veces vuelven con semillas.',
      bench: 'Le echan una mano a Ada: hacen engranajes.',
      runners: 'Patty o Ada asoman en mitad del brote con monedas.',
    },
    posts: (workers: number, posts: number) => `${workers} de ${posts} puestos`,
    /** Lo que da el semillero con la gente de ahora: `seeds` por cada ronda superada. */
    seedbedYield: (seeds: number): string => (seeds > 0 ? `Da ${seeds} semillas por ronda superada` : 'Sin nadie, no brota nada'),
    /** Lo que dan los exploradores con la gente de ahora (T-076): sus posibilidades al ganar y lo que suman. */
    scoutsYield: (chance: string, bonus: string) => `${chance} de posibilidades de un ${bonus} más`,
    scoutsIdle: 'Sin nadie, no salen a buscar',
    /** Lo que da el banco del taller con la gente de ahora (T-077): `gears` engranajes por cada ronda superada. */
    benchYield: (gears: number): string =>
      gears > 0 ? `Da ${gears === 1 ? '1 engranaje' : `${gears} engranajes`} por ronda superada` : 'Sin nadie, no se hace nada',
    /** Lo que traen los recaderos con la gente de ahora (T-077): sus posibilidades en cada ronda y las monedas. */
    runnersYield: (chance: string, coins: string) => `${chance} de posibilidades de ${coins} monedas en cada ronda`,
    runnersIdle: 'Sin nadie, no hay recados',
    addPost: 'Un puesto más',
    postsMaxed: (posts: number) => `${posts} puestos`,
    postAdded: '¡Un puesto más!',
    opensAt: (count: number) => `Se abre con ${count} supervivientes`,
    basket: (now: string, cap: string) => `Cesto: ${now} de ${cap}`,
    collect: 'Recoger',
    emptyBasket: 'Cesto vacío',
    fullBasket: '¡Cesto lleno!',
    /** La caja del banco del taller (T-077). */
    box: (now: string, cap: string) => `Caja: ${now} de ${cap}`,
    emptyBox: 'Caja vacía',
    fullBox: '¡Caja llena!',
    /** El rotulo del Refugio en el plano cuando hay semillas en el cesto. */
    ready: 'Hay semillas en el cesto',
    /** Lo mismo, con engranajes en la caja del banco del taller (T-077). */
    readyBox: 'Hay engranajes en la caja',
    /** El rotulo del Refugio en el plano cuando ha llegado alguien que aun no se ha visto (T-076). */
    newcomers: 'Ha llegado alguien nuevo',
    /** Los de camino (T-076): esperan en la puerta a que haya sitio. */
    onTheWay: 'De camino',
    /** Un oficio que se abre (RF-04, T-076): en la victoria y al hacer sitio. */
    tradeOpened: {
      seedbed: '¡Se abre el semillero!',
      scouts: '¡Se abren los exploradores!',
      bench: '¡Se abre el banco del taller!',
      runners: '¡Se abren los recaderos!',
    },
    /**
     * Enviar a alguien a otro refugio (T-076, MR-01 a MR-03): se va a echar una mano a otro sitio y deja un regalo de
     * despedida. Nunca "vender" ni "despedir".
     */
    send: {
      button: 'Enviar a otro refugio',
      short: 'Enviar',
      cancel: 'Cancelar',
      pick: 'Toca a quien se va a echar una mano a otro refugio.',
      /** Lo mismo, corto, para el movil. */
      pickShort: 'Toca a quien se va',
      nobody: 'No hay nadie a quien enviar',
      /** Tocar a alguien mientras se elige: para los lectores de pantalla y el puntero. */
      who: {
        rest: 'Enviar a uno que descansa',
        waiting: 'Enviar a uno de camino',
        trade: (trade: string) => `Enviar a uno de ${trade}`,
      },
      title: '¿Enviar a otro refugio?',
      text: 'Se va a echar una mano a otro refugio y no vuelve. Como regalo de despedida, deja:',
      /** Aviso de la confirmacion si quien se va era el ultimo de su oficio (el oficio sigue abierto, MR-04). */
      emptied: {
        seedbed: 'El semillero se queda sin nadie.',
        scouts: 'Los exploradores se quedan sin nadie.',
        bench: 'El banco del taller se queda sin nadie.',
        runners: 'Los recaderos se quedan sin nadie.',
      },
      entering: 'Entra el que esperaba de camino.',
      no: 'Mejor no',
      done: '¡Buen viaje!',
    },
    /**
     * Lo que se encuentra fuera al ganar (T-076): la gente que llega y lo que traen los exploradores. Lo dice la victoria,
     * salga o no.
     */
    found: '¡Has encontrado a un superviviente!',
    foundWaiting: 'Espera de camino: haz sitio en el Refugio.',
    foundInside: 'Ya está en el Refugio.',
    rescued: (count: number) => `¡${count} supervivientes se unen al Refugio!`,
    rescuedWaiting: (count: number) => (count === 1 ? '1 espera de camino: haz sitio en el Refugio.' : `${count} esperan de camino: haz sitio en el Refugio.`),
    notFound: 'Esta vez no había nadie escondido.',
    stillHidden: (left: number) => (left === 1 ? 'Aquí queda 1 por encontrar.' : `Aquí quedan ${left} por encontrar.`),
    noneLeft: 'Aquí ya no queda nadie por encontrar.',
    scoutsFound: (amount: string, count: number): string => (count === 1 ? 'Los exploradores encontraron 1 semilla' : `Los exploradores encontraron ${amount} semillas`),
    scoutsNothing: 'Los exploradores no encontraron nada esta vez',
    /** Sus posibilidades, al lado de lo que encontraron o no. */
    scoutsChance: (chance: string) => `(${chance} de posibilidades)`,
    /** Tocar a alguien: lo que hace, para los lectores de pantalla y el puntero. */
    toRest: (trade: string) => `Mandar a descansar a uno de ${trade}`,
    toWork: (trade: string) => `Poner a trabajar a uno en ${trade}`,
    restingToWork: 'Poner a trabajar a uno que descansa',
    nobodyResting: 'Nadie descansa',
    noFreePost: 'No hay puestos libres',
    /** El aviso al acabar "Ada confía": el Refugio se abre con los supervivientes de Ada. */
    opened: {
      title: '¡Refugio abierto!',
      text: (count: number) => `Ada ha mandado a ${count} supervivientes al Invernadero. Dales un oficio en el Refugio.`,
      ok: '¡Bienvenidos!',
    },
    /** En la victoria y en la derrota: lo que el semillero echó al cesto, aparte de lo cobrado. */
    seedbedEarned: (amount: string, count: number): string => (count === 1 ? 'El semillero guardó 1 semilla' : `El semillero guardó ${amount} semillas`),
    seedbedFull: 'El cesto está lleno: recógelo en el Refugio.',
    /** Lo mismo con el banco del taller y su caja (T-077). */
    benchEarned: (amount: string, count: number): string =>
      count === 1 ? 'El banco del taller guardó 1 engranaje' : `El banco del taller guardó ${amount} engranajes`,
    benchFull: 'La caja está llena: recógela en el Refugio.',
  },

  /** Antes de empezar un brote (T-022, T-04): que inventos se llevan. */
  loadout: {
    title: 'Inventos del brote',
    /** Con algun ingenio de Ada (T-081), que tambien se elige aqui. */
    titleWithDevices: 'Inventos e ingenios',
    /** Con mas cartas de las que caben (T-112), el panel las elige tambien y cada parte lleva su titulo. */
    titleWithCards: 'Qué te llevas',
    cards: 'Cartas',
    /** Lo que se oye de cada carta con un lector de pantalla: su nombre y su precio en la partida. */
    cardPrice: (cost: number) => `${cost} monedas`,
    cardsFull: (max: number) => `Ya llevas ${max} cartas: deja otra antes`,
    noCards: 'Elige al menos una carta',
    hint: (max: number) => `Elige hasta ${max}. Traen sus cargas a la partida.`,
    count: (chosen: number, max: number) => `Llevas ${chosen} de ${max}`,
    full: (max: number) => `Ya llevas ${max}: deja otro antes`,
    /**
     * Lo que manda un brote hasta vencer a su jefe (T-122): lo puesto con candado, lo prestado y lo que no se puede llevar. Lo que se dice al
     * tocarlo cuenta un hecho, no un consejo. En el primer intento no se habla de lo que vuela: aun no lo saben.
     */
    locked: 'Ada y Patty las hicieron para él. Cuando caiga, las llevas donde quieras.',
    lockedFrom: (round: number) => `Llega en la ronda ${round}`,
    lent: 'Prestada por Ada',
    lentHold: 'Ada te la presta para esta pelea. Va aparte: no ocupa sitio.',
    barred: {
      first: () => 'Ada lo tiene en el taller. Vuelve pronto.',
      rematch: (boss: string) => `Ada le está enseñando a apuntar hacia arriba. Vuelve cuando caiga ${boss}.`,
    },
    /** Lo que se oye del candado y de una carta apagada con un lector de pantalla. */
    lockedLabel: 'Con candado',
    barredLabel: 'Aquí no se puede llevar',
    /** El Tirachinas, la primera vez que sale con Slammer vencido (T-126). */
    returned: '¡Ahora llega arriba!',
    play: '¡A jugar!',
    none: 'Sin inventos',
  },

  /**
   * Semillas (T-020): la moneda que el jugador se lleva de cada partida y gasta fuera de ella (el Laboratorio de Patty, T-036). Nunca se
   * confunden con la moneda de la partida: otro nombre, otro icono y otro color. Las cantidades llegan ya formateadas
   * (`formatAmount`) y los porcentajes, con `formatPercent`.
   */
  seeds: {
    name: 'Semillas',
    amount: (amount: string, count: number) => (count === 1 ? '1 semilla' : `${amount} semillas`),
    /** Lo cobrado al acabar la partida, en grande, y su unidad al lado, en pequeno. */
    earned: (amount: string) => `+${amount}`,
    unit: (count: number): string => (count === 1 ? 'semilla' : 'semillas'),
    rounds: (count: number) => (count === 1 ? '1 ronda superada' : `${count} rondas superadas`),
    boss: 'Jefe vencido',
    /** Premio especial del jefe (T-052): Morris da mas semillas al vencerlo, tambien al repetir. */
    bossBonus: (percent: string) => `Premio especial del jefe (+${percent})`,
    hearts: (hearts: number, percent: string) => `${hearts === 1 ? 'Te queda 1 vida' : `Te quedan ${hearts} vidas`} (+${percent})`,
    /** Al perder solo se cobra una parte de lo de las rondas (C-04). */
    kept: (percent: string) => `Al perder te llevas el ${percent}`,
    /** Regalo de consuelo al perder la pelea final contra un jefe: la primera vez (T-068) y, con Michelangelo, las dos primeras (T-066). */
    gift: 'Regalo de consuelo',
    /** La ayuda de Patty y Boxer tras varias derrotas seguidas (0.30.3, `core/friendsHelp.ts`). */
    friendsHelp: 'Ayuda de Patty y Boxer',
    /** Lo que encontraron los exploradores del Refugio al ganar (T-076, EX-01): su % sobre todo lo de arriba. */
    scouts: (percent: string) => `Exploradores (+${percent})`,
    none: 'Supera una ronda para llevarte semillas.',
    /** Brote ya vencido (C-03). */
    replay: 'Brote ya superado: da menos semillas.',
    /** Brote ya vencido desde el 5 (0.30.24): la parte que da, en semillas y engranajes. */
    replayPercent: (percent: string) => `Brote repetido: da el ${percent} de la recompensa.`,
    balance: (amount: string) => `Ahora tienes ${amount}`,
    /** En el menu de pausa: lo que llevan las rondas, sin cobrar. */
    pending: (amount: string, percent: string) => `Semillas de esta partida: ${amount}. Se cobran al acabar; si pierdes, solo el ${percent}.`,
    /** Saldo en el Invernadero. */
    owned: 'Tus semillas',
  },

  /** Engranajes (T-073): la moneda del Taller de Ada. Se ganan al vencer brotes desde la primera victoria contra Melissa. */
  gears: {
    name: 'Engranajes',
    amount: (amount: string, count: number) => (count === 1 ? '1 engranaje' : `${amount} engranajes`),
    /** Lo cobrado en la victoria, como las semillas: en grande y con su unidad al lado. */
    earned: (amount: string) => `+${amount}`,
    unit: (count: number): string => (count === 1 ? 'engranaje' : 'engranajes'),
    balance: (amount: string) => `Ahora tienes ${amount}`,
    /** Saldo en el Invernadero. */
    owned: 'Tus engranajes',
  },

  /** Rotulos y textos que salen sobre el tablero. */
  board: {
    attack: '¡Ahí vienen!',
    roundCleared: (round: number) => `¡Ronda ${round} superada!`,
    /** Bajo "¡Ronda N superada!": lo que sumo a la partida (T-020). */
    seedsEarned: (amount: string, count: number) => `+${count === 1 ? '1 semilla' : `${amount} semillas`}`,
    /** Debajo, el premio de estreno de la ronda 1 del brote 1 (T-047): sus semillas, aparte de las de la ronda. */
    openingBonus: (amount: string) => `¡Premio de estreno! +${amount}`,
    bossDown: {
      creeper: '¡Creeper atrapado!',
      elkCloner: '¡Elk Cloner, silenciado!',
      brain: '¡Brain, formateado!',
      morris: '¡Morris, parcheado!',
      michelangelo: '¡Michelangelo, desmoronado!',
      melissa: '¡Melissa, devuelta al remitente!',
      chernobyl: '¡Chernobyl, enfriado!',
      codeRed: '¡Code Red, reiniciado!',
      nimda: '¡Nimda, cerrado con llave!',
      sasser: '¡Sasser, apagado!',
      blaster: '¡Blaster, abajo!',
      slammer: '¡Slammer, cazado!',
    },
    /** Un jefe que espera en el tablero despierta y empieza su pelea (T-056, MI-05; T-065, ML-10): sale en el centro del cesped. */
    statueWoke: { michelangelo: '¡Michelangelo despierta!', melissa: '¡Melissa suelta el escudo!' },
    /** El reinicio (T-100): Sasser enciende sus farolillos y, al apagarse el ultimo, se levanta lo que cayo. */
    rebootCounting: '¡Sasser cuenta!',
    rebooted: '¡Reinicio!',
    /** Le hicieron bastante dano mientras contaba (T-101): no hay reinicio. */
    rebootCancelled: '¡Cancelado!',
    /** Bajo "¡Ronda N superada!" si acabo al tumbar a Michelangelo (T-061) o a Melissa (T-065): las monedas que pago. */
    speedBonus: (coins: number) => `¡Premio por rapidez! +${coins}`,
    /** La sobrecarga (T-042) se enciende sobre el tablero. */
    overload: '¡Sobrecarga!',
    /** La primera vez que un enemigo resiste un efecto (T-088, IE-04), sobre el. */
    immune: 'Inmune',
    /** Elk Cloner anuncia el poema entero (T-026, L-03). */
    poem: '¡Poema entero!',
    gardenSafe: '¡Jardín a salvo!',
    bossEscaped: '¡Se escapó!',
    lifeLost: '−1 ♥',
    fused: '¡Fusión!',
    infused: { fire: '¡Fuego!', ice: '¡Hielo!', shield: '¡Escudo!' },
    /** Infundir lo que aun no se puede en este brote (T-037, ES-02: el escudo en el brote 2). */
    infuseLater: 'Infundir: aún no',
    infuseFrom: (round: number) => `Infundir: desde la ronda ${round}`,
    hasElement: { fire: 'Ya tiene fuego', ice: 'Ya tiene hielo', shield: 'Ya tiene escudo' },
    /** Un elemento sobre la antiaerea (T-118, AE-02). */
    antiairNoInfuse: 'La dionea no se infunde',
    /** El paraguas (T-119) donde no cabe: nada que cubrir, o el que lleva esta entero. */
    'no-piece': 'Cubre lo que dispara',
    covered: 'Su paraguas está entero',
    infuse: (price: string) => `Infundir: ${price}`,
    noFunds: 'No alcanza la moneda',
    fuse: (cannons: number) => `Fusionar: ${cannons} cañones`,
    willBeLevel: (level: number) => `Quedará en nivel ${level}`,
    otherVariant: 'Otra variante',
    maxCannons: (cannons: number) => `Máximo ${cannons} cañones`,
    infuseWithMine: 'Infundir con la mina',
    infuseMinePlus: (extra: string) => `Infundir: mina + ${extra}`,
    /** Con un muro en la mano (T-024). */
    infuseWithWall: 'Infundir con el muro',
    infuseWallPlus: (extra: string) => `Infundir: muro + ${extra}`,
    /** Poderes (T-021). */
    /** `he`, el Tirachinas (T-111); la disparadora y la ballesta, en femenino. */
    relocated: (he: boolean): string => (he ? '¡Recolocado!' : '¡Recolocada!'),
    /** Llega impulsada (T-105): nivel 5 o más del invento. */
    boosted: (he: boolean): string => (he ? '¡Impulsado!' : '¡Impulsada!'),
    /** A toda marcha (T-106): al usarla, y si no hay nada que dispare. */
    fullThrottle: '¡A toda marcha!',
    nothingShoots: 'No hay nada que dispare',
    /** Lo que cura recolocar con nivel (T-022). */
    healed: (hp: number) => `+${hp}`,
    pickShooter: 'Elige una disparadora',
    relocateHere: 'Recolocar aquí',
    /** Recolocar en una casilla fundida la repara (0.31.4). */
    repairHere: 'Reparar y recolocar',
    repaired: '¡Casilla reparada!',
    /** Recolocar sobre una puerta abierta la cierra (T-093, PU-05); con una carta, ahi no se siembra. */
    shutDoorHere: 'Cerrar la puerta',
    doorShut: '¡Puerta cerrada!',
    /** Las de Nimda, mientras pelea en ellas, no se cierran al recolocar: se empujan (T-094, regla 19). */
    pushDoorHere: 'Empujar la puerta',
    doorPushed: '¡Puerta empujada!',
    door: 'Hay una puerta',
    occupied: 'Casilla ocupada',
    iceBlocked: 'Hay algo en medio',
    /** Una casilla fundida por Chernobyl (T-080, CH-07): ahi no se siembra, no se monta ni cabe el muro de hielo; recolocar la repara. */
    molten: 'Casilla fundida',
  },

  /** Lo que dice Creeper en su bocadillo de terminal. El original de 1971 escribia "I'M THE CREEPER : CATCH ME IF YOU CAN". */
  creeper: {
    name: 'Creeper',
    entrance: 'SOY CREEPER: ¡ATRÁPAME SI PUEDES!',
    angry: '¡GRRR! ¡AHORA VAS A VER!',
    jump: ['¡HOP!', '¡POR AQUÍ!', '¡ATRÁPAME!', '¡CUCÚ!'],
    escape: '¡NO ME ATRAPASTE!',
    cheer: '¡JA, JA, JA!',
    preparing: 'CARGANDO… ¡YA CASI ESTOY!',
    /** Lo que pone en su pantalla mientras se prepara (se pinta en su textura). */
    loading: 'CARGANDO',
    shouts: { escort: '¡ADELANTE, MIS ACORAZADOS!' },
  },

  /**
   * Lo que dice Elk Cloner, el Poeta (T-026), en su bocadillo de pergamino: siempre rimando. Sus versos se inventan para el
   * juego: no se reproduce el poema del virus de verdad.
   */
  elkCloner: {
    entrance: 'Soy Elk Cloner, el Poeta: ¡tu jardín será mi libreta!',
    /** Una de cada tantas veces que suelta un verso por su carril. */
    verses: ['¡De disquete en disquete, mi verso se mete!', '¡Me copio y me recopio, y el jardín ya es propio!', '¡Rima, rima, que me tienes encima!', '¡Verso va, verso viene!'],
    /** Al anunciar el poema entero (L-03), por turnos. */
    poem: [
      'Silencio en la sala: ¡mi poema se instala!',
      'Cinco versos, cinco carriles: ¡que tiemblen tus perejiles!',
      'Ahora va el poema entero: ¡escúchalo, jardinero!',
    ],
    escape: 'Fin del poema y del jardín. Firmado: Elk Cloner.',
    cheer: '¡Bravo, bravísimo! ¡Qué final tan buenísimo!',
    preparing: 'Escribo un poema, y tu jardín es el tema…',
    shouts: { escort: '¡Copycat, en formación: que empiece la función!' },
  },

  /**
   * Lo que dice Brain, el Cerebro (T-039, BR-09), en su bocadillo de contestador: se burla con el telefono que el Brain de
   * verdad dejo en su codigo y con la copia limpia que ensenaba a quien miraba el disco.
   */
  brain: {
    entrance: '¿Me buscabas? Deja tu mensaje.',
    /** Al volver a ocultarse, por turnos. */
    concealed: ['¡Ya no me ves!', 'El número que buscas no está disponible.', 'Aquí solo hay un disco limpio…', '¿Hola? ¿Hay alguien?'],
    /** Cuando lo descubre una mina o la granada, por turnos. */
    blasted: ['¡Eh, que me has visto!', '¡Ay! ¿Quién llama?', '¡Sector descubierto!'],
    /** Una de cada pocas veces que muerde el escudo que lo para. */
    bite: ['Ring, ring… ¡ábreme!', 'Toc, toc: ¡soy Brain!', '¡Este escudo está en mi lista!'],
    /** Al entrar en su fase 2 (BR-06). */
    enraged: '¡Se acabaron las bromas! ¡Reiniciando!',
    escape: 'Llámame cuando quieras: ya tienes mi número.',
    cheer: '¡Gracias por llamar a Brain! ¡Ja, ja!',
    preparing: 'Marcando sectores defectuosos… Aquí no hay nadie, ¿eh?',
    shouts: { escort: '¡Lurkers, a esconderse! ¡Skippers, a saltar!' },
  },

  /**
   * Lo que dice Morris, el Imparable (T-042, MR-09), en su bocadillo de consola: pide perdon mientras lo inunda todo. El Morris
   * real lo escribio un estudiante que solo queria medir la red, y un fallo lo hacia copiarse sin parar.
   */
  morris: {
    entrance: '¡Perdón, perdón! ¡No paran de salir!',
    /** Una de cada pocas veces que se le suelta un gusano, por turnos. */
    brood: ['¡Uy, otro!', '¡Lo siento, me copio solo!', '¡Perdón! ¡Yo solo quería contaros!', '¡Que alguien me pare!', '¡Ay, ay, ay, que se me escapan!'],
    /** Una de cada pocas veces que muerde algo sin pararse (MR-06), por turnos. */
    chew: ['¡Disculpa, voy con prisa!', '¡Perdón por el mordisco!', '¡No puedo frenar!'],
    /** Al encenderse la sobrecarga (T-042). */
    overload: '¡Ay, que esto se llena!',
    /** T-051: al quedarle poca vida, antes de darse la vuelta y retroceder. */
    retreat: '¡Perdón, perdón! ¡Ya me voy!',
    /** T-051 (RT-06): sube sobre el al salir de la tierra, en verde: lo que recupera, en parte de su vida entera. */
    healed: (percent: string) => `+${percent} de vida`,
    escape: '¡Lo siento muchísimo! ¿Me perdonas?',
    cheer: '¡Perdón! ¡Perdón! ¡Pero qué de copias!',
    preparing: 'Contando máquinas… uno, dos, ¿dos? ¡Me he vuelto a copiar!',
    shouts: { escort: '¡Perdón por la escolta! ¡Acorazados, adelante!' },
  },

  /**
   * Lo que dice Michelangelo, el Paciente (T-056), en su bocadillo de placa de piedra. El de verdad dormia en el sector de
   * arranque de los disquetes: su frase juega con los dos sentidos de "arrancar", el del equipo y el de la planta.
   */
  michelangelo: {
    /** Al caer en su casilla en cada cambio de ronda, aplastando lo que haya (MI-08). */
    crush: 'Si nunca arranca, nunca existió.',
    /** Al despertar al final de la ultima ronda (MI-05). */
    wake: '¡Ya es 6 de marzo! Hora de despertar.',
    escape: 'Feliz cumpleaños, Michelangelo.',
    cheer: 'Disco borrado. Vuelvo a dormir.',
    /** Su grito al mandar a la escolta, al final del combate. */
    shouts: { escort: '¡Acorazados, en pie! ¡Minstrels, cantad!' },
  },

  /**
   * Lo que dice Melissa, la Mensajera (T-065, ML-12), en su bocadillo de carta: la de verdad llegaba en un correo con un
   * documento de Word y se reenviaba sola a cincuenta contactos. Habla como una cartera con prisa.
   */
  melissa: {
    /** Al posarse en su casilla en cada cambio de ronda (ML-12). */
    land: 'Aquí tienes el documento que pediste. ¡No se lo enseñes a nadie!',
    /** Al tumbarla antes de la ronda final (ML-12). */
    toppled: '¿Rebotado? Lo reenvío en la siguiente.',
    /** Al soltar el escudo para la pelea a saltos (ML-12). */
    wake: '¡Entrega urgente!',
    escape: '¡Entregado! Y con copia a cincuenta contactos.',
    cheer: '¡Bandeja de entrada llena!',
    /** Su grito al tocar la corneta del envio masivo (ML-08 y ML-12). */
    shouts: { mail: '¡Correo para todos!' },
  },

  /**
   * Lo que dice Chernobyl, el Fundidor (T-080, spec 11), en su bocadillo de chapa al rojo. El de verdad borraba el principio del
   * disco: su frase al fundir juega, como la de Michelangelo, con los dos sentidos de "arrancar". Gruñón y de pocas palabras.
   */
  chernobyl: {
    entrance: 'Hoy toca borrarlo todo.',
    /** Al dejar una casilla fundida: siempre si se perdió algo; si no, de vez en cuando. */
    melt: 'Esta ya no arranca.',
    /** Al forjar un Brick para su guardia (CH-05). */
    forge: 'Otro ladrillo.',
    die: 'Me... enfrío...',
    escape: 'Borrado desde el principio.',
    cheer: 'Todo al rojo. Así me gusta.',
    preparing: 'Avivando el horno… Hoy no arranca nada.',
    /** T-085: al escupir metal fundido (CH-11), de vez en cuando, y al ponerse al rojo vivo (CH-10). */
    spit: '¡Ahí va, recién fundido!',
    rush: '¡Al rojo vivo!',
    shouts: { escort: '¡Ladrillos, delante! ¡Los demás, a cubierto!' },
  },

  /** Frases de Code Red, la Marea Roja (T-089). Nada del mensaje del virus, su marca ni su país (CE-01). */
  codeRed: {
    entrance: 'Sube la marea.',
    /** Al volver la marea alta (CE-04). */
    highTide: '¡Todos a la vez!',
    /** Al bajar la marea, cuando se duerme. */
    sleep: 'Solo... un momento...',
    /** Al enfurecerse (CE-06). */
    rage: '¡Código rojo!',
    die: 'Se retira... la marea...',
    escape: 'La marea siempre llega.',
    cheer: '¡Marea llena!',
    /** Asomado a la derecha, en la ronda 4. */
    preparing: 'Hoy toca subir. Todos.',
    shouts: { escort: '¡Que suban los acorazados!' },
  },

  /** Lo que dice Nimda, el de las Mil Puertas (T-094). Habla como un portero. Nunca de su nombre al reves (NI-01). */
  nimda: {
    entrance: '¿Quién llama?',
    /** Aguanta en una puerta y se va a otra. */
    slip: 'Por aquí no... ¡por aquí!',
    /** Le cierran una para siempre. */
    slam: '¡Esa era de las buenas!',
    /** Sin puertas: sale a pie. */
    afoot: 'Muy bien. Saldré yo.',
    die: 'Cierren... al salir...',
    escape: 'No se molesten, ya cierro yo.',
    cheer: '¡Pasen, pasen!',
    /** Asomado un momento, en la ronda 7. */
    preparing: '¿Está abierto?',
    shouts: { escort: '¡Que pase la escolta!' },
  },

  /**
   * Lo que dice Sasser, el Reinicio (T-101). Habla como quien apaga la oficina, a todos a la vez. Los ocho de su cuenta son los
   * farolillos de `LANTERNS` (`rebootView.ts`), y en ningun sitio se copia el aviso del virus de verdad.
   */
  sasser: {
    entrance: 'Guarden lo que estén haciendo.',
    /** Se para y enciende sus luces. */
    count: 'Se apagará en ocho...',
    /** Nadie lo cancelo: vuelve la luz y se levanta lo que cayo. */
    reboot: '¿Por dónde íbamos?',
    /** Se lo cancelan a golpes. */
    cancelled: '¡Eh! ¡Que no había terminado!',
    die: 'Buenas... noches...',
    escape: 'Listo. Ya está reiniciado.',
    cheer: '¿Probaron a apagar y encender?',
    /** Asomado a la derecha, desde la ronda 5. */
    preparing: 'Les queda un ratito.',
    shouts: { escort: '¡Las tapas, delante!' },
  },

  /** Lo que dice Blaster, el Francotirador (T-110). Habla en voz baja, como un vecino que lleva la tarde entera en la azotea. */
  blaster: {
    entrance: 'Desde aquí se ve todo.',
    /** Duerme una planta. */
    nap: 'Buenas noches.',
    /** Le tapan el disparo o falla. */
    miss: 'Eso no estaba ahí.',
    /** Con un tercio de la vida: apunta a dos a la vez. */
    rage: 'Pues ahora, de dos en dos.',
    die: 'Demasiado... cerca...',
    escape: 'Yo ya lo he visto todo.',
    cheer: '¡Qué buenas vistas han quedado!',
    /** Paseando por las azoteas, antes de su pelea. */
    preparing: 'No se muevan. Bueno, ustedes no pueden.',
    shouts: { escort: 'Bajen ustedes. Yo vigilo.' },
  },

  /** Lo que dice Slammer, el Relámpago (T-123). Va tan deprisa que no termina una frase larga, y trata de "ustedes". */
  slammer: {
    entrance: 'Lentos. Lentos. Lentos.',
    /** Aplasta una planta. */
    crush: 'Tarde.',
    /** Rebota en un paraguas. */
    bounce: '¿Y eso qué es?',
    /** Con un tercio de la vida: se lanza más seguido y a cualquiera. */
    rage: 'Más rápido. ¡Más rápido!',
    die: 'Qué... rápido...',
    escape: 'Ya terminé. ¿Y ustedes?',
    cheer: '¡Diez minutos! Me sobraron nueve.',
    /** Pasando por encima en la ronda 4, antes de su pelea. */
    preparing: 'Ya vuelvo.',
    shouts: { escort: '¡Vamos, vamos, vamos!' },
  },

  /** Ficha de informacion (T-010). */
  info: {
    close: 'Cerrar la ficha',
    closeTitle: 'Cerrar (Esc)',
    hp: 'Vida',
    level: (level: number) => `Nivel ${level}`,
    stats: {
      damage: 'Daño',
      perShot: (damage: string) => `${damage} por disparo`,
      seeds: (count: number, each: string) => `${count} semillas de ${each}`,
      rate: 'Cadencia',
      every: (time: string) => `Cada ${time}`,
      shotsPerSecond: (shots: string) => `${shots} ${shots === '1' ? 'disparo' : 'disparos'} por segundo`,
      dps: 'Daño por segundo',
      burn: 'Quemadura',
      perSecond: (amount: string) => `${amount} por segundo`,
      during: (time: string) => `durante ${time}`,
      slows: 'Frena',
      slowBy: (percent: string) => `Un ${percent}`,
      /** Lo que quema o frena una disparadora infundida, que llega por partes (T-084). */
      burnUpTo: (amount: string) => `Hasta ${amount} por segundo`,
      slowUpTo: (percent: string) => `Hasta un ${percent}`,
      /** En un brote inmune a la ralentizacion (T-088): lo que frenan la disparadora y la mina de hielo. */
      slowNone: 'Aquí, nada',
      slowNoneNote: 'las tropas de este brote son inmunes',
      buildsUp: (seeds: number, each: string, time: string) => `${each} por semilla, hasta ${seeds} semillas; dura ${time}`,
      range: 'Alcance',
      rangeValue: 'Su carril, hacia delante',
      detects: 'Detecta',
      detectsValue: (cells: string) => `A ${cells} casillas`,
      explodes: 'Explota',
      explodesValue: (time: string) => `${time} después`,
      reaches: (cells: string) => `alcanza ${cells} casillas`,
      damageEach: (damage: string) => `${damage} a cada enemigo`,
      spit: 'Escupitajo',
      /** El disparo del Sprayer (T-098). */
      jet: 'Chorro',
      /** Spotter (T-108): su disparo, lo que apunta antes y como se para. */
      beam: 'Disparo',
      aim: 'Antes apunta',
      aimValue: (time: string) => `Durante ${time}`,
      aimNote: 'a una casilla: si mueves lo que hay en ella, falla',
      beamCounterValue: 'Un muro delante lo para',
      beamCounterNote: 'también un bloque de hielo o una disparadora con escudo',
      /** Dropper (T-117): lo que suelta, lo que tarda en caer y quien la alcanza (la dionea, T-118). */
      payload: 'Carga',
      payloadNote: (count: number) => `suelta ${count}, una por casilla, sobre lo que dispara`,
      payloadFall: 'Tarda en caer',
      payloadFallNote: 'cae en su casilla: si mueves la planta, falla',
      outOfReach: 'La alcanza',
      outOfReachValue: 'Solo lo que tira hacia arriba',
      outOfReachNote: 'semillas y virotes le pasan por debajo',
      leaves: 'Al irse',
      leavesValue: 'No quita vidas',
      leavesNote: 'ni da monedas',
      spitNote: (time: string, cells: string) => `cada ${time}, a ${cells} casillas`,
      /** Minstrel (T-025): lo que quita su verso a cada cosa que cruza. */
      verse: 'Verso',
      verseNote: (time: string, cells: string) => `a cada cosa, cada ${time}, desde ${cells} casillas`,
      /** Elk Cloner (T-026): su verso, mientras anda, y su poema entero por los cinco carriles. */
      bossVerseNote: (time: string) => `a cada cosa de su carril, cada ${time}`,
      poem: 'Poema entero',
      poemNote: (every: number, warn: string) => `por los cinco carriles, cada ${every} versos, tras ${warn} de aviso`,
      nextPoem: 'Próximo poema',
      poemIn: (verses: number) => (verses <= 1 ? 'Tras el próximo verso' : `Dentro de ${verses} versos`),
      poemNow: '¡Ya lo está recitando!',
      /** Copycat (T-025): lo que dejan al caer. */
      leavesClone: 'Deja una copia',
      /** Skipper (T-038): cuanto salta y cuanto descansa entre salto y salto. */
      hop: 'Salto',
      hopValue: (cells: string) => `${cells} casillas`,
      hopNote: (time: string) => `y ${time} en tierra`,
      /** Brain (T-039): que lo descubre. */
      revealedBy: 'Lo descubren',
      revealedByValue: 'Un escudo, una mina o la granada',
      revealedByNote: 'ni la cercanía ni las balas',
      /** Lurker (T-038): a que distancia de lo sembrado lo ven las plantas. */
      seen: 'Lo ven',
      seenValue: (cells: string) => `A ${cells} casillas`,
      seenNote: 'de lo primero sembrado en su carril',
      bite: 'Mordisco',
      biteNote: (time: string) => `cada ${time}`,
      slam: 'Golpe al caer',
      slamNote: 'al aterrizar de un salto',
      /** Morris (T-042): los gusanos que suelta (MR-07) y lo que hace al morder (MR-06). */
      brood: 'Gusanos',
      broodValue: (time: string) => `Uno cada ${time}`,
      broodNote: (time: string) => `cada vez más seguido, hasta uno cada ${time}`,
      chew: 'Al morder',
      chewValue: 'Sigue a media marcha',
      chewNote: 'nada lo para',
      /** Michelangelo dormido (T-056): lo resiste todo (MI-03) y salta en cada cambio de ronda (MI-07). */
      statue: 'Dormido',
      statueValue: 'Lo resiste todo',
      statueNote: (growth: string, coins: number) => `al vaciarse vuelve llena, un ${growth} más por cada disparadora; en la última ronda suelta ${coins} monedas`,
      statueJump: 'Cada ronda',
      statueJumpValue: 'Salta una casilla',
      statueJumpNote: 'al carril de arriba o de abajo, y aplasta lo que haya',
      /** Tumbarla (T-061): vaciarla antes de la ultima ronda acaba la ronda y paga lo que faltaba por salir, con un extra. */
      statueTopple: 'Si la vacías',
      statueToppleValue: 'Acaba la ronda',
      statueToppleNote: (bonus: string) => `antes de la última ronda: caen todos y te paga lo que faltaba por salir, un ${bonus} más`,
      /** Melissa tras su escudo (T-065): lo resiste todo (ML-05) y crece con tope (ML-16); vuela cada ronda (ML-03 y ML-04). */
      shield: 'Escudo',
      shieldValue: 'Lo resiste todo',
      shieldNote: (growth: string, cap: number, coins: number) =>
        `al vaciarse vuelve lleno, un ${growth} más por cada pieza que dispara y nunca más de ${cap} veces lo que tenía al llegar; en la última ronda suelta ${coins} monedas`,
      shieldTopple: 'Si lo vacías',
      shieldFlight: 'Cada ronda',
      shieldFlightValue: 'Vuela a otro carril',
      shieldFlightNote: 'una columna más cerca en las rondas pares, a una casilla libre; si no hay, aplasta lo que haya',
      /** El envio masivo (ML-08). */
      send: 'Cada ataque',
      sendValue: 'Envío masivo',
      sendNote: 'toca la corneta y manda una tropa por cada carril, a la mitad de su paso',
      /** La pelea a saltos (ML-10). */
      hops: 'En la pelea',
      hopsValue: (time: string) => `Salta cada ${time}`,
      hopsNote: 'una columna hacia la salida y a otro carril; su sombra avisa antes. Si salta desde la salida, pierdes',
      /** Morris (T-051): su retirada, una vez, con poca vida. */
      retreat: 'Con poca vida',
      retreatValue: (percent: string) => `Al ${percent}, se retira`,
      retreatNote: (cells: string, heal: string, percent: string) =>
        `retrocede hasta ${cells} casillas, cambia de carril bajo tierra y vuelve con un ${heal} más de vida y un ${percent} más rápido`,
      speed: 'Velocidad',
      speedValue: (cells: string) => `${cells} casillas/s`,
      crosses: (seconds: number) => `cruza el jardín en ${seconds} s`,
      nextJump: 'Próximo salto',
      noMoreJumps: 'Ya no salta más',
      jumpAt: (percent: string) => `Al bajar del ${percent} de vida`,
      onDefeat: 'Al caer',
      youWin: '¡Ganas la partida!',
      reward: 'Recompensa',
      rewardValue: (coins: number) => `${coins} monedas`,
      /** Escudo (T-024): lo que para el muro o la disparadora con escudo. */
      blocks: 'Para',
      blocksValue: 'Lo que disparan a lo de detrás',
      attack: 'Ataque',
      noAttack: 'No ataca',
      drag: 'Arrastrarlo',
      dragValue: 'Infunde escudo en una disparadora',
      /** Muro de hielo del poder (T-021): cuando se derrite. */
      melts: 'Se derrite',
      meltsIn: (time: string) => `Dentro de ${time}`,
      /** Los abrojos de Ada (T-081): cuanto pinchan y cuando se gastan. */
      pricks: 'Pinchan',
      pricksValue: (dps: number) => `${dps} por segundo a quien los pisa`,
      wearsOut: 'Se gastan',
      /** La ballesta (T-064): su virote, entero al primero, y a cuantos atraviesa detras ("un tercio": `CROSSBOW.pierceShare`). */
      toFirst: (damage: string) => `${damage} al primero`,
      pierces: 'Atraviesa',
      piercesValue: (count: number) => `Un tercio a los ${count} siguientes`,
      /** El Tirachinas (T-111): su zona, lo que se llevan los demas y lo que no alcanza. */
      zone: 'Zona',
      zoneValue: (cells: string) => `${cells} casillas a cada lado, en su carril`,
      zoneNote: (damage: string) => `${damage} a cada uno de los demás`,
      rangeFrom: (cells: string) => `Su carril, desde ${cells} casillas`,
      tooClose: 'No alcanza a lo que tiene pegado',
      burnAll: (amount: string) => `${amount} por segundo a todos los de la zona`,
      slowAll: (percent: string) => `Un ${percent} a todos los de la zona`,
      /** El Brick (T-079, BK-05): lo que para su escudo, las tropas que se ponen a cubierto detras y como se le responde. */
      brickShield: 'Escudo',
      brickShieldValue: (share: string) => `Las semillas le hacen el ${share}`,
      /** Con un brote inmune a la ralentizacion (T-088) no se habla del hielo. */
      brickShieldNote: (iceWorks: boolean): string =>
        iceWorks ? 'el virote, la quemadura, las minas, la granada y el hielo le llegan enteros' : 'el virote, la quemadura, las minas y la granada le llegan enteros',
      cover: 'A cubierto',
      coverValue: 'Las demás tropas, detrás',
      coverNote: 'las que lo alcanzan en su carril van tras él, a su paso: tus semillas le dan antes a él',
      counter: 'Se le responde',
      counterValue: 'Con la ballesta o el fuego',
      counterNote: 'el virote lo atraviesa y llega a los de detrás; las minas y la granada también le hacen todo',
      /** Chernobyl (T-080): funde lo que tiene delante (CH-09), deja la casilla fundida (CH-07), serpentea (CH-04) y su guardia (CH-05). */
      melt: 'Funde',
      meltValue: (dps: string) => `${dps} por segundo`,
      meltNote: 'su fila se para ante lo sembrado y él lo funde por encima de su guardia; no muerde. Las minas sí le estallan',
      molten: 'Donde pisa',
      moltenValue: 'Casilla fundida',
      moltenNote: 'lo que haya se pierde sin devolver nada y ahí ya no se siembra, salvo que la repares con Recolocar',
      path: 'Su camino',
      pathValue: (columns: number) => (columns === 1 ? 'Cambia de carril en cada columna' : `Cambia de carril cada ${columns} columnas`),
      pathNote: 'la casilla siguiente brilla al rojo antes de que llegue: arranca o recoloca lo que haya a tiempo',
      guard: 'Su guardia',
      guardValue: (count: number, level: number) => `${count} Bricks de nivel ${level}`,
      guardNote: (time: string) => `van delante y paran tus semillas; si cae uno, forja otro en ${time}`,
      /** T-085: escupe metal fundido enfurecido (CH-11) y anda mas deprisa al rojo vivo (CH-10). */
      metal: 'Escupe',
      metalValue: (time: string) => `Metal fundido cada ${time}`,
      metalNote: (ahead: string, time: string) => `enfurecido; cae ${ahead} casillas por delante de su fila, brilla ${time} y funde lo que haya`,
      rush: 'Al rojo vivo',
      rushValue: (percent: string) => `Anda un ${percent} más deprisa`,
      rushNote: (percent: string) => `con un ${percent} de vida o menos`,
      /** Code Red (T-089): la marea alta con sus oleadas y la baja (CE-04), y enfurecido (CE-06). */
      highTide: 'Marea alta',
      highTideValue: (time: string) => `${time}: anda y saca oleadas`,
      highTideNote: (every: string, armored: number, of: number) => `una tropa por carril cada ${every}; ${armored} de cada ${of} oleadas, de acorazados`,
      lowTide: 'Marea baja',
      lowTideValue: (time: string) => `${time}: se duerme`,
      lowTideNote: 'ni anda ni muerde ni saca nada; nadie va acelerado y el hielo frena a todos, también a él',
      /** Sasser (T-101): cada cuanto cuenta (SS-08) y lo que cuesta cancelarlo ahora, con lo que se gana (SS-09). */
      count: 'Reinicio',
      countValue: (every: string) => `Uno cada ${every}`,
      countNote: (time: string) => `se para y cuenta ${time}; al acabar, se levantan las tropas que cayeron mientras contaba`,
      cancel: 'Cancelarlo',
      cancelValue: (damage: string) => `${damage} de daño mientras cuenta`,
      cancelNote: (more: string, stun: string) => `las siluetas se deshacen y él se queda aturdido ${stun}; la próxima vez pide ${more} más`,
      /** Blaster (T-110): lo que hace su disparo (BL-05), el hueco que deja (BL-08), sus refuerzos y cuando se le puede dar. */
      roofShotValue: (time: string) => `Duerme ${time} lo que dispara`,
      roofShotNote: (two: boolean, every: string): string => `${two ? 'a tus dos mejores piezas, en carriles distintos' : 'a tu mejor pieza'}, cada ${every}`,
      roofAimNote: 'con una línea de luz hasta su casilla: si mueves lo que hay en ella, falla',
      roofCounterNote: 'pero se rompe; también vale un bloque de hielo',
      wakes: 'Despertarla',
      wakesValue: 'Fusiona, infunde, recoloca o sube de nivel',
      wakesNote: 'cualquiera de las cuatro cosas la despierta al momento',
      squad: 'Si acierta',
      squadValue: 'Entran más tropas',
      squadNote: 'por ese carril; además, mientras siga arriba, van saliendo refuerzos',
      exposed: 'Se le puede dar',
      exposedValue: (time: string) => `${time} por turno`,
      exposedNote: 'mientras está asomado, y solo desde ese carril; escondido no le llega nada',
      /** Slammer (T-123): su picado, quién le da arriba, cómo se le tumba y las copias que deja. */
      dive: 'Picado',
      diveValue: (every: string) => `Uno cada ${every}`,
      diveNote: (any: boolean, warn: string): string => `${any ? 'sobre cualquier cosa que dispare' : 'primero sobre tus dioneas'}; su sombra avisa ${warn} antes`,
      diveDamage: 'Si acierta',
      diveDamageValue: 'Aplasta la planta',
      diveDamageNote: (copies: number) => `tenga la vida que tenga, y deja una copia suya: ${copies} como mucho`,
      copyDamageValue: (share: string) => `Quita un ${share} de la vida`,
      copyDamageNote: 'de la que tiene la planta cuando está entera',
      aloft: 'Arriba',
      aloftValue: 'Solo le da lo que alcanza a lo que vuela',
      aloftNote: (share: string | null): string => `${share ? `la dionea, solo con el ${share} de su daño; ` : ''}lo demás pasa por debajo`,
      /** El día de la derrota obligada (T-124): no nombra las piezas del aire, que aún no existen. */
      ambushDamageNote: 'tenga la vida que tenga, y vuelve arriba en el acto',
      ambushAloftValue: 'Nada le llega',
      ambushAloftNote: 'todo lo que le tiras pasa por debajo',
      knock: 'Tumbarlo',
      knockValue: (time: string) => `Un paraguas: ${time} en el suelo`,
      knockNote: 'rebota y se queda en ese carril; ahí le da todo',
      copyKnockValue: 'Un paraguas la rompe',
      copyKnockNote: 'y una dionea la derriba',
    },
    tags: {
      waiting: 'Esperando a un enemigo',
      explodesIn: (time: string) => `¡Explota en ${time}!`,
      enraged: '¡Furioso!',
      jumping: 'Saltando de carril',
      spitting: 'Escupiendo',
      squirting: 'Disparando',
      /** Spotter (T-108): con la linea de luz encendida y entre un disparo y el siguiente. */
      aiming: 'Apuntando',
      seeking: 'Buscando blanco',
      biting: 'Mordiendo',
      /** Minstrel (T-025): parado a su distancia, y tomando aire antes del verso (F-04). */
      reciting: 'Recitando',
      inhaling: '¡Toma aire!',
      /** Elk Cloner anunciando el poema entero (T-026). */
      poem: '¡Anuncia el poema entero!',
      burning: (amount: string) => `Quemado: −${amount} por segundo`,
      slowed: (percent: string) => `Frenado un ${percent}`,
      /** Efectos que no le hacen nada en este brote (T-088). */
      immune: { burn: 'Inmune a la quemadura', slow: 'Inmune a la ralentización' },
      hasted: (percent: string) => `Acelerado +${percent}`,
      /** El impulso de recolocar (T-105): su tiempo solo corre en el ataque. */
      boosted: (rate: string, damage: string | null, time: string) => `Impulso: cadencia +${rate}${damage ? `, daño +${damage}` : ''} (${time} de ataque)`,
      /** A toda marcha (T-106), igual: solo corre en el ataque. */
      throttled: (rate: string, damage: string, time: string) => `A toda marcha: cadencia +${rate}, daño +${damage} (${time} de ataque)`,
      /** La sobrecarga encendida (T-042) acelera a todos menos al jefe. */
      overloaded: (percent: string) => `Sobrecarga: +${percent}`,
      /** Desgaste del muro (T-024). */
      cracked: 'Agrietado',
      crumbling: '¡A punto de romperse!',
      /** Muro de hielo del poder (T-021) en sus ultimos segundos. */
      melting: '¡Derritiéndose!',
      /** Los abrojos de Ada (T-081) en sus ultimos segundos. */
      wearing: '¡Gastándose!',
      /** Tropas del brote 3 (T-038): oculta (las plantas no la ven) o descubierta. */
      hidden: 'Oculto: las plantas no lo ven',
      revealed: 'Descubierto',
      /** Skipper (T-038) en mitad de un salto, o agachado para el siguiente. */
      airborne: 'En el aire: no le dan las balas',
      /** Dropper (T-117): vive arriba, y las cargas que le quedan. */
      flying: 'Vuela por encima de las balas',
      loadLeft: (count: number) => (count === 1 ? 'Le queda 1 carga' : `Le quedan ${count} cargas`),
      crouching: '¡Va a saltar!',
      /** Michelangelo (T-056): dormido no se le puede vencer; despierto, si. */
      asleep: 'Dormido: no se le puede vencer',
      /** Code Red con la marea baja (T-089): dormido, pero se le hace dano como siempre. */
      ebbing: 'Dormido: pégale ahora',
      /** Sasser (T-101) contando, que es cuando se le puede cancelar, y aturdido. */
      counting: '¡Cuenta! Pégale para cancelar',
      stunned: 'Aturdido',
      /** Blaster (T-110) detras de la cornisa y asomado. */
      behindRoof: 'Escondido: no le llega nada',
      inSight: '¡A la vista!',
      /** Slammer (T-123) y sus copias: dando vueltas, en picado y en el suelo. */
      circling: 'Arriba: solo le da lo que alcanza a lo que vuela',
      /** El día de la derrota obligada (T-124). */
      ambushCircling: 'Arriba: nada le llega',
      diving: '¡En picado!',
      grounded: '¡En el suelo! Le da todo',
      /** Una disparadora o una ballesta dormida por el disparo de Blaster (T-110): su tiempo solo corre en el ataque. */
      napping: (time: string, he: boolean): string => `${he ? 'Dormido' : 'Dormida'}: despierta en ${time} de ataque`,
      awake: '¡Despierto!',
      /** Melissa (T-065): tras su escudo no se la puede vencer; en la pelea, si. */
      shielded: 'Tras su escudo: no se la puede vencer',
      unshielded: '¡Sin escudo!',
      /** Morris (T-051) en su retirada, y bajo tierra. */
      retreating: '¡Se retira!',
      buried: 'Bajo tierra: no le dan las balas',
      /** Una tropa de un brote anterior que vuelve con el color del brote que la recluta (T-041, MT-02). */
      recruited: (boss: string) => `Reclutado por ${boss}`,
      /** A cubierto detras de un Brick (T-079): las semillas le dan antes al Brick. */
      inCover: 'A cubierto tras un Brick',
      /** Ya se levanto con un reinicio (T-100): si cae, es la ultima vez. */
      risen: 'Ya se levantó: no volverá',
      /** Chernobyl (T-080) fundiendo lo que tiene delante, y los Bricks de su guardia. */
      smelting: '¡Fundiendo!',
      guard: 'Guardia de Chernobyl',
    },
    shooter: {
      title: { plain: 'Disparadora', fire: 'Disparadora de fuego', ice: 'Disparadora de hielo', shield: 'Disparadora con escudo' },
      oneCannon: 'Un cañón',
      fused: (cannons: number) => `${cannons} cañones fusionados`,
      cap: (cap: number) => `Tope ${cap}`,
      /** Pastilla del nivel base comprado (T-023). */
      baseLevel: (level: number) => `Nivel base ${level}, del Invernadero`,
      about: {
        plain: 'Dispara semillas a los enemigos de su carril que tiene delante.',
        fire: 'Sus semillas queman, y cada una más: el enemigo sigue perdiendo vida un rato después del impacto.',
        ice: 'Sus semillas frenan, y cada una más: el enemigo avanza y muerde más despacio.',
        /** La de hielo en un brote inmune a la ralentizacion (T-088). */
        iceNoSlow: (less: string) => `En este brote sus semillas no frenan: las tropas son inmunes. Hacen daño igual, un ${less} menos que las normales.`,
        shield: 'Dispara como una normal y aguanta el doble. Los disparos enemigos se quedan en ella: no llegan a las de detrás.',
      },
    },
    /** Muro (T-024): el escudo sembrado solo. */
    wall: {
      title: 'Muro',
      subtitle: 'Escudo sembrado solo',
      about: 'No dispara ni explota: aguanta los mordiscos y los disparos que iban a lo de detrás.',
      /** Lo que se suma a `about` cuando ya se puede infundir el escudo (T-037). */
      aboutInfuse: 'Arrástralo sobre una disparadora para infundirle escudo.',
    },
    /** La ballesta (T-064): el primer artilugio. */
    crossbow: {
      title: 'Ballesta',
      subtitle: 'Artilugio de Ada',
      about: 'Dispara virotes por su carril: atraviesan a los enemigos que van en fila.',
      /** El nivel de sus dos mejoras (0.31.6): sin mejorar, 1. Tambien en su panel del tablero. */
      levels: (cord: number, bolt: number) => `Cuerda nivel ${cord} · Virote nivel ${bolt}`,
    },
    /** El Tirachinas (T-111): el artilugio que se infunde. */
    slingshot: {
      title: { plain: 'Tirachinas', fire: 'Tirachinas de fuego', ice: 'Tirachinas de hielo', shield: 'Tirachinas con escudo' },
      subtitle: 'Artilugio de Ada y Patty',
      about: {
        plain: 'Lanza vainas por encima de todo, escudos incluidos, y revientan en zona. Ponle algo delante: lo que se le pega, no lo puede tocar.',
        fire: 'Sus vainas queman a todos los que alcanzan. Ponle algo delante: lo que se le pega, no lo puede tocar.',
        ice: 'Sus vainas frenan a todos los que alcanzan. Ponle algo delante: lo que se le pega, no lo puede tocar.',
        /** El de hielo en un brote inmune a la ralentizacion (T-088). */
        iceNoSlow: 'En este brote sus vainas no frenan: las tropas son inmunes. Hacen el daño de siempre.',
        shield: 'Aguanta el doble y los disparos enemigos se quedan en él: no llegan a lo de detrás. Lanza lo mismo que sin escudo.',
      },
      levels: (fork: number, vine: number) => `Horquilla nivel ${fork} · Liana nivel ${vine}`,
      /** Lo que le hace a lo que vuela (T-126), solo en los brotes donde vuela algo. El fuego y el hielo no le llegan. */
      air: 'A lo que vuela',
      airValue: (damage: string) => `${damage} de daño`,
      airNote: (share: string, element: 'fire' | 'ice' | 'shield' | null): string =>
        `el ${share} de lo del primero${element === 'fire' ? ', y no lo quema' : element === 'ice' ? ', y no lo frena' : ''}`,
    },
    /** El paraguas que cubre algo (T-119): su fila en la ficha de lo de debajo. */
    mount: {
      label: (level: number) => `Paraguas nivel ${level}`,
      value: (hp: string, max: string) => `${hp} de ${max}`,
      note: 'Para lo que cae desde arriba',
    },
    /** La antiaerea (T-118): la dionea. */
    antiair: {
      title: 'Dionea',
      subtitle: 'Planta antiaérea',
      about: 'Se cierra de golpe y suelta una ráfaga de espinas que nada para. Solo alcanza a lo que vuela: a lo que camina o salta no le hace nada.',
      rangeValue: 'Su carril y los de al lado',
      rangeNote: 'a todo lo ancho, también a lo que ya la pasó',
      targets: 'Alcanza a',
      targetsValue: 'Solo lo que vuela',
      fromLab: 'Su nivel, del Laboratorio de Patty',
    },
    /** Bloque del muro de hielo del poder (T-021). */
    iceWall: {
      title: 'Muro de hielo',
      subtitle: 'Invento: se derrite',
      about: 'Corta el paso: los enemigos se paran a morderlo, y para los disparos y los versos que iban a lo de detrás.',
    },
    /** Los abrojos de Ada (T-081). */
    caltrops: {
      title: 'Abrojos',
      subtitle: 'Ingenio de Ada: se gastan',
      about: 'Estrellas de metal en el suelo: no paran a nadie, pero pinchan a quien camina por encima. Nadie los muerde y ahí no se siembra mientras estén. Lo que va por el aire o bajo tierra no los pisa.',
    },
    /** La silueta de una tropa que cayo mientras Sasser contaba (T-100). El titulo es el nombre de la tropa. */
    fallen: {
      subtitle: 'Se levantará',
      stats: {
        rises: { label: 'Se levanta', value: (seconds: string) => `En ${seconds}`, note: 'donde cayó y con toda la vida' },
        sow: { label: 'Mientras tanto', value: 'Siembra encima', note: 'una mina le estallará; con otra cosa, se levanta más a la derecha' },
        reward: { label: 'Recompensa', value: 'Ya cobrada', note: 'la segunda vez no da monedas' },
      },
      about: 'Cayó mientras Sasser contaba. Cuando se apague la última luz, se pondrá de pie. Solo puede hacerlo una vez: si vuelve a caer, cae para siempre.',
    },
    /** Una puerta en el cesped (T-093): marcada en la preparacion, o abierta. */
    door: {
      title: 'Puerta',
      marked: 'Se abrirá aquí',
      open: 'Abierta',
      stats: {
        opens: { label: 'Se abre', value: 'Al atacar', note: 'por ella salen tropas en mitad del césped' },
        push: { label: 'Alejarla', value: 'Siembra aquí', note: 'se va a la primera casilla libre a su derecha' },
        closes: { label: 'Se cierra', value: 'Al acabar la ronda', note: 'mientras, aquí no se siembra' },
        shut: { label: 'Cerrarla', value: 'Recoloca encima', note: 'lo que falte por salir llegará por la derecha' },
      },
      about: {
        marked: 'De aquí saldrán tropas al empezar el ataque. Si siembras en su casilla, se abre más lejos; si no queda sitio en su carril, no se abre y llegan por la derecha.',
        open: 'Por aquí salen tropas hasta que acabe la ronda. Las semillas no le hacen nada, pero una planta o un artilugio que lleves encima con el invento Recolocar la cierra.',
      },
      /** Las cinco de Nimda, en la ronda en la que pelea (T-094). */
      boss: {
        stats: {
          opens: { label: 'Se abre', value: 'Cuando llegue Nimda', note: 'se irá asomando por una y por otra' },
          closes: { label: 'Cerrarla', value: 'Dale a Nimda', note: 'cuando se asome por ella; se cierra para siempre' },
          push: { label: 'Alejarla', value: 'Recoloca encima', note: 'se va a la primera casilla libre a su derecha' },
        },
        about: {
          marked: 'Es una de las cinco puertas de Nimda. Si siembras en su casilla, se abre más lejos.',
          open: 'Es una de las puertas de Nimda. Las que él no usa sueltan tropas. Se cierran una a una, a fuerza de darle cuando está asomado; cada vez que pierde una, las demás se abren más cerca.',
        },
      },
    },
    mine: {
      title: { fire: 'Mina de fuego', ice: 'Mina de hielo' },
      subtitle: { fire: 'Fuego sembrado solo', ice: 'Hielo sembrado solo' },
      about: {
        fire: (countdown: string) =>
          `Cuando un enemigo se acerca, cuenta ${countdown} y explota: daña a todos los de alrededor, también en los carriles de al lado.`,
        ice: (countdown: string) =>
          `Cuando un enemigo se acerca, cuenta ${countdown} y explota: frena mucho a todos los de alrededor, también en los carriles de al lado. No hace daño.`,
        /** La de hielo en un brote inmune a la ralentizacion (T-088). */
        iceNoSlow: (countdown: string) => `Cuando un enemigo se acerca, cuenta ${countdown} y explota. En este brote no frena a nadie: las tropas son inmunes. No hace daño.`,
      },
    },
    enemy: {
      names: {
        worm: 'Gusano',
        armored: 'Gusano acorazado',
        spitter: 'Gusano escupidor',
        creeper: 'Creeper',
        /** Jefe del brote 2 (T-026). */
        elkCloner: 'Elk Cloner',
        /** Tropas del brote 2 (T-025). */
        copycat: 'Copycat',
        copycatArmored: 'Copycat acorazado',
        copycatSpitter: 'Copycat escupidor',
        minstrel: 'Minstrel',
        /** Tropas del brote 3 (T-038). */
        lurker: 'Lurker',
        lurkerSpitter: 'Lurker escupidor',
        lurkerArmored: 'Lurker acorazado',
        skipper: 'Skipper',
        /** Tropa del brote 7 (T-079). */
        brick: 'Brick',
        /** Tropas de la ciudad (T-098, TC-06). */
        capper: 'Capper',
        lid: 'Lid',
        sprayer: 'Sprayer',
        spotter: 'Spotter',
        dropper: 'Dropper',
        /** La copia que deja Slammer (T-123). */
        slammerCopy: 'Copia de Slammer',
        /** Jefe del brote 3 (T-039). */
        brain: 'Brain',
        /** Jefe del brote 4 (T-042). */
        morris: 'Morris',
        /** Jefe del brote 5 (T-056). */
        michelangelo: 'Michelangelo',
        /** Jefa del brote 6 (T-065). */
        melissa: 'Melissa',
        /** Jefe del brote 7 (T-080). */
        chernobyl: 'Chernobyl',
        codeRed: 'Code Red',
        nimda: 'Nimda',
        sasser: 'Sasser',
        blaster: 'Blaster',
        slammer: 'Slammer',
      },
      /** La copia que deja cada Copycat al caer (T-025, F-01). */
      cloneNames: { copycat: 'Copia de Copycat', copycatArmored: 'Copia acorazada', copycatSpitter: 'Copia escupidora' },
      subtitle: {
        worm: 'Gusano informático',
        armored: 'Con casco y placas de acero',
        spitter: 'Ataca desde lejos',
        copycat: 'Viaja en disquete',
        copycatArmored: 'Con placas de disquete',
        copycatSpitter: 'Escupe y se copia',
        minstrel: 'Recita versos',
        lurker: 'Llega oculto',
        lurkerSpitter: 'Escupe desde la sombra',
        lurkerArmored: 'Con placas de sectores',
        skipper: 'Salta por encima de todo',
        brick: 'Detrás de su plancha',
        capper: 'Con una tapa de botella por gorra',
        lid: 'Con una tapa de alcantarilla',
        sprayer: 'Dispara gasolina desde lejos',
        spotter: 'Elige blanco y dispara desde muy lejos',
        dropper: 'Vuela y deja caer tuercas',
        slammerCopy: 'Se lanza igual que él',
        clone: 'Pequeña y débil',
        boss: (outbreak: number) => `Jefe del brote ${outbreak}`,
        bossEnraged: (outbreak: number) => `Jefe del brote ${outbreak} · fase 2`,
        /** Elk Cloner, el Poeta (T-026). */
        poet: (outbreak: number) => `El Poeta · jefe del brote ${outbreak}`,
        /** Brain, el Cerebro (T-039), y en su fase 2 (BR-06). */
        mastermind: (outbreak: number) => `El Cerebro · jefe del brote ${outbreak}`,
        mastermindEnraged: (outbreak: number) => `El Cerebro · jefe del brote ${outbreak} · fase 2`,
        /** Morris, el Imparable (T-042). */
        unstoppable: (outbreak: number) => `El Imparable · jefe del brote ${outbreak}`,
        /** Michelangelo, el Paciente (T-056). */
        patient: (outbreak: number) => `El Paciente · jefe del brote ${outbreak}`,
        /** Melissa, la Mensajera (T-065). */
        messenger: (outbreak: number) => `La Mensajera · jefa del brote ${outbreak}`,
        /** Chernobyl, el Fundidor (T-080). */
        smelter: (outbreak: number) => `El Fundidor · jefe del brote ${outbreak}`,
        redTide: (outbreak: number) => `La Marea Roja · jefe del brote ${outbreak}`,
        thousandDoors: (outbreak: number) => `El de las Mil Puertas · jefe del brote ${outbreak}`,
        /** Sasser, el Reinicio (T-101, SS-06). */
        reboot: (outbreak: number) => `El Reinicio · jefe del brote ${outbreak}`,
        /** Blaster, el Francotirador (T-110). */
        sniper: (outbreak: number) => `El Francotirador · jefe del brote ${outbreak}`,
        /** Slammer, el Relámpago (T-123). */
        lightning: (outbreak: number) => `El Relámpago · jefe del brote ${outbreak}`,
      },
      about: {
        worm: 'Avanza por su carril y muerde lo primero que encuentra hasta destruirlo.',
        armored: 'Como el gusano, con cuatro veces su vida y más lento. Se le caen las placas al perder vida.',
        spitter: (cells: string) => `Se para a ${cells} casillas de lo primero sembrado y le escupe. Puede reventar una mina antes de que explote.`,
        creeper: 'Salta de carril al perder vida y deja copias suyas. Si cruza el jardín, se pierde la partida.',
        elkCloner: (every: number) =>
          `Avanza despacio y muerde lo que toca. Recita versos por su carril y, cada ${every} versos, el poema entero por los cinco a la vez: solo lo para un escudo, y no mata lo que tenga la vida entera. Si cruza el jardín, se pierde la partida.`,
        copycat: 'Muerde como el gusano. Al caer deja una copia pequeña y débil, una sola vez.',
        copycatArmored: 'Como el acorazado, con placas de disquete. Al caer deja una copia pequeña y débil, una sola vez.',
        copycatSpitter: (cells: string) => `Se para a ${cells} casillas de lo primero sembrado y le escupe. Al caer deja una copia pequeña y débil, una sola vez.`,
        minstrel: (cells: string) =>
          `Se para a ${cells} casillas de lo primero sembrado, se hincha y suelta un verso: una onda que cruza el carril y daña todo lo que pasa, minas incluidas. Solo la para un escudo.`,
        clone: (hp: string, damage: string) => `Salió de un Copycat al caer. Ataca como él, con el ${hp} de la vida y el ${damage} de la fuerza de un Copycat de su nivel, y ya no deja otra copia.`,
        lurker: (cells: string) =>
          `Llega oculto: las plantas no le apuntan hasta que está a ${cells} casillas de lo primero sembrado en su carril. Recibir daño, el hielo y el fuego lo descubren un rato. Muerde como el gusano.`,
        lurkerSpitter: (cells: string, range: string) =>
          `Llega oculto como el Lurker y las plantas lo ven a ${cells} casillas. Se para a ${range} casillas de lo primero sembrado y le escupe, así que siempre se descubre antes de atacar.`,
        lurkerArmored: (cells: string) =>
          `Llega oculto como el Lurker y las plantas lo ven a ${cells} casillas. Tiene cuatro veces su vida y va más lento. Se le caen las placas al perder vida.`,
        skipper: (cells: string) =>
          `Avanza a saltos de ${cells} casillas por encima de plantas y minas y solo lo para un escudo, al que muerde. En el aire no le dan las balas: hay que atraparlo en tierra.`,
        brick: (share: string, iceWorks: boolean) =>
          `Lentísimo y durísimo, avanza detrás de una plancha de hierro: las semillas le hacen el ${share} de su daño, aunque ${iceWorks ? 'el fuego y el hielo que llevan le llegan enteros' : 'el fuego que llevan le llega entero'}. Las demás tropas que lo alcanzan se ponen a cubierto detrás. Se le responde con la ballesta, que lo atraviesa y llega a los de detrás, con el fuego, las minas y la granada.`,
        capper: 'Avanza por su carril y muerde lo primero que encuentra hasta destruirlo. Es de la ciudad: en el nivel 1 ya tiene la fuerza de un gusano de nivel 5.',
        lid: 'Como Capper, con cuatro veces su vida y más despacio. Lleva la tapa a la espalda, así que no para las semillas: le hacen todo su daño. Se abolla al perder vida.',
        sprayer: (cells: string) => `Se para a ${cells} casillas de lo primero sembrado y le dispara gasolina con su surtidor. Puede reventar una mina antes de que explote.`,
        spotter: (cells: string, time: string) =>
          `Se para a ${cells} casillas de lo primero sembrado y alumbra la casilla de lo que más daño hace en su carril. Pasados ${time}, dispara ahí por encima de las demás plantas. Si ves su línea de luz, pon un escudo en medio.`,
        dropper: (count: number, time: string) =>
          `Cruza su carril volando, por encima de plantas, muros y puertas, y suelta una tuerca sobre lo que dispara: ${count} como mucho. Cada una tarda ${time} en caer y su sombra marca la casilla: si mueves lo que hay ahí, falla. Después se va por arriba, sin quitarte vidas.`,
        brain: (cells: string) =>
          `Avanza oculto, a saltos de ${cells} casillas por encima de plantas y minas, y las plantas no le apuntan. Solo lo para un escudo: cae delante, se descubre y lo muerde. Una mina o la granada que estalla a su lado también lo descubre un rato. Si cruza el jardín, se pierde la partida.`,
        morris:
          'Nada lo para: muerde lo que toca y, mientras, sigue a media marcha. Suelta gusanos por los cinco carriles, cada vez más seguido, y los suyos se comen las balas que van hacia él. Con poca vida pide perdón, retrocede, cambia de carril bajo tierra y vuelve curado y con prisa. Si cruza el jardín, se pierde la partida.',
        /** Michelangelo (T-056), dormido o despierto. */
        michelangelo: (asleep: boolean): string =>
          asleep
            ? 'Una estatua dormida: no anda ni ataca, pero tapa su carril a tus balas y las minas no la ven. Al empezar cada ronda salta una casilla hacia la salida, al carril de arriba o de abajo, y aplasta lo que haya: el suelo se agrieta donde va a caer. Si la vacías antes de la última ronda, la ronda se acaba y te paga lo que faltaba. Despierta al final de la última ronda.'
            : 'Despierto: camina recto hacia la salida y muerde al paso lo que toca, sin pararse. Ya no se recupera. Solo le alcanzan las plantas que tiene delante en su carril. Si cruza el jardín, se pierde la partida.',
        /** Chernobyl, el Fundidor (T-080). */
        chernobyl:
          'Lentísimo, avanza detrás de su guardia de Bricks, que paran tus semillas; si cae uno, forja otro. Cuando el primero de la fila toca algo sembrado, se paran todos y él lo funde. Cada casilla en la que entra queda fundida hasta el final de la partida: lo que hubiera se pierde y ahí ya no se siembra, salvo que la repares con Recolocar. Va cambiando de carril, y la casilla siguiente brilla al rojo antes de que llegue: arranca o recoloca a tiempo. La ballesta pasa a su guardia y le llega a él. Si cruza el jardín, se pierde la partida.',
        /** Code Red, la Marea Roja (T-089): el ciclo, el hielo en la bajamar y como se le responde. */
        codeRed:
          'Va y viene con la marea. Cuando está alta, anda, muerde lo que lo para y llena los cinco carriles de tropas rápidas a las que el hielo no frena: aguanta con minas de fuego, que no se te junten. Un segundo antes de cambiar, tiembla. Cuando baja, se duerme en su charco, a sus tropas se les va el color y la prisa, y el hielo vuelve a frenar a todos: es el momento de pegarle y de gastar las minas de hielo. Por debajo de la mitad de su vida, la marea alta dura más y trae más acorazados. Si cruza el jardín, se pierde la partida.',
        /** Nimda, el de las Mil Puertas (T-094): como se cierran sus puertas y que a pie se le puede parar. */
        nimda:
          'Se asoma por una de sus cinco puertas, y ahí es cuando le puedes dar; al rato se va a otra. Medio segundo antes, su puerta tiembla y se le ven los ojos. Mientras tanto, por las demás salen tropas. Si le quitas bastante vida, la puerta por la que asoma se cierra para siempre, y las que quedan se abren un poco más cerca. Sin puertas, sale a pie: anda, muerde y un muro lo para. Si cruza el jardín, se pierde la partida.',
        /** Sasser, el Reinicio (T-101): la cuenta, lo que se levanta y como se cancela. */
        sasser:
          'Anda, muerde lo que lo para y, cada poco, se detiene y enciende sus luces, que se apagan una a una. Si llega al final, reinicia: se levantan las tropas que cayeron mientras contaba, una sola vez cada una. Se puede cancelar: si le haces bastante daño mientras cuenta, las luces revientan, las siluetas se deshacen y se queda aturdido, y cada vez cuesta un poco más. Con poca vida cuenta más seguido. El hielo lo frena al andar, pero no alarga la cuenta. Si cruza el jardín, se pierde la partida.',
        /** Blaster, el Francotirador (T-110): a que apunta, que lo para, el hueco que abre y cuando se le puede dar. */
        blaster:
          'No baja al jardín: va de azotea en azotea y dispara a lo que más daño hace. Medio segundo antes de asomarse, le brilla el catalejo. Mientras apunta, una línea de luz llega hasta su blanco, y ahí es cuando le puedes dar, desde el carril en el que está. Si acierta, tu planta se duerme y por ese carril entran más tropas. Un muro delante para el disparo, pero se rompe. Con poca vida apunta a dos a la vez. No cruza el jardín: lo hacen los suyos.',
        /** Slammer, el Relámpago (T-123): a quién va, cómo se le tumba y por qué se pierde. */
        slammer:
          'El jefe más pequeño y el más rápido. No baja a andar: da vueltas por encima del jardín, donde solo le da lo que alcanza a lo que vuela, y cada poco se lanza en picado, primero sobre tus dioneas. Su sombra marca la casilla justo antes. Si cae sobre una planta, la aplasta, tenga la vida que tenga, y deja una copia suya. Si hay un paraguas, rebota y se queda en el suelo, mareado: ahí le da todo. Con poca vida se lanza más seguido y a cualquiera. No cruza el jardín: lo hacen los suyos.',
        /** El día de la derrota obligada (T-124): lo que se ve, sin decir con qué se le alcanza, que aún no lo sabe nadie. */
        slammerAmbush:
          'El jefe más pequeño y el más rápido. No baja a andar: da vueltas por encima del jardín, más alto de lo que llega nada de lo que llevas, y cada poco se lanza en picado. Su sombra marca la casilla justo antes. Lo que aplasta se pierde, tenga la vida que tenga.',
        slammerCopy: (share: string) =>
          `Salió de Slammer al aplastar una planta. Da vueltas arriba, como él, y se lanza en picado: cada golpe quita un ${share} de la vida de la planta. Contra un paraguas se rompe, y la dionea la derriba en el aire. Cae con él.`,
        /** Melissa (T-065), tras su escudo o en la pelea. */
        melissa: (shielded: boolean): string =>
          shielded
            ? 'Una abeja cartera tras su escudo: no anda ni ataca, pero tapa su carril a tus balas (no a los virotes) y las minas no la ven. Cada ataque empieza con su corneta y una tropa por carril, despacio. En cada cambio de ronda vuela a otro carril, a una casilla libre si la hay: su sombra lo avisa.'
            : 'Sin escudo: vuela de casilla en casilla hacia la salida, a otro carril cada vez, y su sombra avisa de cada salto. En el aire no le dan las balas. Si salta desde la salida, se pierde la partida.',
      },
    },
  },

  /** Creditos (T-011). */
  credits: {
    title: 'Créditos',
    author: 'Autor',
    authorRole: 'Idea, diseño y dirección',
    development: 'Desarrollo',
    developmentBy: 'de Anthropic',
    aesthetic: 'Estética',
    aestheticValue: 'Inspirada en Plants vs. Zombies',
    aestheticNote: 'de PopCap Games',
    art: 'Arte y animación',
    artValue: 'Pintados con código, sin imágenes',
    /** Musica de fondo (T-015): el titulo y la licencia de cada pista van tal cual; esto es lo que los rodea. */
    music: 'Música',
    musicTitle: (title: string) => `«${title}»`,
    musicBy: (author: string) => `de ${author}`,
    musicFor: { menu: 'menús', round: 'rondas', boss: 'jefes', heroic: 'historia', journey: 'rondas del viaje', city: 'rondas de la ciudad', cityBoss: 'jefes de la ciudad' },
    /** Voces grabadas de las cinematicas (T-104). */
    boxerVoice: 'Voz de Boxer',
    boxerVoiceValue: 'Generada con IA (Gemini)',
    tech: 'Hecho con',
    thanks: '¡Gracias por jugar!',
    legal:
      'Plants vs. Zombies es una marca de Electronic Arts Inc. Rebrote es un proyecto personal sin relación con PopCap Games ni con Electronic Arts.',
  },
};

export type Dictionary = typeof es;
