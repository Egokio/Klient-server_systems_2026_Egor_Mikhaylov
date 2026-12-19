# 6. Protsessimudel

Teamsi originaalriistaga oli p95 põhilõimes 2,8 ms / 44,6 ms ja eraldi lõimes 1,3 ms / 2,1 ms (vaikne / koormusega).

Käivitasin node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON server/load-tool.js. Mõõtja töötas kohalikust HTTP-serverist eraldi. Raske töö tegi viis miljonit Math.sqrt arvutust. Korraga oli kuni üks raske ja üks kerge päring. Mõlemad mõõteperioodid kestsid kaks sekundit. Enne mõõtmist tegin proovipäringuid, et ühenduse loomine ja koodi esimene käivitus tulemust vähem mõjutaksid.

| Server | Vaikne p95 | Koormusega p95 | Suhe | Raskeid töid |
| --- | ---: | ---: | ---: | ---: |
| Arvutus serveri põhilõimes | 1,129 ms | 7,780 ms | 6,89 × | 271 |
| Eraldi worker_threads | 0,815 ms | 1,270 ms | 1,56 × | 51 |

Kergeid vastuseid oli esimeses katses 129 ja 143, teises 129 ja 171. p95 on aeg, mille jooksul jõudis kohale vähemalt 95% vastustest. See on ühe jooksu tulemus.

Uue lõime loomine iga raske töö jaoks kulutas aega. Seepärast jõudis teine server teha vähem raskeid töid, kuid vastas kergele päringule kiiremini. Piiratud kogum võimaldab loodud lõime uuesti kasutada.

| Mudel | Kus kasutaksin | Põhjus |
| --- | --- | --- |
| Üks protsess | Sündmuste nimekiri ja ostu lugemine | Enamik aega kulub andmete ootamisele. |
| cluster | Suure müügi mitu HTTP-protsessi | Jagab koormust tuumade vahel. Kohad peavad olema ühises andmebaasis ja ost tehingus. |
| worker_threads | Pileti PDF ja keeruline müügiaruanne | Arvutus ei hoia serveri sündmuste tsüklit kinni. |

Suure CSV edastamiseks piisab voost. Eraldi arvutuslõime on vaja siis, kui töötlemine ise on raske.
