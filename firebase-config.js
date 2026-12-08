// 1. Erstelle ein kostenloses Projekt auf https://console.firebase.google.com
// 2. Lege eine "Realtime Database" an (im Testmodus)
// 3. Projekteinstellungen -> "Meine Apps" -> Web-App hinzufügen -> Konfiguration hierher kopieren
const firebaseConfig = {
  apiKey: "AIzaSyDi-Ie5Pcng_b6wMOlXepbSN3O8giuU3uI",
  authDomain: "xmas-quiz-603c4.firebaseapp.com",
  databaseURL: "https://xmas-quiz-603c4-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "xmas-quiz-603c4",
  storageBucket: "xmas-quiz-603c4.firebasestorage.app",
  messagingSenderId: "461099027560",
  appId: "1:461099027560:web:b71632ccad62f59b3cbfdd",
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
