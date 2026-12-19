# 5. Vahemälu ja tingimuslikud päringud

Esimene mõõtmine tehti slaidide põhjal loodud kohalikul serveril. Teamsi originaalil tehtud korduskatse on toodud lõpuks.

Õppejõu 30 kontrolli ei olnud saadaval. Kontrollisin moodulit Node.js-i ja curliga.

## GET /api/events enne hinnamuutusi

| Vastus | Päised koos algusreaga | Keha | Kokku |
| --- | ---: | ---: | ---: |
| 200 | 315 B | 60 B | 375 B |
| 304 sama ETagiga | 258 B | 0 B | 258 B |

Kasutasin curliga size_header ja size_download väärtusi. If-None-Match säästis 117 baiti ehk 31,2%. no-cache nõuab enne uuesti kasutamist kontrolli, no-store keelab salvestamise.

## Kaks korraldajat

1. Mõlemad lugesid sündmuse 1 hinnaks 25 ja said sama sildi algusega d807e98e.
2. A saatis If-Matchiga hinna 26. Vastus oli 200 ja uus silt algas ae52aca6.
3. B saatis vana sildiga hinna 30 ja sai 412. Nimekirjas jäi hinnaks 26.
4. Ilma If-Matchita sain 428. Nii ei kirjuta B varasemat muudatust kogemata üle.

Sama objekti võtmete järjekorra vahetamine andis sama sildi. Nõrga sildiga lugemine andis 304. Kirjutamisel peab silt olema tugev. Nimekirja Last-Modified väärtusega If-Modified-Since andis samuti 304. Kui mõlemad tingimused on olemas, kontrollin kõigepealt silti.

## Korduskatse Teamsi serveri ja kontrollskriptiga

Õppejõu `check-cache.js`: **30/30** kontrolli läbisid. Mooduli tulemus kasutab välja `code`, 304 keha on `null` ja ETag on jutumärkides 16 kuueteistkümnendmärki. Teamsi serveri sündmuste esmane vastus oli 200 (634 B keha); sama ETagiga kordusvastus oli 304 (0 B keha).
