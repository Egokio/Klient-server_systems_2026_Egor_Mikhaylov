# 1. Reaalaja teated

Käivitasin Teamsi L08 materjalidest mõõteriista. Kõik neli ajutist serverit kuulasid ainult aadressil 127.0.0.1. Iga katseaken kestis 3 sekundit, seisu muudeti kuus korda ja polling küsis iga 250 ms tagant.

| Viis | Päringuid | Baite | Teateid | Viivitus (ms) |
|---|---:|---:|---:|---:|
| Polling | 14 | 5236 | 6 | 189 |
| Long polling | 7 | 2413 | 6 | 1 |
| SSE | 1 | 623 | 6 | 1 |
| WebSocket | 1 | 558 | 6 | 0 |

Polling kasutas umbes 8,4 korda rohkem baite kui SSE. Keskmine viivitus oli selles katses 189 ms, SSE-l 1 ms. WebSocket kasutas 65 baiti vähem kui SSE. Null millisekundit on tööriista ümardatud tulemus, mitte vastuse saabumine ilma viivituseta. Teise ajastuse ja teatepikkusega võivad arvud muutuda.

| Viis | Suund | Ühendused ühe kliendi kohta | Taasühendus | Puhverserver | Vahemälu |
|---|---|---|---|---|---|
| Polling | klient küsib | korduvad päringud, TCP võib korduda | järgmine päring | tavaline HTTP | GET ja ETag |
| Long polling | server vastab muutusel | üks ootel, siis uus | klient küsib uuesti | võib aeguda | ei |
| SSE | server saadab | üks voog | EventSource ise | puhver välja | ei |
| WebSocket | mõlemad | üks püsiv | klient korraldab | vajab Upgrade tuge | ei |

Harva muutuva kava jaoks valin pollingu. Kui voog ei tööta, sobib ostu kinnituse ootamiseks long polling. Vabade kohtade arvu saadan SSE-ga, sest andmed liiguvad ühes suunas. Vestlus vajab mõlemat suunda ja sobib WebSocketile.

Node võib päiseid esimese kirjutuseni hoida. Esimene retry: 3000 saadab need kohe välja ja annab EventSource'ile uue katse aja. Nii taastab brauser pärast võrgu katkemist ühenduse ise. Vahele jäänud seisu tuleb siiski kontrollida.
