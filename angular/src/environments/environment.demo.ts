export const environment = {
  production: true,
  demo: true,
  // No backend in demo mode: the demo interceptor answers every API call
  // from in-memory sample data.
  apiUrl: 'https://demo.finanzas.local/api',
  whatsappNumber: '',
  firebase: {
    apiKey: 'demo',
    authDomain: 'demo.firebaseapp.com',
    projectId: 'demo',
    storageBucket: 'demo.firebasestorage.app',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:demo',
  },
};
