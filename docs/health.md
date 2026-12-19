# Ex1. Elusolek ja valmisolek

C16 ja L16 slaidide põhjal tegin oma kohaliku näite. Arhiivis ei olnud materials-faile ega õpetaja teste. Kasutasin ainult näidisandmeid.

Käivitasin Windowsis Node.js 26.15.0 käsuga node --test --test-timeout=15000 test/c16.test.js. Kõik katsed kasutavad aadressi 127.0.0.1 ja ajutist porti. Käsitsi vaatamiseks käivita node runtime/app.js ja ava http://127.0.0.1:31616/health/ready. Peatamiseks vajuta Ctrl+C.

| Andmebaasi mudel | Piir ms | /health/alive kood ja ms | /health/ready kood ja ms | Koormusjaoturi otsus |
|---|---:|---|---|---|
| Terve | puudub | 200 · 41,201 | 200 · 3,908 | võta liiklust |
| Keeldub | puudub | 200 · 2,074 | 503 · 2,360 | peata liiklus |
| Vaikib | puudub | 200 · 2,027 | 1500 ms jooksul vastust ei tulnud | oota kliendi piirini |
| Terve | 400 | 200 · 2,122 | 200 · 3,488 | võta liiklust |
| Keeldub | 400 | 200 · 1,371 | 503 · 1,391 | peata liiklus |
| Vaikib | 400 | 200 · 0,857 | 503 · 407,598 | peata liiklus |

Igas lahtris on üks katse. Vaikimist matkisin 1650 ms pausiga. Piiri korral oli vastuses db väärtus broken. Piir käib iga sõltuvuse kohta eraldi, et teaksin, kes ei vasta. Piir lõpetab ootamise, taustatöö võib edasi kesta. Pärast taastumist sai valmisoleku päring jälle 200. Elusoleku kontroll ei küsi andmebaasilt midagi. Nii ei teki tarbetuid taaskäivitusi.

Logija väljastab JSON-rea ainult väljadega time, level, requestId, status ja ms. Päringu juhuslik tunnus seob vastuse logiga. Kasutaja tunnust pole selles näites vaja. Ka pesastatud e-post, kaardiandmed ja päised jäid välja. Info tasemel andsid debug ja info kokku ühe rea. Avalikus rakenduses tuleb arvestada koormuse, privaatsuse, seire, tõrgete ja taastamisega.

## Järelkontroll Teamsi materjalidega

Teamsi algsed materjalid leidsin hiljem. Käivitasin õpetaja faili materials/check-log.js muutmata kujul koos kaasas antud runtime/health.js failiga: 24 kontrolli läbisid. Vaikiv sõltuvus andis piiriga 503 ja 402 ms; piirita ei tulnud 1500 ms jooksul vastust. Logis eemaldati ka pesastatud tundlikud väljad.
