# 5. Tagasisurve ja vahemälu

Arhiivis olid ainult slaidid. Tegin ise õppenäite ja kontrollid.

Saatsin testis viis teadet. Piir oli kolm ja klient ei lugenud vahepeal midagi.

| Viis | Alles | Kadus |
|---|---|---:|
| buffer | 1, 2, 3, 4, 5 | 0 |
| drop_new | 1, 2, 3 | 2 |
| drop_old | 3, 4, 5 | 2 |
| last_only | 5 | 4 |

Piirita buffer kasvatab mälukulu. Vabade kohtade jaoks valin last_only, sest ostja vajab viimast arvu. Ostu kinnitust ei tohi kaotada. Faili lugemist saab peatada kuni drain sündmuseni. Kui WebSocketi bufferedAmount ületab minu näites 1 MiB, soovitan ühenduse sulgeda ja uuel ühendusel seisu uuesti küsida.

Kahe kohaga vahemällu panin a ja b. Lugesin a ja lisasin c. Välja läks b, sest LRU jätab hiljuti loetud kirje alles. Silt Jazz eemaldas a ja c koos. Testkella järgi kadus d 100 ms täitudes.

Ainult TTL võib jätta hinna tähtaja lõpuni vanaks. Ühe võtme kustutamisel võib loend ununeda. Sildiga saan muuta korraga kehtetuks nii loendi kui detailvaate. Ühisesse vahemällu luban avaliku eduka GET-vastuse. Isiklik pilet või küpsis võib muidu jõuda teise kasutajani.
