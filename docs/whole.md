# Ex6. Päringu tee ja taastamine

C16 ja L16 slaidide põhjal tegin oma kohaliku näite. Arhiivis ei olnud materials-faile ega õpetaja teste. Kasutasin ainult näidisandmeid.

| Samm | Loeng | Eelarve ms |
|---|---|---:|
| DNS ja TLS | L04 | 60 |
| Pöördproxy | L15 | 10 |
| Marsruut | L06 | 5 |
| Õigused | L11 | 10 |
| Valideerimine | L12 | 5 |
| Andmebaas | L09 | 40 |
| Vastus | L07 | 10 |
| Renderdus | L02 | 60 |

Slaidi näite eelarve on kokku 200 ms. See on siht. Mõõtsin kohalikus katses üksnes HTTP päringut ja SQLite’i lugemist. Üks GET /events võttis koos JSON-i lugemisega 2,139 ms. Sellest kulus andmebaasile ligikaudu 0,050 ms ehk 2,352% ümardamata aegade järgi. Ülejäänud umbes 2,089 ms sisaldab ka kliendi ja serveri tööd. Brauseri renderdust, avalikku võrku ja TLS-i siin ei olnud.

Kui andmebaas võtab 420 ms ning kood 4 ms, on summa 424 ms. Isegi kogu nelja millisekundi säästmine ei viiks seda eelarvesse. Uurin kõigepealt päringu plaani.

## Taastamine

Tegin ajutise SQLite’i koopia ja avasin selle eraldi lugemiseks. Üritusel oli alles 24 kohta ja integrity_check vastas ok. Faili avamine ning kaks kontrolli võtsid 1,887 ms. See ei mõõda kogu teenuse taastamist. Koopia oli samas arvutis ja test eemaldas oma ajutise faili.

Harjutuse vigases näites oli viimasest proovist 365 päeva, asukoht sama ja taastamise aeg 1100 ms lubatud 1000 ms asemel. Kontroll leidis kolm puudust. Need arvud on testi sisend. Päris koopiat hoian eraldi ja proovin taastamist vähemalt iga 90 päeva järel. RTO on taastamise sihtaeg ja RPO näitab, kui palju viimaseid muudatusi võib kaotsi minna.

Redis aitab korduvatel lugemistel, aga andmed võivad vananeda. Järjekord sobib pikale tööle, kuid tuleb arvestada kordustega. Kubernetes vajab klastri hooldust ja GraphQL päringute piiramist. Iga uus kiht vajab ka seiret ja inimest, kes oskab vea leida.

Mõõdan päringu teed ja parandan kõige aeglasema osa.

## Järelkontroll Teamsi materjalidega

Kohandasin mooduli Teamsi kontrolli liidesega ja läbisin kohalikud testid. Õpetaja materials/check-summary.js vajab C09 MySQL baasi ja selle event-tabelit; seda kontrolli ei käivitanud. Kohalik jälg on SQLite mõõtmine.
