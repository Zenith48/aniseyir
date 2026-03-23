(function attachFirebaseEnvHelper(global) {
  function readEnv() {
    if (global.process && global.process.env) {
      return global.process.env;
    }
    return global.__APP_ENV__ || {};
  }

  function getFirebaseConfigFromEnv() {
    const env = readEnv();
    return {
      apiKey: env.FIREBASE_API_KEY,
      authDomain: env.FIREBASE_AUTH_DOMAIN,
      projectId: env.FIREBASE_PROJECT_ID,
      storageBucket: env.FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID,
      appId: env.FIREBASE_APP_ID,
    };
  }

  function initFirebaseFromEnv() {
    const firebaseConfig = getFirebaseConfigFromEnv();
    if (!global.firebase.apps.length) {
      global.firebase.initializeApp(firebaseConfig);
    }
    return firebaseConfig;
  }

  global.getFirebaseConfigFromEnv = getFirebaseConfigFromEnv;
  global.initFirebaseFromEnv = initFirebaseFromEnv;
})(window);
