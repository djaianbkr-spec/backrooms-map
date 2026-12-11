// Configuration de la scène : timing, captures utilisées, textes.
window.CFG = {
  FPS: 60,
  DURATION: 45.0,

  // Captures réelles de biforge.fr (1920×1080). focus = point d'intérêt (px viewport 1920×1080) + zoom caméra
  pages: [
    { img: '../assets/shots3/hero.png',    at: 4.0,  focus: { x: 960, y: 330, s: 1.2 } },
    { img: '../assets/shots3/tagline.png', at: 5.3,  focus: { x: 960, y: 640, s: 1.2 } },
    { img: '../assets/shots3/tempo.png',   at: 6.9,  focus: { x: 690, y: 640, s: 1.3 } },
    { img: '../assets/shots3/film.png',    at: 8.5,  focus: { x: 1237, y: 459, s: 1.3 } },
    { img: '../assets/shots3/aurelia.png', at: 10.1, focus: { x: 685, y: 539, s: 1.3 } },
    { img: '../assets/shots3/nocturne.png',at: 11.7, focus: { x: 1237, y: 611, s: 1.3 } },
    { img: '../assets/shots3/cta.png',     at: 13.1, focus: { x: 960, y: 474, s: 1.15 } },
  ],
  moveDur: 1.05,

  T: {
    logoIn: 0.25, sweep: 1.2, logoOut: 2.55, browserIn: 2.75,
    waveStart: 13.4, waveEnd: 15.7,
    camToEmail: 13.9, camToEmailEnd: 16.6,
    cursorShow: 15.3, cursorAtEmail: 17.0, click1: 17.55,
    mailOpen: 17.65, mailOpenEnd: 19.45,
    subjClick: 19.95, subjType: 20.3, subjTypeEnd: 21.3,
    bodyClick: 21.8, bodyType: 22.1, bodyTypeEnd: 29.7,
    sendMove: 30.2, sendClick: 31.05, sendEnd: 32.7,
    notifIn: 33.3, notifClick: 34.6, mainOpen: 34.75, mainOpenEnd: 36.0,
    readStart: 36.0, readEnd: 39.2,
    mailOut: 41.0, mailOutEnd: 42.1,
    outroLogo: 41.9,
  },

  // position de l'adresse e-mail sur la vraie capture « contact » (px viewport 1920×1080)
  email: { x: 411.8, y: 475.7, w: 1096.3, h: 100.5 },

  subject: 'Projet de création de site internet',
  body:
`Bonjour BiForge,

Nous sommes actuellement à la recherche d'un studio pour concevoir notre nouveau site internet.

Nous aimerions obtenir un site moderne, élégant et performant, avec une identité visuelle forte.

Notre budget se situe autour de 5 000 €.

Serait-il possible d'échanger ensemble afin de discuter de notre projet et d'obtenir un premier devis ?

Merci d'avance pour votre retour.

Bien cordialement,

Camille Martin`,

  // ⚠️ RÉPONSE PROVISOIRE : à remplacer par le texte réel de la capture fournie (voir README).
  reply: {
    date: "Aujourd'hui, 10:42",
    paragraphs: [
      'Bonjour,',
      "Merci pour votre message et pour l'intérêt porté à BiForge.",
      "Un site moderne, élégant et sur mesure : c'est exactement ce que nous concevons. Nous commençons toujours par échanger : vous nous racontez votre marque et ce que le site doit vous apporter.",
      'Le prix et le délai sont fixés avec vous avant de commencer.',
      "Au plaisir d'échanger avec vous.",
      'BiForge — Atelier Web'
    ]
  }
};
