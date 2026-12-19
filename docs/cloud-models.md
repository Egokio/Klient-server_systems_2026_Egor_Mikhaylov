# Ex1. Vastutus ja piirkond

Arhiivis olid C14 ja L14 slaidid. Tegin puuduvate materials-failide ja kontrollide asemel oma kohaliku näite. Azure’i ressursse ei loonud.

| Mudel | Näide | Minu töö | Pakkuja töö |
|---|---|---|---|
| Oma server | kohalik arvuti | kõik kuus kihti | puudub |
| IaaS | Azure VM | andmed, ligipääs, kood, käituskeskkond, OS | riistvara |
| PaaS | App Service | andmed, ligipääs, kood | ka OS ja käituskeskkond |
| FaaS | Azure Functions | andmed, ligipääs, kood | ka käivitamine |
| SaaS | Microsoft 365 | andmed, ligipääs | rakendus ja taristu |
| PaaS | Azure SQL | andmed, ligipääs, päringud | andmebaasimootori hooldus |

Piletikassa püsiva ühenduse jaoks valiksin App Service’i. Lühikese töö võib käivitada sündmusega. Tarbimisplaanil sõltub arve ka tööajast ja mälust.

Kohaliku HTTP päringu aeg pärast soojendust oli 5,70 ms. See sisaldab Node’i tööd. Käsk oli node --test test/c14.test.js ja test kasutas aadressi 127.0.0.1.

C14 näite aegadest tuletasin kaugused. Arvutus on 2 × km / 200 000 × 1000 ms.

| Tallinnast | km | RTT alampiir ms |
|---|---:|---:|
| Gävle | 440 | 4,4 |
| Amsterdam | 1460 | 14,6 |
| Dublin | 2000 | 20,0 |
| Virginia | 7240 | 72,4 |
| Singapur | 9270 | 92,7 |

Kaablid ja võrguseadmed lisavad aega. Näite EL-i asukohanõue jätab alles kolm esimest, ilma piiranguta kõik viis. Kontrollida tuleb ka varukoopiaid, logisid ja lepinguid.

## Järelkontroll Teamsi materjalidega

Pärast Teamsi materjalide saamist kasutasin piirkondade päris lähteandmeid ja kaheksat vastutuskihti. Algne check-models.js andis 28/29: ühe piirkonna rikke kirjelduse sõnastuskontroll jäi punaseks. Kohalik edasi-tagasi käik oli 1,32 ms.

Täpsustus loengust: sama piirkonna kättesaadavustsoonid vähendavad ühe hoone rikke mõju. Kui terve piirkond kaob, peab varukoopia paiknema teises piirkonnas ja taastamisplaan peab olema läbi proovitud. Õppejõu sõnastuskontroll jäi ka pärast seda täpsustust tulemusele 28/29.
