# 5. Vahemälu ja tingimuslikud päringud

Kasutasin slaidide põhjal tehtud kohalikku õppeserverit ja oma kontrolle. Õppejõu serverit ja teste arhiivis ei olnud.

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
