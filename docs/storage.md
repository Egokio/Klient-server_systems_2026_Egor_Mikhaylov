# Mustand

Fail storage-extra.js on oma õppeversioon. Võti on piletikassa:draft ja versioon 2. Hoian ainult sündmust ja piletite arvu. Kontaktandmeid ja sisselogimise tunnust ei salvesta. Pärast 250 ms pausi salvestasin kaks piletit. Chrome'i lehe värskendamisel nägin „Valik taastatud.” ja arvu 2. Seejärel kustutasin mustandi.

## Katsed lehel hoidla.html

| Katse | Tulemus |
|---|---|
| Võltshoidla viskas QuotaExceededError | save andis false |
| Võltshoidla viskas SecurityError | read andis null |
| Piiratud iframe ilma päritolu õiguseta | localStorage lugemine andis SecurityError |
| Vigane JSON võltshoidlas | read andis null ja järgmised katsed töötasid |
| Versioon 1 | read andis null ja vana kirje kustutati |
| Versioon 2 | sain arvu 2, pärast remove sain null |

Brauseri üldisi seadeid ei muutnud. Proovisin keelatud lugemist eraldi raamis ja sama veaga võltshoidlas.

Salvestasin objekti otse aadressil http://127.0.0.1:3003. Sain tagasi sõne [object Object]. Aadressil http://localhost:3003 oli sama võtme tulemus null. Tagasi esimesel aadressil oli sõne alles. Kustutasin katsemärgi ja sain null. Päritolu sõltub skeemist, hostist ja pordist.

| Hoidla | Kui kaua? | Kas vahelehed jagavad? |
|---|---|---|
| localStorage | kuni kustutamiseni | sama päritoluga jah |
| sessionStorage | lehe värskenduse elab üle, vahelehe sulgemisel kaob | igal vahelehel oma |
| IndexedDB | kuni kustutamiseni | sama päritoluga jah |

Väikese valiku jaoks sobib JSON ja localStorage. Suurema hulga objektide jaoks valiksin IndexedDB, sest sellega saab andmeid otsida ja lugeda asünkroonselt.
