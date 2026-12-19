# Kolm andmebaasi

| Küsimus | SQL (C09) | MongoDB | Firestore |
|---|---|---|---|
| Mis hoiab andmeid? | Tabel | BSON-dokument | Dokument ja alamkollektsioon |
| Kuidas ühendada? | JOIN | $lookup | Viide või koopia |
| Kuidas koondada? | GROUP BY | $group | count, sum, average |
| Kes kontrollib kuju? | Baasi piirangud | Valikuline skeem | Kliendi reeglid ja serverikood |
| Kuidas jälgida saali? | Oma server | Change stream serveris | Kliendi kuulaja |
| Kui lai on tehing? | Seotud read tehingumootoris | Mitu dokumenti replikakomplektis | Mitu dokumenti, päring kuni 10 MiB |
| Kuidas otsida nime? | LIKE | Eesliide või regex | Eesliite vahemik, täistekst eraldi |
| Mida valin? | Piletimüük | Muutlik sündmuse kirjeldus | Saalivaade |

Proovisin kõiki kuut C09 meetodit. Lisamine, lugemine, nimeotsinguga loendus, hinna muutmine, loend ja kustutamine töötasid. Chrome näitas kohaliku GET /events vastuses sündmust C10 proov, hinda 12 ning saali Proovisaal. Väljundis polnud _id välja. SQL ühendab saali päringus. MongoDB näites kopeerin nime kirjutamisel, seega nime muutudes tuleb uuendada ka koopiad.

Teenuse kood võib jääda samaks. Lukk või tingimuslik kirjutamine kuulub repositooriumi, sest ainult seal on teada baasi võimalused. Müügil on üks algallikas SQL-is. Saalivaade võib saada sealt ühesuunalisi uuendusi. Kahe kirjutatava algallika korral võib sama koht saada erineva oleku.

Ülemineku plaan on varukoopia, koopia teisendus, tulemuste võrdlus, ümberlülitus tagasiteega ja lõpuks vana baasi kustutamine. Enne viimast sammu hoian vanad andmed taastamiseks alles. Tegelikku üleviimist ei teinud.

## Katse kordamine

Kasutasin Node.js 26 ja npm ci. Vaja on eraldi kohalikke MongoDB 8 protsesse (rs0 algatatud pordil 27019 ja üksik server pordil 27020) ning Firestore emulaatorit pordil 18081 projektiga demo-piletikassa-c10. Kõik kuulavad ainult aadressil 127.0.0.1. Kasuta tühje ajutisi andmekatalooge. Iga jooks lisab uusi prooviandmeid.

PowerShellis sea $env:C10_TEST='yes' ja käivita node --test test/c10.test.js. Ilma selle valikuta töötab ainult suuruse test. Brauserikatseks käivita node nosql/choice.js ja ava http://127.0.0.1:31010/events. C09 põhiserver jääb eraldi.

## Algmaterjaliga korduskontroll

C10 kontrollmaterjal nõuab MongoDB adapteri väljades starts_at ja seat_count, kuigi C09 repositooriumi kontrollis on domeeniväljad startsAt ja seatCount. Seepärast kasutasin siin C10 kontrolli väljakujusid ning kuut sama meetodinime. MongoDB välju _id ja seatCount väljundisse ei anta. Kontrollisin kuut meetodit eraldi kohalikus ajutises MongoDB-s ning kontrollisin valikukriteeriume ja hübriidi reeglit oma testiga. Varasem Chrome'i kontroll toimus enne seda adapteri muudatust.
