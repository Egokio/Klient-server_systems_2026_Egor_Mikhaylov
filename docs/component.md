# Veebikomponent ja moodulid

Avasin Chrome'is kohaliku serveri kaudu `kaart.html`. Korduskatses laadis leht Teamsi originaalmalli `card-template.js` ja hiljem originaalmooduli `seatmap.js`. Originaale hoidlasse ei kopeeritud. Komponent toetab malli nimega pesasid `name` ja `time`, vabade kohtade arvu ja väljamüüdud olekut.

## Käivitumise järjekord

Katses oli järjekord async → defer → module. Async käivitub, kui fail on valmis, seega võib tema koht muutuda. Defer ootab HTML-i lugemise lõpuni ja järgib teiste defer-skriptide suhtes lehe järjekorda. Tavaline moodul ootab HTML-i lugemise lõpuni.

Import map seob paljad nimed failidega. Sama moodul käivitub ühe lehe laadimisel ainult üks kord. Deklareerimata muutujale väärtuse andmine moodulis tekitas ReferenceErrori, sest moodulis kehtib range režiim.

## Pealkirjade värvid

| Pealkiri | getComputedStyle abil saadud värv |
|---|---|
| Lehe h3 | rgb(255, 0, 0) |
| Kaardi h3 | rgb(0, 0, 0) |

Lehe punase h3 reegel ei ulatu varjus-DOM-i. Kaart saab siiski pärida musta värvi ja kirjatüübi. `:host` tähistab komponenti ennast. Leht saab muuta nupu välimust valijaga `::part(button)`.

## Kaardi ja mooduli katse

Konstruktor kloonib malli varjus-DOM-i. Kui muutsin vabade kohtade arvu üheksalt nullile, ilmus kaardile atribuut `sold-out` ja nupp muutus passiivseks. Üheksa koha taastamisel sai nuppu jälle vajutada.

Eemaldasin kaardi ja lisasin selle uuesti. Klõpsu järel tuli dokumendis täpselt üks `vali-pilet` sündmus. `composed` laseb sündmuse varjus-DOM-i piirist läbi, `bubbles` viib ta vanemate kaudu dokumendini.

Enne klõpsu polnud `seatmap.js` laaditud. Nupu „Vali kohad” vajutamisel laadis `await import(...)` mooduli üks kord ja lehele tekkis 12 × 18 ehk 216 näidiskohta. `drawSeatmap` sai kaasa sündmuse ID.
