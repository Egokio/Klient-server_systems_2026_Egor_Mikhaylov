# 2. Meetodid ja olekukoodid

Esimene mõõtmine tehti slaidide põhjal loodud kohalikul serveril. Teamsi originaalil tehtud korduskatse on toodud lõpuks.

| Meetod | Ohutu | Idempotentne | Näide ja põhjus |
| --- | --- | --- | --- |
| GET | jah | jah | Loen nimekirja või üht sündmust, andmed jäävad samaks. |
| HEAD | jah | jah | Küsin ainult nimekirja päiseid. |
| POST | ei | ei | Iga saatmine võib luua uue ostu. |
| PUT | ei | jah | Määran kindla hinna, kordus ei liida midagi. |
| PATCH | ei | mitte alati | Kui suurendan kogust ühe võrra, muudab iga kordus kogust. |
| DELETE | ei | jah | Pärast tühistamist jääb ost ka kordamisel tühistatuks. |
| OPTIONS | jah | jah | Brauser küsib enne PUT-i lubatud meetodeid. |

Kaks sama POST-i teele /api/orders andsid kokku algul ühe ja siis kaks ostu. Sündmusel 4 oli hind 8. Saatsin kaks korda sama PUT-i hinnaga 9 ja sama If-Matchiga. Sain 200 ja 412, lõpphind oli 9. GET ei sobi tühistamiseks, sest brauser võib lingi ise ette laadida.

## Mõõdetud päised teel /api/status/{kood}

- 301 andis Location: /api/events. Brauser võib püsiva suunamise meelde jätta. 302 on ajutine.
- 401 andis WWW-Authenticate: Bearer realm="piletikassa". Kasutan seda puuduva või aegunud märgise korral.
- 405 andis Allow: GET, HEAD, OPTIONS. Nimekirja muutmine pole lubatud.
- 429 andis Retry-After: 5. Liiga paljude päringute järel ootan viis sekundit.

Sisselogitud kasutajale, kes pole korraldaja või muudab teise korraldaja sündmust, sobib 403. Viimase koha müügi järel tekib konflikt 409. Kui andmebaas ajutiselt ei vasta, sobib 503.

503 järel võib GET-i hiljem korrata. POST-i puhul kontrollin enne, kas ost juba tekkis. 429 järel kordan PUT-i pärast ooteaega. 400 järel parandan esmalt GET-päringu.

## Korduskatse Teamsi serveriga

Koodid 301, 401, 405 ja 429 andsid vastavalt `Location: /api/events`, `WWW-Authenticate: Bearer realm="piletikassa"`, `Allow: GET, HEAD, OPTIONS` ja `Retry-After: 5`.
