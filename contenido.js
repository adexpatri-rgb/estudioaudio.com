// ============================================================
//  CONTENIDO DEL SITIO: esto es lo que se edita normalmente.
//  Textos, beats, plugins, precios e imágenes.
//  Guarda el archivo, súbelo a GitHub y en ~1 minuto está en línea.
// ============================================================

export const CONTENIDO = {
  marca: '',          // nombre opcional que sale arriba, en la portada y en la pantalla (vacío = no se muestra)
  enlaceMarca: '',    // a dónde lleva "← marca"

  cuenta: { activa: true, servidor: 'https://estudio.estudioaudioo.workers.dev' },   // "Mis plugins": en true sale el botón en el sitio (en localhost siempre sale). El enlace /#mis-plugins funciona siempre

  archivos: {
    glb: './assets/estudio.glb',                     // modelo 3D del cuarto
    gui: './assets/super-evil-duck.jpg',             // captura del plugin
    beats: [                                         // un audio por cada beat de la lista de abajo, en el mismo orden
      './assets/beat-01.m4a',
      './assets/beat-02.m4a',
      './assets/beat-03.m4a',
      './assets/beat-04.m4a',
    ],
  },

  beats: [
    { name: 'Test beat 01', note: '56 s' },
    { name: 'Test beat 02', note: '79 s' },
    { name: 'Test beat 03', note: '105 s' },
    { name: 'Test beat 04', note: '75 s' },
  ],

  plugins: [
    {
      name: 'TEXGEN',
      type: { es: 'Textura granular en tiempo real · ping-pong · echo · glitch', en: 'Real-time granular texture · ping-pong · echo · glitch' },
      tagline: { es: 'Convierte tu audio en textura.', en: 'Turn your audio into texture.' },
      version: 'v1.0',
      desc: {
        es: 'Un efecto que toma lo que está sonando y lo convierte en una nube de granos amarrada al tempo de tu proyecto y afinada a tu tonalidad, con ping-pong, eco sincronizado y glitch.',
        en: 'An effect that takes what is playing and turns it into a cloud of grains locked to your project tempo and tuned to your key, with ping-pong, synced echo and glitch.',
      },
      features: [
        { es: 'Granos cuantizados a la rejilla del tempo, de 1/4 a 1/32 con tresillos', en: 'Grains quantised to the tempo grid, 1/4 to 1/32 with triplets' },
        { es: 'Siempre tonal: elige key y entre 8 escalas', en: 'Always tonal: pick a key and one of 8 scales' },
        { es: 'Detect key: escucha tu audio y ajusta la tonalidad', en: 'Detect key: it listens to your audio and sets the key' },
        { es: 'Size, density y scatter para moldear la nube', en: 'Size, density and scatter to shape the cloud' },
        { es: 'Ping-pong, eco sincronizado al tempo y glitch', en: 'Ping-pong, tempo-synced echo and glitch' },
        { es: 'Dos texturas: opal e ice', en: 'Two textures: opal and ice' },
      ],
      specs: [
        [{ es: 'Mac', en: 'Mac' }, { es: 'AU · VST3 · macOS 11+ · Apple Silicon e Intel', en: 'AU · VST3 · macOS 11+ · Apple Silicon and Intel' }],
        [{ es: 'Instalar', en: 'Install' }, { es: 'La primera vez, tu Mac te pide permiso para abrir el instalador. Te decimos cómo en Mis plugins', en: 'The first time, your Mac asks for permission to open the installer. My plugins shows you how' }],
      ],
      formats: { es: 'Mac', en: 'Mac' },
      sinFirma: true,      // el instalador aún no lleva la firma de Apple: enseña cómo abrirlo. Quitar al firmarlo
      price: '$15 USD',
      soon: false,
      href: 'https://buy.polar.sh/polar_cl_n8SzQplEMTzOYyaxiYlqFAzisDvlQiXkj0wLQ2DaQO0', // Checkout Link de Polar
      cta: { es: 'Comprar', en: 'Buy' },
      finish: 'texgen',
      gui: './assets/texgen.jpg',
      video: {             // botón de la ficha: abre el video en un pop-up
        src: './assets/texgen-video.mp4', poster: './assets/texgen-video.jpg',
        boton: { es: 'Ver en acción', en: 'See it in action' },
        cerrar: { es: 'Cerrar', en: 'Close' },
      },
      led: '#FF2A1F',
      units: 3,
    },
    {
      name: 'SUPER EVIL DUCK',
      type: { es: 'Ducking con ritmo · estéreo · reverb', en: 'Rhythmic ducking · stereo · reverb' },
      tagline: { es: 'El pump que tú dibujas.', en: 'The pump you draw.' },
      version: 'v1.0',
      desc: {
        es: 'Ducking sincronizado al tempo con una curva que tú dibujas, paneo y anchura que se mueven por paso, y una reverb antes del duck para que las colas también bombeen a tiempo.',
        en: 'Tempo-synced ducking with a curve you draw, pan and width that move on every step, and a reverb before the duck so its tails pump in time too.',
      },
      features: [
        { es: 'Patrones de 1 a 16 pasos, de 1/16 a 1 compás, con swing', en: 'Patterns of 1 to 16 steps, from 1/16 to 1 bar, with swing' },
        { es: 'Velocidad por paso: rectos (1/2 a 1/32) o tresillos', en: 'Speed per step: straight (1/2 to 1/32) or triplets' },
        { es: 'Curva del duck dibujable: Pump, Hard, Smooth, Chop, Reverse, Bounce', en: 'Drawable duck curve: Pump, Hard, Smooth, Chop, Reverse, Bounce' },
        { es: 'Black Hole: reverb antes del duck, sus colas también bombean', en: 'Black Hole: a reverb before the duck, so its tails pump too' },
        { es: 'Pan y anchura por paso, con glide', en: 'Pan and width per step, with glide' },
      ],
      specs: [
        [{ es: 'Mac', en: 'Mac' }, { es: 'AU · VST3 · macOS 11+ · Apple Silicon e Intel', en: 'AU · VST3 · macOS 11+ · Apple Silicon and Intel' }],
        [{ es: 'Windows', en: 'Windows' }, { es: 'VST3 · Windows 10+ · 64 bits', en: 'VST3 · Windows 10+ · 64-bit' }],
        [{ es: 'Entrega', en: 'Delivery' }, { es: 'Descarga digital inmediata · instrucciones en español e inglés', en: 'Instant digital download · instructions in English and Spanish' }],
      ],
      formats: { es: 'Mac + Windows', en: 'Mac + Windows' },
      price: '$349 MXN',
      soon: true,          // true = "Próximamente"; false = muestra el botón de compra
      href: '',            // link de compra (Checkout Link de Polar) cuando soon sea false
      cta: { es: 'Comprar', en: 'Buy' },
      finish: 'duck',      // estilo del equipo en el rack 3D
      led: '#3dff7a',
      units: 3,
    },
  ],

  textos: {
    es: {
      tagline: 'Plugins de audio y música. Mejor con audífonos.', enter: 'Entrar al estudio', loading: 'Cargando',
      soundOn: 'Sonido on', soundOff: 'Sonido off', playing: 'sonando', prev: 'Anterior', play: 'Reproducir', pause: 'Pausa', next: 'Siguiente',
      views: { estudio: 'Estudio', pantalla: 'Beats', plugins: 'Plugins' },
      highcut: 'estás en la tienda', soon: 'Más plugins pronto', back: 'Volver al estudio', ui: 'interfaz del plugin',
      pickBeat: 'Elegir beat', screen: 'Pantalla · beats', lamp: 'Lámpara',
      scrPlaying: 'SONANDO', scrLoading: 'CARGANDO…', scrClick: 'CLIC PARA REPRODUCIR', soonShort: 'Pronto', soonLong: 'Próximamente', lang: 'Idioma',
    },
    en: {
      tagline: 'Audio plugins and music. Best with headphones.', enter: 'Enter the studio', loading: 'Loading',
      soundOn: 'Sound on', soundOff: 'Sound off', playing: 'playing', prev: 'Previous', play: 'Play', pause: 'Pause', next: 'Next',
      views: { estudio: 'Studio', pantalla: 'Beats', plugins: 'Plugins' },
      highcut: "you're in the shop", soon: 'More plugins soon', back: 'Back to the studio', ui: 'plugin interface',
      pickBeat: 'Pick a beat', screen: 'Screen · beats', lamp: 'Lamp',
      scrPlaying: 'PLAYING', scrLoading: 'LOADING…', scrClick: 'CLICK TO PLAY', soonShort: 'Soon', soonLong: 'Coming soon', lang: 'Language',
    },
  },
};
