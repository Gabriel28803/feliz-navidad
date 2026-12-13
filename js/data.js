/**
 * ConQRiño® Dynamic Data Store
 * All content, i18n texts, metadata, gallery items, and timeline events
 */

/**
 * Configuración de Nuestra Canción (Fácil de editar)
 */
const nuestraCancion = {
  titulo: "Kaze Ni Naru",
  artista: "Ayano Tsuji",
  archivoAudio: "assets/audio/song1.mp3",
  imagenDisco: "assets/img/disc1.jpg"
};

if (typeof window !== 'undefined') {
  window.nuestraCancion = nuestraCancion;
}

var AppData = {
  meta: {
    brand: "ConQRiño®",
    tagline: "Escanea un recuerdo hecho con cariño",
    recipient: "Andrea",
    sender: "Gabriel",
    startDate: "2024-02-29",
    logoSrc: "assets/logo.jpg",
    logoAlt: "A pesar del tiempo, la distancia y los problemas, cada día te sigo eligiendo"
  },
  nuestraCancion: nuestraCancion,

  translations: {
    es: {
      loader: {
        instruction: "Cada toque abre un pedacito del recuerdo.",
        tapHint: "Toca el corazón para cargar",
        completed: "¡Recuerdo listo!"
      },
      card: {
        badge: "TIENES UN REGALO",
        toLabel: "PARA",
        recipient: "Andrea",
        fromLabel: "De",
        sender: "Gabriel",
        quote: "A pesar del tiempo, la distancia y los problemas, cada día te sigo eligiendo",
        ctaPrompt: "Toca el corazón para descubrir tu regalo.",
        ctaAria: "Descubrir mi regalo"
      },
      welcome: {
        title: "Has abierto tu regalo",
        subtitle: "Un recuerdo creado especialmente para ti.",
        continueText: "Descubrir historia ↓"
      },
      hero: {
        toLabel: "PARA",
        recipient: "Andrea",
        title: "Escanea un recuerdo hecho con cariño",
        meta: "DE Gabriel · 24 DE DICIEMBRE DE 2026"
      },
      song: {
        overtitle: "NUESTRO PROPIO WRAPPED",
        title: "Kaze Ni Naru",
        platform: "SPOTIFY",
        trackTitle: nuestraCancion.titulo,
        trackBadge: "Muestra",
        artist: nuestraCancion.artista,
        archivoAudio: nuestraCancion.archivoAudio,
        imagenDisco: nuestraCancion.imagenDisco,
        saveBtn: "Guardar en Spotify",
        savedToast: "¡Canción agregada a tu biblioteca de Spotify! ❤️",
        playAria: "Reproducir canción",
        pauseAria: "Pausar canción"
      },
      gallery: {
        overtitle: "GALERÍA",
        title: "Momentos que no se borran",
        filters: {
          all: "Todas",
          trips: "Viajes",
          daily: "Cotidianos",
          special: "Especiales"
        },
        items: [
          {
            id: 1,
            number: "1/12",
            title: "Días Oscuros",
            category: "special",
            caption: "Por todos esos días fríos y oscuros en los cuales no existía nada más alrededor del calor que dábamos al otro.",
            image: "assets/img/especial_juntos.jpeg",
            thumb: "assets/img/especial_juntos.jpeg"
          },
          {
            id: 2,
            number: "2/12",
            title: "Noche de luces y miradas",
            category: "special",
            caption: "Aquellas cosas que solo juntos podemos disfrutar.",
            image: "assets/img/especial_juego.jpeg",
            thumb: "assets/img/especial_juego.jpeg"
          },
          {
            id: 3,
            number: "3/12",
            title: "Sueños y estrellas",
            category: "trips",
            caption: "Por todos nuestros anhelos que quedaron en solo eso.",
            image: "assets/img/viaje_guaira.jpeg",
            thumb: "assets/img/viaje_guaira.jpeg"
          },
          {
            id: 4,
            number: "4/12",
            title: "Luchas y dolores",
            category: "special",
            caption: "Por todas las peleas y discusiones que tuvimos, por las que logramos y las que no logramos superar",
            image: "assets/img/especial_mortal_kombat.jpeg",
            thumb: "assets/img/especial_mortal_kombat.jpeg"
          },
          {
            id: 5,
            number: "5/12",
            title: "Bajo sábanas y electricidad",
            category: "special",
            caption: "Por todos esos momentos los cuales solo tú y yo tenemos el placer de haber vivido y poder recordarlos.",
            image: "assets/img/especial_intimidad.jpeg",
            thumb: "assets/img/especial_intimidad.jpeg"
          },
          {
            id: 6,
            number: "6/12",
            title: "El Reino de los Gatos",
            category: "daily",
            caption: "Por todos los gatitos que nos aman y odian.",
            image: "assets/img/cotidiano_sombra.jpeg",
            thumb: "assets/img/cotidiano_sombra.jpeg"
          },
          {
            id: 7,
            number: "7/12",
            title: "Instantes",
            category: "daily",
            caption: "Por todos esos cortos momentos que dejamos de tener.",
            image: "assets/img/cotidiano_brillo_una.jpeg",
            thumb: "assets/img/cotidiano_brillo_una.jpeg"
          },
          {
            id: 8,
            number: "8/12",
            title: "Apreciaciones",
            category: "daily",
            caption: "Por todos esos momentos en los que el brillo en los ojos del otro nos alegraron.",
            image: "assets/img/cotidiano_stray.jpeg",
            thumb: "assets/img/cotidiano_stray.jpeg"
          },
          {
            id: 9,
            number: "9/12",
            title: "Amor",
            category: "special",
            caption: "Por todos los momentos en los que supimos demostrarnos el uno al otro lo que sentimos, por todos los momentos en los que supimos amarnos.",
            image: "assets/img/especial_1.jpeg",
            thumb: "assets/img/especial_1.jpeg"
          },
          {
            id: 10,
            number: "10/12",
            title: "Familia",
            category: "trips",
            caption: "Por permitirnos formar parte de la vida del otro.",
            image: "assets/img/especial_beisbol.jpeg",
            thumb: "assets/img/especial_beisbol.jpeg"
          },
          {
            id: 11,
            number: "11/12",
            title: "Nosotros",
            category: "trips",
            caption: "Por habernos regalado nuestro propio mundo.",
            image: "assets/img/viaje_castillo.jpeg",
            thumb: "assets/img/viaje_castillo.jpeg"
          },
          {
            id: 12,
            number: "12/12",
            title: "Belleza",
            category: "trips",
            caption: "Por todos esos momentos que quedaron grabados solo en nuestros pensamientos.",
            image: "assets/img/viaje_mariara.jpeg",
            thumb: "assets/img/viaje_mariara.jpeg"
          }
        ]
      },
      letter: {
        overtitle: "CARTA",
        audioSrc: "assets/audio/mensaje_finalv2.mp3",
        salutation: "Andrea:",
        paragraphs: [
          "Feliz Navidad. Espero que hayas disfrutado mucho este regalo; lo hice con muchísimo cariño y, aunque no lo creas, me tomó un par de semanas hacerlo... Espero que hayas hecho clic en todas las imágenes de la galería y que te haya gustado mi selección de canciones.",
          "Espero que te guste el suéter. Me costó bastante escoger el color y decidir que tuviera bordada a la niña. Me daba un poco de miedo hacerte sentir triste al recordarla cada vez que lo uses, pero sentir tristeza al recordar a alguien también esconde mucha belleza; es como un regalo y, de cierta forma, un sentimiento bonito. Si sientes tristeza al recordarla, es porque la quieres mucho, y también porque puedes traer a tu mente todo el cariño que compartieron, el amor y los momentos tan lindos que le dieron a los demás, a tu familia, a tus amigos y a tus conocidos. Con esto espero que puedas celebrarla y extrañarla al mismo tiempo.",
          "Lo que acabo de decir no aplica solo a ti y a la niña: también aplica a ti y a tu abuelo, a mí y a mi abuelo, a mí y a mi abuela, y... a usted y a mí. Quiero que le desees una muy feliz Navidad de mi parte a tus padres, a tu familia y a tus amigos."
        ],
        signoff: "Feliz Navidad, preciosa.",
        sender: "Siempre tuyo, Gabriel Monascar ❤"
      },
      timeline: {
        overtitle: "RECUERDOS",
        title: "Nuestra línea del tiempo",
        counterLabel: 'DÍAS "JUNTOS"',
        counterSince: "desde 29 de febrero de 2024",
        introNote: "Todo empezó en una noche, un sábado de octubre.",
        filterAll: "Todos los años",
        events: [
          {
            id: "tl-1",
            year: "2023",
            date: "23 DE OCTUBRE DE 2023",
            title: "La primera noche juntos",
            description: "Nunca olvidaré las emociones que sentí la noche en la que me abrazaste en casa de Leonardo, sé que sucedió, no fue un sueño. Me da un poco de pena que me guste tanto esta canción, pero no tienes idea de las veces que la he cantado pensando en ti. El momento en el que te dormiste y me abrazaste, volaste mi mente, no eres consciente de lo que me hiciste sentir a pesar de que en ese momento eras una desconocida para mí, una desconocida muy muy linda...",
            songTitle: "Mon Amour",
            songArtist: "Aitana y Zzoilo",
            discImage: "assets/img/linea_1.jpeg",
            audioSrc: "assets/audio/mon_amour.mp3"
          },
          {
            id: "tl-2",
            year: "2024",
            date: "6 DE ENERO DE 2024",
            title: "Nuestros primeros pasos",
            description: "Estaba aterrado para nuestra primera cita, no sabía de qué podíamos hablar, cómo podía tratarte o qué hacer para evitar que me friendzonearas luego, esto era lo último que podía querer. Tanto fue así que ese mismo día te confesé que me gustabas, me dijiste que estabas saliendo de una relación pero aun así decidimos intentarlo. Cuando estábamos juntos no podía creer que estuviera con una mujer tan hermosa como tú, tan graciosa, con tantas mañas y que quisiera conocerme tan bien. Me encanta admirarte, verte, conocerte, apreciar tus gestos y escuchar tu voz.",
            songTitle: "Contigo",
            songArtist: "Los Panchos",
            discImage: "assets/img/linea_1_cita.jpeg",
            audioSrc: "assets/audio/contigo_los_panchos.mp3"
          },
          {
            id: "tl-3",
            year: "2025",
            date: "11 DE FEBRERO DE 2025 - 29 DE ABRIL DE 2026",
            title: "Nunca solos",
            description: "Cuando éramos novios vivimos muchos momentos difíciles, el cansancio, estrés, presión, pérdidas, y enojos. Quiero agradecerte por todas esas veces que me apoyaste incondicionalmente en mis malos momentos, por alegrar mis días y por hacer todo lo que estuviera a tu alcance, y lo que no. Quiero agradecerte por permitirme estar también en tus momentos difíciles, en tus luchas. Espero que haya podido ser ese pilar de apoyo para ti así como tú lo has sido para mí. A pesar de todo, sabíamos que sin importar qué, estaríamos ahí para el otro. Siempre juntos donde sea y cuando sea.",
            songTitle: "Niño",
            songArtist: "Milo J",
            discImage: "assets/img/linea_2.png",
            audioSrc: "assets/audio/nino.mp3"
          },
          {
            id: "tl-4",
            year: "2026",
            date: "OCTUBRE  de 2026",
            title: "Problemas",
            description: "Hubo muchos problemas, discusiones, peleas, distanciamientos, hubo muchas cosas que dejamos de hacer y de sentir, muchas sin saber porqué y otras que solo el tiempo nos ha permitido comprender.",
            songTitle: "Me hace falta una flor",
            songArtist: "Pimpinela",
            discImage: "assets/img/linea_3.jpeg",
            audioSrc: "assets/audio/me_hace_falta_una_flor.mp3"
          },
          {
            id: "tl-5",
            year: "2026",
            date: "29 de JULIO de 2026",
            title: "Catarsis",
            description: "Los últimos días, semanas y meses en los que fuimos novios hubo mucha tensión, no nos amábamos tan seguido, no nos aguantábamos tanto y el tiempo que compartíamos no se sentía igual. Luego de que terminamos y te dije que quería volver a intentarlo tampoco se sentía bien, no era lo mismo, no obstante, cuando aceptamos que teníamos que dejar de ver al otro las cosas entre nosotros mejoraron mucho, sentía que las conversaciones volvían a fluir y que mostrábamos nuestro herido amor porque se acababa el tiempo en el que podríamos hacerlo. El hecho de decidir un reencuentro pienso que nació como una forma de mitigar el dolor de no volvernos a ver, pero eso también nos permitió amar de nuevo por un tiempo, antes de que llegara esa noche del 29 de julio.",
            songTitle: "Vamos a darnos un tiempo",
            songArtist: "José José",
            discImage: "assets/img/linea_5.jpeg",
            audioSrc: "assets/audio/vamos_a_darnos_un_tiempo.mp3"
          },
          {
            id: "tl-7",
            year: "2027",
            date: "27 DE FEBRERO de 2027",
            title: "Susurros del corazón",
            description: "Pactamos el momento y el lugar para nuestro reencuentro. No sabemos qué sucederá, no sabemos qué quiere el otro que suceda. No sabemos cómo ha estado el otro todo este tiempo ni lo que ha sentido. Tal vez no tengamos unas figuras reales del barón y la baronesa, pero sí tenemos una parte muy importante del otro con nosotros, y cuando nos volvamos a ver, los reuniremos...",
            songTitle: "Rewrite The Stars",
            songArtist: "The Greatest Showman",
            discImage: "assets/img/linea_6.jpeg",
            audioSrc: "assets/audio/rewrite_the_stars.mp3"
          }
        ]
      },
      closing: {
        title: "Escanea un recuerdo hecho con cariño",
        subtitle: "Para Andrea, con todo mi cariño.",
        author: "— Gabriel",
        footer: "ESCANEA UN RECUERDO HECHO CON CARIÑO",
        replayBtn: "Revivir desde el inicio ↺",
        shareBtn: "Compartir enlace 🔗",
        shareToast: "¡Enlace copiado al portapapeles!"
      }
    }
  }
};

if (typeof window !== 'undefined') {
  window.AppData = AppData;
  window.nuestraCancion = nuestraCancion;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AppData, nuestraCancion };
}

