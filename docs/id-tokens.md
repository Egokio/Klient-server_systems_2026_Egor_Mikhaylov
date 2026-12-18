# Ex2. Kes küsib?

Tegin slaidide põhjal oma õppenäite. Stardifaile ega õpetaja teste arhiivis ei olnud.

| Pakkuja | Seos | Risk |
|---|---|---|
| E-post ja parool | e-post | nõrk parool |
| Google | Google’i konto | konto kaotus |
| GitHub | GitHubi konto | liiga laiad õigused |
| Telefon | number | number võib omanikku vahetada |
| Anonüümne | ajutine uid | brauseri andmete kustumisel võib ligipääs kaduda |

Kohalikus Authis oli anonüümse konto pakkuja anonymous. Ostuks nõuan kinnitatud e-posti. Puuduv kasutaja saab 401, ebapiisav õigus 403. Ajutise konto saab siduda püsiva kontoga.

VANAS märgis on roll puudu. Pärast getIdTokenResult(true) oli roll organizer ja varasem eventId oli alles. setCustomUserClaims asendab kogu objekti, seega kopeerisin eelmised õigused. Piir on 1000 baiti.

Server puhastab enne kontrolli req.user väärtuse. verifyIdToken teise argumendiga true kontrollib ka tühistamist. Kohalik märk ei tõenda pilve allkirja. Märke ega paroole ma ei salvestanud.

[Õigused](https://firebase.google.com/docs/auth/admin/custom-claims)
