export const environment = {
  production: true,
  demo: false,
  // Backend real publicado no Render (plano gratuito: pode demorar ~1 min
  // para acordar na primeira requisicao apos inatividade).
  apiUrl: 'https://finanzas-backend-6dup.onrender.com/api',
  whatsappNumber: '',
  // Configuracao web publica do Firebase (projeto finanzas-265db).
  // A apiKey web e publica por natureza; a seguranca vem das regras do
  // Firebase e da validacao do ID token no backend.
  firebase: {
    apiKey: 'AIzaSyClj2AJRDKmYoyt8P447OeZoPhN62FrRPc',
    authDomain: 'finanzas-265db.firebaseapp.com',
    projectId: 'finanzas-265db',
    storageBucket: 'finanzas-265db.firebasestorage.app',
    messagingSenderId: '378315059549',
    appId: '1:378315059549:web:022bba894c6ef4a4ccb8b4',
    measurementId: 'G-BG0J4GKJDM',
  },
};
