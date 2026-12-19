# Ex5. Korduvad sündmused

| Küsimus | HTTP | Firestore |
|---|---|---|
| Algus | HTTP-päring | dokumendi loomine |
| Sisend | päised ja keha | sündmuse ID ja dokumendi andmed |
| Vastus | olekukood ja keha | taustatöö lõpeb |
| Kordus | klient võib uuesti küsida | platvorm võib sama sündmuse uuesti saata |
| Korduse tuvastamine | toimingu tunnus | sündmuse ID-ga märgidokument |
| Näide | töö, mida klient üksi teha ei saa | tellimuse järel kohtade loendamine |

Päästik töötab **pärast** kirjutust. Sobimatu kliendi kirjutuse peatavad turvareeglid enne andmete muutmist. `bookingCounter` kuulab uusi `orders` dokumente ja liidab `seats` väärtuse sündmuse `changedSeats` loendurile. Eraldi `functionEvents` dokument märgib, milline sündmus töödeldi.

Sama Firestore'i tehing loeb sündmuse märki, ootab töö lõppu, suurendab loendurit `FieldValue.increment`-iga ja loob märgi. Kui töö viskab vea, ei jää märki; järgmine katse saab tööd uuesti teha. Sama sündmuse paralleelsed kordused ei loe kohti mitu korda.

Kahe isendi viie kutsega oli sisend 2 + 2 + 2 + 3 + 3. Mõõtmisel sain 5 müüdud kohta ja kaks märki, mitte 12 kohta. Esimene kutse ühendub laisalt ja sama isend kasutab ühendust järgmistel kutsetel. Seetõttu kutsuti ühenduse loomise funktsiooni kaks korda. See arv ei mõõda TCP ühendusi ega pilve külmkäivituse kestust.

Tsüklivalvur lükkab tagasi konfiguratsiooni, mis kuulab ja kirjutab sama kollektsiooni. Kirjutus vanemdokumenti ei käivita alamkollektsiooni päästikut. Lõputu käivitumine võib korrutada nii funktsiooni kutseid kui ka andmebaasi kirjutusi.

## Kohalik käivitamine

`firebase.json` teenuste ja portide kontrolliks kasuta `makeFirebaseJson()`-i failist `cloud/functions.js`. Seadistuse muutmisel:

```text
node -e "require('fs').writeFileSync('firebase.json',JSON.stringify(require('./cloud/functions').makeFirebaseJson(),null,2)+'\n')"
```

Paigalda juurkaustas sõltuvused käsuga `npm ci` ja Functions-kausta omad käsuga `npm ci --prefix functions`. Käivita ainult kohalik demo-projekt:

```text
firebase emulators:start --project demo-piletikassa
```

Kontrollimiseks kasuta `C13_TEST=yes` ja käivita `node --test test/c13.test.js`. Teamsi eraldi `check-functions.js` jäeti hoidlasse lisamata. Tööks pole vaja pilveprojekti ega teenusekonto võtit.

## Emulaatori piirangud

- Komposiitindeksid ei pruugi emulaatoris puudumisel viga anda.
- Kohalik katse ei kontrolli pilvekvooti ega hinda.
- Ühenduse loomise loendur mõõdab kohalikke isendeid, mitte pilve konteineri külmkäivituse kestust.

Ekspordi kohalikke andmeid käsuga `firebase emulators:export ./emulator-data --project demo-piletikassa`. Impordi need järgmisel käivitusel valikuga `--import=./emulator-data`. Pilve ei avaldatud.
