// Configuration de la scène : timing, captures utilisées, textes.
window.CFG = {
  FPS: 60,
  DURATION: 34.6,

  // Captures réelles de biforge.fr (1920×1080). focus = point d'intérêt (px viewport 1920×1080) + zoom caméra
  pages: [],
  moveDur: 1.05,

  T: {
    logoIn: 0.25, sweep: 1.0, logoOut: 2.55, browserIn: -9,
    waveStart: 2.6, waveEnd: 5.3,
    camToEmail: 3.5, camToEmailEnd: 6.2,
    cursorShow: 4.9, cursorAtEmail: 6.6, click1: 7.15,
    mailOpen: 7.25, mailOpenEnd: 9.05,
    subjClick: 9.55, subjType: 9.9, subjTypeEnd: 10.9,
    bodyClick: 11.4, bodyType: 11.7, bodyTypeEnd: 19.3,
    sendMove: 19.8, sendClick: 20.65, sendEnd: 22.3,
    notifIn: 22.9, notifClick: 24.2, mainOpen: 24.35, mainOpenEnd: 25.6,
    readStart: 25.6, readEnd: 28.8,
    mailOut: 30.6, mailOutEnd: 31.7,
    outroLogo: 31.5,
  },

  // position de l'adresse e-mail sur la vraie capture « contact » (px viewport 1920×1080)
  email: { x: 411.8, y: 475.7, w: 1096.3, h: 100.5 },

  subject: 'Projet de création de site internet',
  body:
`Bonjour BiForge,

Nous sommes actuellement à la recherche d'un studio pour concevoir notre nouveau site internet.

Nous aimerions obtenir un site moderne, élégant et performant, avec une identité visuelle forte.

Notre budget se situe autour de 600 €.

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
