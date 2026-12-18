# 2. Lubadused ja async/await

Kasutasin slaidide põhjal tehtud õppenäiteid ja oma kontrolle. Algfaile ega õppejõu teste arhiivis ei olnud.

Node.js-is andsid chain ja chainWithAwait sisendiga 3 sama jälje „algus, sündmus, lõpp“ ja tulemuse 6. Sisendiga 0 sain mõlemal „algus, sündmus, Puudub, lõpp“ ja null. Promise.finally tagastas 99, kuid ahela tulemus jäi 6. async-funktsiooni kutsel oli instanceof Promise tõene juba enne await-i.

Kolm 80 ms tööd võtsid järjest 273,278 ms ja Promise.all abil 90,008 ms. Vahe oli umbes 3,04 korda. Järjest ootan kõigi aegade summat, korraga kõige aeglasemat tööd. Taimerid ei käivitu alati täpselt.

settleAll andis õnnestunud väärtused seatmap ja prices ning vea „soodustused kukkusid“. Promise.all lükkaks ühise lubaduse tagasi ja vaade ei saaks tulemuste massiivi.

20 ms piiriga withTimeout andis TimeoutError-i 28,246 ms järel. Sama töö lõppes alles 106,651 ms juures. Promise.race lõpetas ootamise, töö jätkus.
