# 2. Lubadused ja async/await

Teamsi originaalkontroll: 17 kontrolli läbisid. Kolm 80 ms tööd võtsid järjest 278 ms ja korraga 93 ms (umbes 3 korda vähem).

Node.js-is annavad chain ja chainWithAwait sisendiga 1 sama jälje: „sain sündmuse“, „lisasin hinna“, „finally“. Mõlema tulemus on Sügiskontsert hinnaga 24; finally tagastus ei muuda tulemust.

Järjest ootan kõigi aegade summat, korraga kõige aeglasemat tööd. Taimerid ei käivitu alati täpselt.

settleAll andis õnnestunud väärtused seatmap ja prices ning vea „soodustused kukkusid“. Promise.all lükkaks ühise lubaduse tagasi ja vaade ei saaks tulemuste massiivi.

Kontrollis andis 50 ms piiriga withTimeout teate „Ajalõpp 50 ms“. Promise.race lõpetab ootamise, mitte algse töö.
