# 3. Andmete edastamise viisid

Esimene mõõtmine tehti slaidide põhjal loodud kohalikul serveril. Teamsi originaalil tehtud korduskatse on toodud lõpuks.

Saatsin curliga POST-päringud. Mõõtsin /api/mirror vastuse välja body_bytes ja proovisin sama sisu teel /api/orders. Näidisost oli event=3, qty=2, buyer=Mari.

| Viis | Content-Type | Keha baitides | Ostu vastus |
| --- | --- | ---: | ---: |
| URL-i päringustring | puudus | 0 | 415 |
| Vorm | application/x-www-form-urlencoded | 24 | 201 |
| JSON | application/json | 34 | 201 |
| Mitmeosaline vorm | multipart/form-data | 356 | 201 |
| Proov kehaga x | text/plain | 1 | 415 |

Server ootas toetatud tüüpi keha. Päringustring sobib otsinguks, kuid ostja andmed võivad URL-ist logisse jääda. Teksti jaoks polnud ostu vormingut määratud.

Vormis oli qty sõne "2", JSON-is arv 2. Mitmeosalise vormi toores kehas nägin iga välja ees piiritlejat ja Content-Disposition päist. Seetõttu oli keha umbes 14,8 korda suurem kui tavavormil. Faili saatmiseks on see kasulik.

JSON-i vastuses nägin Location: /api/orders/4. Kood 201 näitab loomist ja Location ütleb, kust just seda ostu leida.

Teksti kodeering peab olema teada. Näiteks õ on UTF-8-s kaks baiti. Vale kodeeringuga võib selle asemel ilmuda Ãµ. JSON-i jaoks kasutasin UTF-8.

## Korduskatse Teamsi serveriga

| Viis | Keha suurus | `/api/orders` |
| --- | ---: | --- |
| Ainult päringustring | 0 B | 415 |
| Vorm | 24 B | 201 |
| JSON | 34 B | 201 |
| Mitmeosaline vorm (piiritleja `demo`) | 188 B | 201 |

JSON-vastuses oli `Location: /api/orders/1002`. Mitmeosalise keha suurus sõltub piiritlejast ja välja päistest.
