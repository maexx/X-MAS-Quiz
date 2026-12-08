// 1. Erstelle ein kostenloses Projekt auf https://console.firebase.google.com
// 2. Lege eine "Realtime Database" an (im Testmodus)
// 3. Projekteinstellungen -> "Meine Apps" -> Web-App hinzufügen -> Konfiguration hierher kopieren
const firebaseConfig = {
  apiKey: "DEIN_API_KEY",
  authDomain: "DEIN_PROJEKT.firebaseapp.com",
  databaseURL: "https://DEIN_PROJEKT-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "DEIN_PROJEKT",
  storageBucket: "DEIN_PROJEKT.appspot.com",
  messagingSenderId: "...",
  appId: "...",
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
