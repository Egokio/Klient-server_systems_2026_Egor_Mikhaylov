# Koondamiskonveier

MongoDB 8.0.40 andis mõlema järjestusega sama Tartu koondi (500 sündmust). Nii $group enne $match kui ka $match enne $group vaatasid 0 dokumenti ja 500 indeksivõtit. Siin oli active rühma võtme osa ja optimeerija sai tingimust ettepoole tõsta. Panen filtri ise algusse, sest siis saab indeks kohe tööd vähendada ka ilma sellise teisenduseta.

200 pileti ja 2000 sündmuse korral näitas eraldi $lookup etapi explain ilma sündmuse id indeksita HashJoin (6 ms, 2200 dokumenti). Indeksiga oli IndexedLoopJoin (17 ms, 400 dokumenti). Vähem lugemisi ei andnud selles üksikus katses lühemat aega. Rakendus saatis ühe konveieri. Server ühendas andmed ise, iga pileti kohta uut päringut ei saadetud. Kogu koondi tulu oli mõlemal juhul 2000.

| Olukord | Valik ja põhjus |
|---|---|
| Kuu aruanne | Konveier, harv lugemine |
| Müük linnade kaupa | Konveier, rühmad muutuvad |
| Valitud perioodi tulu | Konveier, erinevad kuupäevad |
| Müüdud kohad sündmuse juures | Loendur, vajalik igal vaatamisel |
| Sündmuse vaatamised | Loendur, üks kindel arv |

Üks tulemusdokument võib olla kuni 16 MiB. Mõnel etapil on 100 MiB mälupiir ja võimalus kasutada ketast. Kursoriga loen ükshaaval. toArray hoiab kõiki tulemusi korraga rakenduse mälus.

## Algmaterjaliga korduskontroll

Kursuse algmaterjalis on linna kokkuvõtte väljadel city, eventCount ja avgPrice. Piletite loendur tuleb sündmuse päringusse seosest ja piletite massiiv ei jää vastusesse. Kontrollisin neid välju, varajase ning hilise filtri sama tulemust ja kursori loendust eraldi ajutises kohalikus MongoDB-s. Varasemad mõõtmised kasutasid esialgset õppenäidet.
