# 6. Indeksid ja EXPLAIN

Arhiivis olid ainult slaidid. Näidisandmed, abifunktsioonid ja testid tegin ise.

Tabelis oli 2001 sündmust. EXPLAIN rows on hinnang, see võib tegelikust arvust erineda. Tabelis tähendab ix indeksit ix_event_starts_at.

| Päring | type | key | rows | Extra |
|---|---|---|---:|---|
| nimi sisaldab kontsert | ALL | puudub | 2110 | Using where |
| algus pärast 1. detsembrit 2026, aja järgi | range | ix | 150 | Using where, Using index |
| hinna järgi esimesed 10 | ALL | puudub | 2110 | Using filesort |
| YEAR(starts_at) = 2026 | index | ix | 2110 | Using where, Using index |

| Tingimus | indexUsed.used | type | rows |
|---|---|---|---:|
| MONTH(starts_at) = 3 | ei | index | 2110 |
| märtsi algusest aprilli alguseni | jah | range | 187 |
| starts_at = 2026-03-01 keskööl | jah | ref | 6 |
| DATE(starts_at) = 2026-03-01 | ei | index | 2110 |
| starts_at pärast 2026-12-01 keskööd | jah | range | 150 |

Kõik näited olid aastast 2026. Märtsi jaoks kasutasin starts_at >= ? AND starts_at < ? väärtustega 2026-03-01 ja 2026-04-01. Hinnang vähenes 1923 rea võrra. Mitme aasta korral tähendab MONTH kõigi aastate märtsi. Tüüp index loeb kogu indeksi läbi. Liitindeksist on kasu, kui otsing algab vasakult.

Kõigi ridade lugemine ja mälus lõikamine võttis 13,74 ms. Baasis valimine võttis 0,87 ms. Tulemus oli sama. Kursoris on aeg ja id, seega ka sama ajaga sündmused on kindlas järjekorras. Kahel lehel oli 20 erinevat id-d.

Kolm hinnagruppi andsid sama tulemuse. SUM ja CASE koos võtsid 1,37 ms, kolm eraldi päringut 2,08 ms. Koondpäring loeb tabeli ühe korraga ja vajab ainult üht edasi-tagasi sõitu.

## Algmaterjaliga korduskontroll

Tavalise lehekülje tulemus sisaldab ridu ja filtreeritud koguarvu. Kursor koosneb algusajast ja id-st; ORDER BY kasutab mõlemat. EXPLAIN-i tõlgendus eristab otsingut, kogu indeksi läbimist, sortimist ja vahetabelit. Koond annab ühe päringuga viis välja: sündmused kokku, tulevased ja toimunud sündmused, kohtade arv ja võimalik piletitulu. Kontrollisin lepingut kahe uue kohaliku funktsionaalse testiga. Varasemad ajamõõtmised ei käi uue viieväljalise koondi kohta.
