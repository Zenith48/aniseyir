import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, Timestamp } from "firebase/firestore";
import fs from "fs"; // JSON dosyasını okumak için

// Firebase yapılandırması (Firebase Console'dan al)
const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// JSON dosyasını oku
const rawData = fs.readFileSync("animes.json");
const jsonData = JSON.parse(rawData);

const uploadAnimesToFirestore = async () => {
  for (const anime of jsonData.animes) {
    const animeRef = doc(db, "animes", anime.id);

    // JSON'daki tarihleri Firestore Timestamp'e çevir
    const formattedAnime = {
      ...anime,
      addedAt: Timestamp.fromDate(new Date(anime.addedAt)),
      seasons: anime.seasons.map(season => ({
        ...season,
        episodes: season.episodes.map(episode => ({
          ...episode,
          addedAt: Timestamp.fromDate(new Date(episode.addedAt))
        }))
      }))
    };

    try {
      await setDoc(animeRef, formattedAnime);
      console.log(`✔️ ${anime.name} Firestore'a eklendi!`);
    } catch (error) {
      console.error(`❌ Hata: ${anime.name} eklenirken sorun oluştu:`, error);
    }
  }
};

uploadAnimesToFirestore();
