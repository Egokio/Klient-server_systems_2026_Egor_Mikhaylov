# 3. Expressi marsruudid ja vahevara

Teamsi originaalkontroll: 27 kontrolli läbisid, sh otsing, PATCH, ostu ja kustutamise vastused ning päringulogi.

Käivitasin serveri pordil 3006. ID peab olema enne logijat, et ka ebaõnnestunud päring oleks leitav. Logija ootab finish-sündmust, sest next() võib naasta enne vastuse lõppu. JSON-i lugeja kontrollib suurust enne ostu. Staatilised failid tulevad public-kaustast. Siis otsivad marsruuterid sobivat teed. 404 tuleb pärast neid ja nelja parameetriga veakäsitleja kõige lõpus.

## Curl Windows PowerShellis

Allpool on kordamiseks lühendatud käsud värske õppeserveri jaoks.

    $u='http://127.0.0.1:3006/api'
    curl.exe -i -H 'X-Request-Id: proov6' "$u/events/popular"
    curl.exe -i --json '{\"event\":1,\"qty\":2}' "$u/orders"
    curl.exe -i "$u/events" "$u/events/1" "$u/orders/9001" "$u/puudu"
    curl.exe -i --json '{\"event\":1,\"qty\":2}' "$u/orders"
    curl.exe -i --json '{\"event\":1,\"qty\":0}' "$u/orders"
    ('{"note":"' + ('a' * 11000) + '"}') | curl.exe -i --json '@-' "$u/orders"
    curl.exe -i -X DELETE "$u/orders/9001"
    curl.exe -i "$u/events/1" "$u/health"

| Katse | Tulemus |
| --- | --- |
| popular enne :id | 200, üks sündmus, päises proov6. Chrome näitas sama sündmust. |
| Ostan kaks kohta | 201, Location: /api/orders/9001. Ilma antud ID-ta tuli uus ID. |
| Nimekiri, sündmus ja ost | Kõik 200, müüdud 9 kohta 10-st. |
| Tundmatu tee | 404 |
| Veel kaks kohta | 409, vaba oli ainult üks. |
| Kogus 0 | 422, vigane väli qty. |
| Üle 10 KiB JSON | 413, vastuses oli päringu ID. |
| Kustutamine | 204 ja 0 baiti, müüdud kohtade arv oli jälle 7. |
| Tervisekontroll | 200, ok oli true. |

Kontrollisin töötavat ahelat. Ma ei eemaldanud kontrollide rikkumiseks vahevara ega kohtade piirangut. Slaidide defektikatsete läbikukkumiste arve ma ei mõõtnud.
