const firebaseConfig = {
    apiKey: "AIzaSyBXyYCsGzxhgeqWQbpvyPaFUZ1Gpf8B2vk",
    authDomain: "aniseyir.firebaseapp.com",
    projectId: "aniseyir",
    storageBucket: "aniseyir.appspot.com",
    messagingSenderId: "370778271281",
    appId: "1:370778271281:web:f9fff503646f102405ef10"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
