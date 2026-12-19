# 2. REST-i kuju

Algfaile ega õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal loodud õppenäiteid ja oma katseid.

Kasutan eesliidet /api/v1. GET loeb, HEAD tagastab ainult päised. POST loob ostu või tühistamise. Sündmuse muutmine nõuab kasutajat. Sisselogimist selles näites ei ole.

| Olukord | Kood | Põhjus |
|---|---|---|
| GET /events | 200 | Loend on olemas ka siis, kui see on tühi |
| POST /orders | 201 | Uue ostu aadress on päises Location |
| POST /orders/1/cancellation | 204 | Õnnestus, vastuse keha pole vaja |
| Vigane JSON | 400 | Keha ei saa lugeda |
| GET /events/999 | 404 | Seda sündmust ei leitud |
| POST /events/1/seatmap | 405 | Allow lubab GET ja HEAD |
| Kohti ei jätku | 409 | Vabu kohti on vähem kui sooviti |
| Teine tühistamine | 409 | Ost on juba tühistatud |
| Ostu sündmus puudub andmebaasist | 422 | Viide ostu kehas ei sobi |

Sündmusel 3 oli märkus „vana“. PUT asendab muudetavad andmed. Kui saadan nime Uus, koha XX ja hinna 20, jääb märkus välja. Sama PUT teist korda annab sama seisu. PATCH ainult hinnaga 20 jätab märkuse alles.

Korduv POST võib teha topeltostu. Selle vältimiseks võiks server hoida koos päringuga selle võtit ja vastust. Sama võtme ja sisuga päring saaks eelmise vastuse. Seda siin ei rakendatud.

Kui price eurodes asendub väljaga priceCents, teen /api/v2. Hoian v1 alles, kuni klient oskab sente eurodeks teisendada.

## Sündmuse kustutamine: kavand ja töötav näide

C07 ülesande 2 slaid näitab sündmuse kustutamist kujul
`DELETE /api/events/{id}`; kohaliku versioonitud API korral oleks aadress
`DELETE /api/v1/events/{id}`.

Kavandatud reeglid: sisselogimata kasutaja saab 401, puuduv sündmus annab
404 ja teise korraldaja sündmuse kustutamine annab 403. Kustutamist tohib
lubada ainult siis, kui serveri kontrollitud identiteet vastab sündmuse
korraldaja ID-le. Kui sündmusel on juba ostud, tagastab API 409 ja säilitab
nii sündmuse kui ka ostud. Lubatud kustutamise vastus on 204 ilma kehata.

C07 õppeandmed ei sisalda sündmuse korraldaja ID-d ja selles näites ei ole
sisselogimist. Seepärast ei ole DELETE praegu registreeritud. Töötav API
vastab sellele meetodile 405 ning `Allow` näitab ainult rakendatud
meetodeid: GET, HEAD, PUT, PATCH ja OPTIONS. Kustutamise lisamiseks
on esmalt vaja sisselogimist ja korraldaja seost konkreetse sündmusega.
