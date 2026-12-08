# X-MAS-Quiz

Ein weihnachtliches Quiz als Web-App. `index.html` öffnen und einen Modus wählen:

- **Solo-Quiz** (`solo.html`): läuft komplett offline, keine Einrichtung nötig.
- **Mehrspieler** (`host.html` + `play.html`): ein Host zeigt die Fragen auf einem
  Bildschirm (z. B. Laptop/Beamer), 3-5 Mitspieler loggen sich per Handy über
  einen QR-Code ein. Alle sehen dieselbe Frage, der Host schaltet nach jeder
  Frage den Spielstand frei und geht dann zur nächsten Frage.

## Mehrspieler-Modus einrichten (Firebase Realtime Database)

Der Mehrspieler-Modus braucht einen zentralen Speicher für den Spielstand,
damit alle Geräte denselben Stand sehen. Dafür wird die kostenlose Firebase
Realtime Database genutzt (läuft direkt im Browser, kein eigener Server
nötig – funktioniert daher auch mit GitHub Pages).

1. Gehe zu https://console.firebase.google.com und erstelle ein neues (kostenloses) Projekt.
2. Im Projekt links auf **Build → Realtime Database** → **Datenbank erstellen** → Start im **Testmodus**.
3. Unter **Projekteinstellungen → Allgemein → Meine Apps** eine **Web-App** hinzufügen.
4. Die angezeigten Konfigurationswerte (`apiKey`, `authDomain`, `databaseURL`, …) in [firebase-config.js](firebase-config.js) eintragen.
5. In den Realtime-Database-**Regeln** Folgendes einsetzen, damit Host und Mitspieler lesen/schreiben können:

   ```json
   {
     "rules": {
       "game": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```

   ⚠️ Diese Regeln sind bewusst offen (keine Anmeldung nötig), damit das Spiel
   schnell startklar ist. Für eine einmalige private Runde unter Freunden/Familie
   ist das unkritisch, da keine sensiblen Daten gespeichert werden (nur Namen
   und Punktestände). Nach der Feier kannst du die Regeln wieder auf
   `".write": false` setzen.

## Mehrspieler-Runde starten

1. Host öffnet `host.html` (z. B. auf einem Laptop/Tablet, das alle sehen können).
2. Mitspieler scannen den angezeigten QR-Code mit dem Handy oder öffnen den
   angezeigten Link und geben ihren Namen ein.
3. Sobald alle beigetreten sind, klickt der Host auf **"Spiel starten"**.
4. Nach jeder Frage klickt der Host auf **"Auswertung zeigen"** (Punkte werden
   berechnet und für alle sichtbar) und dann auf **"Nächste Frage"**.
5. Am Ende sehen alle das Endergebnis. Mit **"Neues Spiel"** beim Host wird der
   Raum für eine neue Runde zurückgesetzt (alle Mitspieler müssen neu beitreten).