# Veebikomponent ja moodulid

Avasin Chrome'is kohaliku serveri kaudu lehe kaart.html. Tegin failid card-template.js ja seatmap.js ise, sest arhiivis puudus kaust materials.

## Käivitumise järjekord

Minu katses oli järjekord async → defer → module. async käivitub kohe, kui fail on laaditud, seega võib tema koht muutuda. defer ootab HTML-i lugemise lõpuni. Mitu defer-skripti käivituvad lehel antud järjekorras.

Tavaline moodul ootab samuti HTML-i lugemise lõpuni. Import map seob lühikesed nimed failidega. Sama moodul käivitub ühe lehe laadimisel ainult üks kord. Moodulis kehtib range režiim. Deklareerimata muutujale väärtuse andmine tekitas vea ReferenceError.

## Pealkirjade värvid

| Pealkiri | getComputedStyle abil saadud värv |
| --- | --- |
| Lehe h3 | rgb(255, 0, 0) |
| Kaardi h3 | rgb(0, 0, 0) |

Lehe h3 reegel ei ulatu Shadow DOM-i. Kaart saab siiski pärida näiteks kirjatüübi. :host tähistab komponenti ennast. Leht saab muuta nupu välimust valijaga ::part(button).

## Kaardi katse

Konstruktor kopeerib malli Shadow DOM-i. Kui muutsin vabade kohtade arvu üheksalt nullile, muutus nupp passiivseks ja näitas teksti „Välja müüdud“. Üheksa koha taastamisel sai nuppu jälle vajutada.

Eemaldasin kaardi ja lisasin selle uuesti. Eemaldamisel võetakse kuulaja maha ja lisamisel pannakse tagasi. Ühe klõpsu järel nägin „Kontsert · sündmusi 1“. Sündmus vali-pilet jõuab läbi Shadow DOM-i piiri (composed) ja liigub üles dokumendini (bubbles).

Enne klõpsu polnud Networki loendis faili seatmap.js. Nupule „Vaata saali“ vajutades laadis import() selle faili (200 OK) ja lehele ilmus saaliplaan.
