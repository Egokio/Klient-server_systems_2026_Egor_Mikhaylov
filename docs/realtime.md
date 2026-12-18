# 1. Reaalaja teated

Arhiivis olid ainult slaidid. Tegin ise õppenäite ja kontrollid.

Käivitasin Windowsis npm.cmd ci ja node server/realtime-tool.js. Iga katse kestis 3 sekundit. Muutsin seisu kuus korda, esimest korda 100 ms järel ja edasi iga 500 ms. Polling küsis iga 250 ms. Liitsin serveri soklite loetud ja kirjutatud baidid enne sulgemist. Viivitus on kuue teate keskmine samas arvutis.

| Viis | Päringuid | Baite | Teateid | Viivitus (ms) |
|---|---:|---:|---:|---:|
| Polling | 12 | 2256 | 6 | 198,401 |
| Long polling | 7 | 1193 | 6 | 0,395 |
| SSE | 1 | 331 | 6 | 0,333 |
| WebSocket | 1 | 371 | 6 | 0,429 |

Polling kasutas 2256 / 331 ehk 6,82 korda rohkem baite. Viivitus oli 198,401 / 0,333 ehk umbes 596 korda suurem. Klient ootab järgmise küsimiseni. Suhe sõltub ajastusest. SSE kasutas 40 baiti vähem kui WebSocket. Kuue lühikese teate korral mõjutas tulemust WebSocketi ühenduse loomise päiste maht. Pikema voo korral aitavad WebSocketi väikesed kaadrid.

| Viis | Suund | Ühendused ühe kliendi kohta | Taasühendus | Puhverserver | Vahemälu |
|---|---|---|---|---|---|
| Polling | klient küsib | korduvad päringud, TCP võib korduda | järgmine päring | tavaline HTTP | GET ja ETag |
| Long polling | server vastab muutusel | üks ootel, siis uus | klient küsib uuesti | võib aeguda | ei |
| SSE | server saadab | üks voog | EventSource ise | puhver välja | ei |
| WebSocket | mõlemad | üks püsiv | klient korraldab | vajab Upgrade tuge | ei |

Harva muutuva kava jaoks valin pollingu. Kui voog ei tööta, sobib ostu kinnituse ootamiseks long polling. Vabade kohtade arvu saadan SSE-ga, sest andmed liiguvad ühes suunas. Vestlus vajab mõlemat suunda ja sobib WebSocketile.

Node võib päiseid esimese kirjutuseni hoida. Esimene retry: 3000 saadab need kohe välja ja annab EventSource'ile uue katse aja. Nii taastab brauser pärast võrgu katkemist ühenduse ise. Vahele jäänud seisu tuleb siiski kontrollida.
