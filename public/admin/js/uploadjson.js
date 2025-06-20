import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, Timestamp } from "firebase/firestore";
import fs from "fs"; // JSON dosyasını okumak için

// Firebase yapılandırması (Firebase Console'dan al)
const firebaseConfig = {
    apiKey: "AIzaSyBXyYCsGzxhgeqWQbpvyPaFUZ1Gpf8B2vk", // API keyinizi buraya yapıştırın
    authDomain: "aniseyir.firebaseapp.com",
    projectId: "aniseyir",
    storageBucket: "aniseyir.appspot.com",
    messagingSenderId: "370778271281", // Messaging Sender ID'nizi buraya yapıştırın
    appId: "1:370778271281:web:f9fff503646f102405ef10" // App ID'nizi buraya yapıştırın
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
