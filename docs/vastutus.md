# Ülesanne 3 - Vastutuse jaotus

## Klassifikatsioon

| # | Rakenduse osa | Klient | Server | Põhjendus |
|---:|---|:---:|:---:|---|
| 1 | Sündmuste nimekirja kuvamine | X | X | Server saadab sündmuste andmed ja klient kuvab need. |
| 2 | Kuupäevavälja vorming | X |  | Klient näitab kuupäeva kasutajale sobivas vormis. |
| 3 | „Vabu kohti vähemalt” filtri rakendamine | X | X | Klient võib tulemusi kuvada ja filtreerida, server peab päringu samuti kontrollima. |
| 4 | Kontroll, kas väli on täitmata | X | X | Klient annab kiire teate, server kontrollib andmeid uuesti. |
| 5 | Kontroll, kas sündmus on välja müüdud |  | X | Server teab tegelikku vabade kohtade arvu. |
| 6 | Kontroll, kas kasutaja on sisse logitud | X | X | Klient näitab sisselogimise olekut, server kontrollib kasutajat. |
| 7 | Kontroll, kas kasutaja on selle sündmuse korraldaja |  | X | Server kontrollib kasutaja õigusi. |
| 8 | Ootejärjekorra koha arvutamine |  | X | Server hoiab kõigi kasutajate ühist järjekorda. |
| 9 | Saaliplaani kohtade genereerimine ridade ja numbrite kaupa |  | X | Server loob ametliku kohtade nimekirja. |
| 10 | Müügiaruande arvutamine |  | X | Aruanne peab kasutama kõiki õigeid müügiandmeid. |
| 11 | Tulemuste sortimine juba laaditud tabelis | X |  | Klient saab juba saadud tulemusi ekraanil sortida. |
| 12 | Andmebaasi parool |  | X | Parool peab jääma serverisse ega tohi jõuda kasutaja brauserisse. |

## Kolm asja, mis ei tohi kunagi kliendile jõuda

1. **Andmebaasi parool** - selle abil saaks võõras inimene andmebaasile ligi.
2. **Salajane API-võti** - selle abil saaks keegi kasutada meie teenust ilma loata.
3. **Serveri privaatvõti** - seda saab kasutada serveri identiteedi või allkirjade võltsimiseks.

## Kolm rünnakut, kui kontroll toimub ainult kliendis

| Rünnak | Kuidas see toimub | Miks serveripoolne kontroll aitab |
|---|---|---|
| Hinna muutmine | Kasutaja muudab brauseris pileti hinda. | Server arvutab õige hinna ise. |
| Õiguste kontrollist möödahiilimine | Kasutaja muudab lehte ja avab peidetud nupu või saadab päringu otse. | Server kontrollib iga päringu puhul kasutaja õigusi. |
| Topeltost | Kasutaja saadab mitu ostupäringut sama koha kohta. | Server kontrollib andmebaasist, kas koht on veel vaba. |
