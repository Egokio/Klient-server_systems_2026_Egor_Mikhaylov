# 6. Testimine ja kvaliteet

Tegin slaidide järgi oma kaitsekontrollid. Õppejõu algfaile arhiivis ei olnud.

Käivitasin node --test test/c12.test.js. Kõik kaheksa testi läbisid kontrolli. Kohalik tsc -p jsconfig.json kontrollis seitset uut C12 JavaScripti moodulit, väljastas 0 viga ja ei loonud ehitusfaile. Linter otsib koodist probleeme, vormindaja ühtlustab paigutuse.

| Kontroll | Mida näitab | Mida ei näita |
|---|---|---|
| Ühik | ühe funktsiooni tulemus | kogu vormi käitumine |
| Integratsioon | serveri päring ja vastus | kasutaja vaade |
| Brauser | salvestamine ja lehe värskendamine | kõik võimalikud sisendid |
| Katvus | milline rida käivitati | kas tulemust kontrolliti |
| Muutuse märkamine | kas oodatud tulemus eristub | kõikide vigade puudumine |

Kommentaari testis sobisid 1 ja 100 märki. 101 märki ja vale tüüp ei sobinud. Funktsioon proof eristas kolme ette antud olukorda. Kontroll märkas muutust, ei märganud seda või ei töötanud juba enne. Need olid näidisotsused. Rakendusse ei lisanud tahtlikke vigu.

Slaidide järgi säilitan ostu kirjet 7 aastat, sessioonilogi 90 päeva, veebiserveri logi 30 päeva ja turvaintsidendi logi ühe aasta. Testisin veebiserveri logi vahetult enne tähtaega ja tähtajal. expired annab otsuse, andmeid ise ei kustuta. Kui vaja on ainult tunnust, jätan e-posti kogumata. Siis pole seda võimalik logist kaotada.

## Järelkontroll Teamsi ülesandega

Eraldi test/c12-quality.test.js läbis kolm kontrolli: tavalise sisendi piirid, kolme tulemusega aritmeetilise muutuse katse ja kõigi nelja säilitustähtaja piir. Muudetud oli ainult näidisfunktsioon, mitte rakenduse turvalisus. Tüübikontroll tsc -p jsconfig.json läbis taas veata.
