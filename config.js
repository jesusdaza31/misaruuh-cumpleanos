/**
 * Configuración personalizable de la experiencia "Edición Cumpleaños".
 * Puedes editar este archivo directamente o usar editor.html para
 * personalizarlo visualmente y generar tu código QR.
 */
window.BIRTHDAY_CONFIG = {
  recipientName: "saruuuh",
  senderName: "",
  coupleTitle: "saruuuh",
  eventDate: "FELIZ CUMPLEAÑOS",
  headline: "Hoy es el cumpleaños de mi hermanita favorita",

  candlePrompts: [
    "Toca el corazón",
    "Otra vez",
    "Algo se está encendiendo...",
    "Sigue, que esto se calienta",
    "Un poquito más",
    "No pares ahora",
    "¡La última vez!"
  ],

  photos: [
    "assets/album/foto-01.jpeg",
    "assets/album/foto-06.jpeg",
    "assets/album/foto-11.jpeg",
    "assets/album/foto-20.jpeg",
    "assets/album/foto-30.jpeg"
  ],

  song: {
    // Opciones: "youtube" | "audio" | "melody"
    type: "youtube",
    youtubeId: "450p7goxZqg",
    audioUrl: "",
    cassetteLabel: "Nuestra canción",
    cassetteHint: "Toca para ponerla",
    playHint: "Dale al play antes de abrir la carta",
    scrollHint: "Ahora sigue bajando"
  },

  envelope: {
    sealText: "PARA TI",
    promptText: "Hay algo dentro para ti",
    footerTag: "HECHO CON AMOR"
  },

  letter: {
    paragraphs: [
      "Hay personas que llegan a nuestra vida para llenarla de luz, risas y momentos inolvidables, y tú eres una de ellas.",
      "Verte crecer, cumplir tus metas y mantener esa alegría tan única es uno de los mayores regalos que tengo.",
      "Hoy celebro tu vida, tus ocurrencias, tu corazón enorme y cada recuerdo que hemos construido juntos.",
      "Que este nuevo año te traiga sueños cumplidos, aventuras increíbles y motivos de sobra para sonreír."
    ],
    closing: "Siempre voy a estar aquí para cuidarte, apoyarte y celebrar cada paso tuyo"
  },

  toast: {
    text: "Por muchos cumpleaños más viéndote brillar"
  },

  albumTitle: "Álbum de Momentos",
  albumSubtitle: "Fotos y videos para que nunca olvides lo especial que eres",
  album: [
    { type: "image", src: "assets/album/foto-01.jpeg" },
    { type: "image", src: "assets/album/foto-02.jpeg" },
    { type: "image", src: "assets/album/foto-03.jpeg" },
    { type: "image", src: "assets/album/foto-04.jpeg" },
    { type: "video", src: "assets/album/video-01.mp4" },
    { type: "image", src: "assets/album/foto-05.jpeg" },
    { type: "image", src: "assets/album/foto-06.jpeg" },
    { type: "image", src: "assets/album/foto-07.jpeg" },
    { type: "image", src: "assets/album/foto-08.jpeg" },
    { type: "image", src: "assets/album/foto-09.jpeg" },
    { type: "video", src: "assets/album/video-02.mp4" },
    { type: "image", src: "assets/album/foto-10.jpeg" },
    { type: "image", src: "assets/album/foto-11.jpeg" },
    { type: "image", src: "assets/album/foto-12.jpeg" },
    { type: "image", src: "assets/album/foto-13.jpeg" },
    { type: "image", src: "assets/album/foto-14.jpeg" },
    { type: "video", src: "assets/album/video-03.mp4" },
    { type: "image", src: "assets/album/foto-15.jpeg" },
    { type: "image", src: "assets/album/foto-16.jpeg" },
    { type: "image", src: "assets/album/foto-17.jpeg" },
    { type: "image", src: "assets/album/foto-18.jpeg" },
    { type: "image", src: "assets/album/foto-19.jpeg" },
    { type: "video", src: "assets/album/video-04.mp4" },
    { type: "image", src: "assets/album/foto-20.jpeg" },
    { type: "image", src: "assets/album/foto-21.jpeg" },
    { type: "image", src: "assets/album/foto-22.jpeg" },
    { type: "image", src: "assets/album/foto-23.jpeg" },
    { type: "image", src: "assets/album/foto-24.jpeg" },
    { type: "video", src: "assets/album/video-05.mp4" },
    { type: "image", src: "assets/album/foto-25.jpeg" },
    { type: "image", src: "assets/album/foto-26.jpeg" },
    { type: "image", src: "assets/album/foto-27.jpeg" },
    { type: "image", src: "assets/album/foto-28.jpeg" },
    { type: "image", src: "assets/album/foto-29.jpeg" },
    { type: "video", src: "assets/album/video-06.mp4" },
    { type: "image", src: "assets/album/foto-30.jpeg" },
    { type: "image", src: "assets/album/foto-31.jpeg" },
    { type: "image", src: "assets/album/foto-32.jpeg" },
    { type: "image", src: "assets/album/foto-33.jpeg" },
    { type: "image", src: "assets/album/foto-34.jpeg" },
    { type: "video", src: "assets/album/video-07.mp4" },
    { type: "image", src: "assets/album/foto-35.jpeg" },
    { type: "image", src: "assets/album/foto-36.jpeg" },
    { type: "image", src: "assets/album/foto-37.jpeg" },
    { type: "image", src: "assets/album/foto-38.jpeg" },
    { type: "image", src: "assets/album/foto-39.jpeg" },
    { type: "video", src: "assets/album/video-08.mp4" },
    { type: "image", src: "assets/album/foto-40.jpeg" },
    { type: "image", src: "assets/album/foto-41.jpeg" },
    { type: "image", src: "assets/album/foto-42.jpeg" }
  ],

  finalSection: {
    photo: "assets/album/foto-42.jpeg",
    phrase: "Gracias por ser la mejor hermanita del mundo",
    // Deja "" para ocultar la nota de voz, usa "demo" para probar el reproductor,
    // o pon la ruta/URL de tu archivo de audio (.mp3, .wav, .m4a, .ogg).
    voiceNoteUrl: "demo",
    voiceNoteLabel: "Escucha mi mensaje"
  }
};
