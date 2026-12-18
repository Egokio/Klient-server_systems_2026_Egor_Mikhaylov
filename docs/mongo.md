# MongoDB päringud

Kasutasin 2000 enda tehtud sündmust ja sama nimeindeksit (hint). Mõlemad päringud leidsid 100 vastet. Suhe on vaadatud võtmete ja dokumentide summa jagatud vastuste arvuga.

| Katse | Tulemus |
|---|---|
| /^Proovisündmus 001/ | name_1, 101 võtit + 100 dokumenti, suhe 2,01 |
| /ndmus 001/ | name_1, 2000 võtit + 100 dokumenti, suhe 21 |
| Nimi puudub | 121 |
| Kuupäev sõnena | 121 |
| Negatiivne hind | 121 |
| Saali linn puudub | 121 |

Eesliide piirab otsingut. Teksti keskelt otsides käidi läbi kogu indeks. Ainult indeksi nimi ei näita töö hulka. Ilma executionStats andmeteta ei saa suhet mõõta. Testandmete lisaväljad id ja active sobisid.

MongoDB kontrollib skeemi ka teise rakenduse kirjutusel. Mongoose kontroll on selle rakenduse sees. Filtri objekt võib muuta päringu tähendust. Seepärast ehitan filtri ise, kontrollin väärtuse tüüpi ja käsitlen otsinguteksti tavalise tekstina. Süste ega ründeid ei katsetanud.
