# Ex5. Piletite otsing ja järjekord

C16 ja L16 slaidide põhjal tegin oma kohaliku näite. Arhiivis ei olnud materials-faile ega õpetaja teste. Kasutasin ainult näidisandmeid.

MySQL ja Docker polnud käsureal saadaval. Kasutasin SQLite’i mälus. Lisasin 50 000 piletit ja otsisin sama parameetriga päringu abil 20 erinevat koodi mõlemas variandis. Iga kord sain ühe pileti hinna. Mõõtsin 20 otsingu koguaega ja jagasin selle 20-ga.

| Võrdlus | Ilma indeksita | Indeksiga |
|---|---|---|
| Tabeli ridu | 50 000 | 50 000 |
| Tingimus | code = ? | code = ? |
| Plaan | SCAN ticket | SEARCH ticket USING INDEX ticket_code |
| Keskmine ms | 0,725 | 0,006 |
| Tulemusi otsingu kohta | 1 | 1 |
| Kirjutamine | tabel | tabel ja indeks |

EXPLAIN QUERY PLAN näitas juurdepääsuviisi. SQLite ei andnud selles väljundis läbivaadatud ridade arvu. Üks tulemus ei tähenda üht loetud rida. MySQL-i EXPLAIN ega serveri koormust ei mõõtnud. Indeks tasub ära sageli kasutatava valikulise filtri puhul. Harva otsitaval väljal võib lisakulu olla suurem kui võit.

## Kuus tööd

Iga töö ootas 200 ms ja tegi seejärel kohaliku päringu. Kahe korraga töötava ülesande puhul kulus 605,157 ms ja kuue puhul 201,781 ms. See on järjekorra mudel ühe SQLite’i ühendusega. Kahe töökoha korral ootab kuues töö arvutuse järgi 400 ms. Suurem kogum ei kiirenda üksikut päringut ja võib andmebaasi üle koormata.

Slaidi näidisandmetes olid 50, 100 ja 200 kasutaja p95 ajad 61, 190 ja 940 ms. Valisin piiriks 150 ms. Esimene ületus oli 100 kasutaja juures. Neid kasutajaid ma ei käivitanud. Kui ooteaeg on 200 ms, päring 5 ms ja rakendus 1 ms, uurin esmalt järjekorda. Kümne rea eraldi laadimisel tuleb 11 päringut, sobiva liitmisega üks. Sama koodi kordamisel võib mõõta ainult vahemälu.

[Node’i SQLite](https://nodejs.org/api/sqlite.html)

## Järelkontroll Teamsi materjalidega

Kohandasin mooduli Teamsi kontrolli liidesega ja läbisin uue liidesega kohalikud SQLite testid. Õpetaja materials/check-load.js jäi käivitamata: eraldi C09 MySQL konteiner pordil 3309 ei olnud saadaval. SQLite mõõtmised ei ole MySQL mõõtmised.
