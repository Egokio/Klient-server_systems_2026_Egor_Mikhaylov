# Firestore kohalik katse

Kasutasin [emulaatorit](https://firebase.google.com/docs/emulator-suite/connect_firestore) ja Admin SDK-d. Sündmus oli eraldi dokument. Selle lugemisel ei tulnud kaasa 12 kohta, sest iga koht on oma dokument alamkollektsioonis seats. Tean esimese koha teed A01 järgi ja saan seda otse uuendada. set loob dokumendi, update vajab olemasolevat dokumenti.

Kohe tuli 12 vaba kohta ja 12 added teadet. Pärast A01 müüki jäi 11 vaba kohta ning tuli üks removed. Koht jäi baasi, kuid ei sobinud enam filtriga. Kontrollisin tulemust ka collectionGroup päringuga ja sulgesin kuulaja.

Hind üle 10 ja kuupäeva järgi järjestamine andis 10. ja 20. jaanuari (hinnad 25 ja 15). Üks mõõtmine oli 13,47 ms. Kahe [võrratusega](https://firebase.google.com/docs/firestore/query-data/multiple-range-fields) jäi pärast 15. jaanuari üks tulemus. Katse tunnus run oli võrdusfilter. Esimese päringu indeksiplaan on run, startsAt, price. Emulaator lubas päringu liitindeksit loomata. Pilves võib puuduv indeks päringu peatada. Pilve ega kliendi õigusi ei testinud.

| Küsimus | WebSocket | Firestore |
|---|---|---|
| Kes hoiab ühendust? | Klient ja oma server | SDK ja teenus |
| Kes teab ühendatuid? | Server peab nimekirja | Teenus, kohalolu tuleb eraldi teha |
| Mis juhtub katkestusel? | Taastan ühenduse ja küsin seisu | SDK taastab kuulamise |
| Mille eest maksan? | Server ja liiklus | Lugemised, kirjutused, maht ja liiklus |
| Kus on piir? | Serveri ressursid | 1 MiB dokument, indeksid ja kvoodid |

## Algmaterjaliga korduskontroll

Koha tee tuletub reast ja numbrist: events/s1/seats/r3n4. Liitindeksis tulevad kõigepealt võrdsused, siis võrratused ja seejärel järjestus; korduvad väljad eemaldan. Kuulaja tagastab vabade kohtade arvu ja muutuste liigid. Kohalikus Firestore emulaatoris kontrollisin, et 3 × 4 koha loomisel on esimene teade 12 added, ühe koha müümisel jääb 11 ning r1n1 muutus on removed. Tootmiskeskkonda ei kasutanud.
