# Ex2. Vastuseajad ja veateated

C16 ja L16 slaidide põhjal tegin oma kohaliku näite. Arhiivis ei olnud materials-faile ega õpetaja teste. Kasutasin ainult näidisandmeid.

Tegin 100 päringut ükshaaval kohalikule /events teele. Iga 25. päring ootas lisaks 120 ms. Mõõtsin kliendis aja päringu algusest JSON-i lugemise lõpuni.

| Valim | Keskmine ms | p50 | p95 | p99 |
|---|---:|---:|---:|---:|
| 100 mõõtmist | 5,998 | 0,728 | 2,092 | 135,089 |
| 9 × 1 ms ja 1 × 121 ms, arvutus | 13 | 1 | 121 | 121 |

Sorteerisin ajad ja ümardasin järjekorranumbri üles. Nelja aeglase päringu korral on p95 veel kiire. Keskmine ei näita, kui kaua aeglasem kasutaja ootab. Väikeses valimis mõjutab üks päring tulemust palju.

/metrics andis enne enda lõpetamist 100 päringut. See on kohalik JSON. Server mõõdab vastuse lõpetamiseni. Sagedus ja vigade osakaal käivad käivitamisest saadik, kestus viimase kuni 1000 päringu kohta. Küllastust käsitlen Ex5-s. Näite hoiatus nõuab vähemalt 20 päringut ja vähemalt 10% vigu. 12 viga sajast andsid hoiatuse, kolm kolmest ei andnud.

| Võrdlus | Logi | Vearaport |
|---|---|---|
| Ühik | päring | vigade rühm |
| Tunnus | requestId | sõrmejälg |
| Aeg | üks hetk | kordused |
| Sisu | kestus ja kood | rühma räsi ja kood |
| Piir | logitase | kolm teadet rühma kohta |
| Eesmärk | leia üks juhtum | märka korduvat viga |

Asendasin muutuvad numbrid ja pikad tunnused enne räsi arvutamist. 100 erineva tunnusega sama viga ja üks teine viga andsid 2 rühma ning 4 teadet mälus. E-posti ei lisanud. Väliseid teavitusi ei saatnud.

## Järelkontroll Teamsi materjalidega

Teamsi algsete materjalidega läbis materials/check-metrics.js 27 kontrolli. Saja kohaliku päringu keskmine oli 6 ms, p50 1 ms, p95 4 ms ja p99 132 ms. Veamäär 4%. 101 teadet andsid kaks rühma ja neli väljaminevat näidisteadet mälus.
