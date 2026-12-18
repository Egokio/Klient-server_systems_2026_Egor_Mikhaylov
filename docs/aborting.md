# 4. Katkestamine ja kordamine

Kasutasin slaidide põhjal tehtud õppenäiteid ja oma kontrolle. Algfaile ega õppejõu teste arhiivis ei olnud.

Katsetasin Node.js-is. Päris kohaliku serveri /api/events?retry andis kahe kutse peale 503, 503, 200 ja 503, 503, 200. Kolmas katse õnnestus mõlemal korral.

| Katse | Kutseid | Tulemus |
| --- | ---: | --- |
| Sündmus 99 | 1 | 404 |
| Õppenäite POST, vastused 503 ja 201 | 1 | 503, teist ei küsinud |
| Tekitatud TypeError | 3 | TypeError |
| Kasutaja katkestas aeglase päringu | 1 | abort |
| 60 ms piir ja 900 ms vastus | 2 | timeout |

Põhjuseta abort() andis AbortError-i ja oma taimer TimeoutError-i. finally eemaldab taimeri ja kuulaja. Ilma katkestuseta kasutab vana otsing edasi ühendust ja andmemahtu ning võib järgmisi päringuid viivitada. Vaade kontrollib ka seda, kas vastus kuulub viimasele valikule.

GET-i 5xx ja 429 puhul proovin uuesti. 404 ja kasutaja katkestust ei korda. POST ja PATCH võivad muuta andmeid kaks korda. Retry-After väärtus 5 andis 5000 ms.

Esimesed kolm arvutatud pausi olid kliendil A 224, 406 ja 824 ms ning kliendil B 270, 401 ja 864 ms. Baasajad on 200, 400 ja 800 ms. Väike juhuslik lisa hajutab kordusi. Kohaliku mudeli lagi on 5000 ms, pikemat serveri ooteaega arvestan eraldi.
