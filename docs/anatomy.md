# 1. Päringu ja vastuse anatoomia

Kasutasin slaidide põhjal tehtud kohalikku õppeserverit ja oma kontrolle. Õppejõu serverit ja teste arhiivis ei olnud.

Käivitasin Node.js 26 käsuga `node server/server.js` ja avasin Chrome'is http://localhost:3004/. Andmed on mälus. Uue katse jaoks saab serveri taaskäivitada.

## POST /api/mirror HTTP/1.1

Algusreal on meetod, tee ja HTTP versioon. Siis tulevad päised, tühi rida ja keha. Vastuse alguses on versioon, kood ja selgitus, näiteks HTTP/1.1 200 OK.

| Päis | Kes lisas |
| --- | --- |
| Host | curl URL-i järgi |
| User-Agent | curl ise |
| Accept | curl ise |
| Content-Type | määrasin ise application/x-www-form-urlencoded |
| Content-Length | curl arvutas 24 baiti |

Saatsin kaks korda sama keha `event=3&qty=2&buyer=Mari`. Mõlemal korral nägin samu viit päist ja 24 baiti. Peegel kasutab ainult praegust päringut. Tellimusi saab eraldi salvestada ka siis, kui HTTP ise on olekuta.

## /api/events

GET andis 200 ja 60 baiti. HEAD andis 200 ja 0 baiti. Mõlema Content-Length oli 60. HEAD kirjeldab GET-i sisu, kuid ei saada keha.

Chrome'i Networkis on Waiting aeg saatmisest vastuse esimese baidini. Content Download on keha vastuvõtmise aeg.

Kopeerisin GET-i käsuga Copy as cURL. Jätsin alles ainult URL-i ning päised Accept ja Referer. Käsureal sain samuti 200 ja samad kolm sündmust (60 baiti).

    curl.exe --url 'http://localhost:3004/api/events' -H 'Accept: */*' -H 'Referer: http://localhost:3004/' -si
