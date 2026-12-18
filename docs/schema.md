# 1. Skeem ja migratsioonid

Arhiivis olid ainult slaidid. Näidisandmed, abifunktsioonid ja testid tegin ise.

Kasutasin Windowsis kohalikku MySQL 8.4.10 serverit. Dockerit polnud. Kontrollisin versiooni MySQL-i kliendiga. Test vajab eraldi tühja baasi, sest lisab näidisostud. Kui tabelid on juba olemas, test peatub.

Paigaldan sõltuvused käsuga npm.cmd ci. Ühendus kasutab aadressi 127.0.0.1, DB_PORT (3309), DB_NAME (piletikassa), DB_USER (oppe) ja keskkonnamuutujat DB_PASSWORD. Seadistan oma kohaliku andmebaasi andmed enne testi. Salasõna ei kuulu Gitisse.

Värske MySQL-i korral määran DB_PUBLIC_KEY väärtuseks serveri usaldatud public_key.pem faili asukoha. Nii saab draiver esimesel ühendusel parooli krüptida. Võtmefail jääb arvutisse.

~~~powershell
$env:C09_TEST='yes'
node --test test/c09.test.js
~~~

Esimene migrate andis [1, 2], teine []. Esimene samm lõi kuus tabelit, teine lisas hoiu. Kui muudan esimest sammu hiljem, jätab vana baas selle vahele ja uus baas saab teise skeemi. Muudatuseks teen uue sammu.

Seeme andis 12 ja uuesti 12 kohta. Pärast kolmanda rea eemaldamist jäi 8. Uus seeme taastas 12 kohta.

| Võõrvõti | ON DELETE | Vanema kustutamise katse |
|---|---|---|
| event.venue_id | RESTRICT | saal jäi alles |
| event.organizer_id | RESTRICT | korraldaja jäi alles |
| seat.event_id | CASCADE | müümata sündmuse kõik kohad kadusid |
| orders.buyer_id | RESTRICT | ostja jäi alles |
| ticket.seat_id | RESTRICT | müüdud koht jäi alles |
| ticket.order_id | RESTRICT | piletiga ost jäi alles |
| hold.seat_id | CASCADE | koos kohaga kadus hoid |
| hold.buyer_id | CASCADE | koos ostjaga kadus tema hoid |

RESTRICT andis ER_ROW_IS_REFERENCED_2. Sündmusele jääb korraldaja ja kustutatud sündmuse kohad ei jää üksi. Katsete järel tegin tagasipöörde. Korduv e-post ja teine pilet samale kohale andsid ER_DUP_ENTRY. Puuduv saal andis ER_NO_REFERENCED_ROW_2. Null kohta ja negatiivne hind andsid ER_CHECK_CONSTRAINT_VIOLATED. Puuduv nimi andis ER_BAD_NULL_ERROR ja liiga pikk nimi ER_DATA_TOO_LONG.
