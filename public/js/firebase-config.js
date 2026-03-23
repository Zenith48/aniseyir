const firebaseConfig = getFirebaseConfigFromEnv();
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
