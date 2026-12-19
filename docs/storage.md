# Mustand

Võti on `piletikassa:draft` ja versioon 2. Ostuvormi mustand hoiab ainult sündmust ja piletite arvu. Kontaktandmeid ja sisselogimise tunnust ei salvesta. Pärast 400 ms pausi salvestasin kaks piletit; Chrome'is lehte värskendades taastusid valitud sündmus ja arv 2, aga eesnimi jäi tühjaks. Nupp kustutas mustandi.

Teamsi `storage-extra.js` on eraldi abimoodul. Katsetasin originaaliga `saveLater`-i: kirjet kohe polnud, pärast viivitust oli arv 4. `readSelection()` andis algul tühja loendi; `setSelection(['1-3'])` järel lugesin sama kohavaliku tagasi sessioonihoidlast. Originaalfaili hoidlasse ei kopeeritud.

## Katsed lehel hoidla.html

| Katse | Tulemus |
|---|---|
| Võltshoidla viskas QuotaExceededError | save andis false |
| Võltshoidla viskas SecurityError | read andis null |
| Piiratud iframe ilma päritolu õiguseta | localStorage lugemine andis SecurityError |
| Vigane JSON võltshoidlas | read andis null ja järgmised katsed töötasid |
| Versioon 1 | read andis null ja vana kirje kustutati |
| Versioon 2 | sain arvu 2, pärast remove sain null |

Sama kohaliku serveri `127.0.0.1` aadressil salvestatud objektist sain tagasi sõne `[object Object]`. Sama pordi `localhost` aadressil andis sama võti nulli. Tagasi esimesel aadressil oli sõne alles; pärast kustutamist sain nulli. Päritolu sõltub skeemist, hostist ja pordist.

| Hoidla | Kui kaua? | Kas vahelehed jagavad? |
|---|---|---|
| localStorage | kuni kustutamiseni | sama päritoluga jah |
| sessionStorage | lehe värskenduse elab üle, vahelehe sulgemisel kaob | igal vahelehel oma |
| IndexedDB | kuni kustutamiseni | sama päritoluga jah |

Väike mustand mahub JSON-ina localStorage'isse. Ajutisele kohavalikule sobib sessionStorage. Suurema hulga objektide jaoks valiksin IndexedDB, sest seal saab andmeid otsida ja lugeda asünkroonselt.
