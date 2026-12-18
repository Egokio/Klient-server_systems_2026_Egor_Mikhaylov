# Ex1. Firebase ja Piletikassa

Tegin slaidide põhjal oma õppenäite. Stardifaile ega õpetaja teste arhiivis ei olnud.

| Küsimus | Kliendi SDK | Admin SDK |
|---|---|---|
| Kus töötab? | brauseris | serveris |
| Kes küsib? | kasutaja | teenusekonto |
| Mis piirab? | turvareeglid | IAM ja serveri kood |
| Võõra dokumendi kirjutus slaidil | DENIED | reegleid ei rakendata |
| Omaniku kontroll | reegel kasutab uid väärtust | makeAdminGuard andis omanikule 200 ja teisele 404 |
| Salajane võti | ei kuulu brauserisse | hoitakse serveris |

Kirjutuse näide on C13 slaidilt. Minu kohalikus testis sai ka administraator 200. Hinna või oleku muutmisele vastas kontroll 400.

Kuulaja saab algul 100 dokumenti. Kui kõik muutuvad igal minutil, tuleb 100 + 100 × 60 × 24 = 144 100 lugemist päevas. See ületab 50 000 piiri 94 100 võrra. Ühe loenduri korral oleks 1441 lugemist. See on arvutus.

## Kohalik käivitus PowerShellis

Vaja on Node.js-i, Java 25 ja Firebase CLI-d. Projekti juures käivita npm ci. Esimeses terminalis käivita järgmine käsk.

    firebase emulators:start --project demo-piletikassa --only "auth,firestore,storage,hosting"

Teises terminalis käivita testid.

    $env:C13_TEST='yes'
    node --test --test-force-exit test/c13.test.js

Ava http://127.0.0.1:5000/kontsert. Auth kasutab porti 9099, Firestore 8080 ja Storage 9199. Kasuta ainult kohalikke näidisandmeid.

[Juhend](https://firebase.google.com/docs/emulator-suite/connect_firestore)
