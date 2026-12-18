# 5. Sõltuvused, logi ja koodi ülevaatus

Tegin slaidide järgi oma kaitsekontrollid. Õppejõu algfaile arhiivis ei olnud.

Käivitasin projekti juures npm.cmd audit --json ja andsin vastuse funktsioonile readAudit. Kokku oli 81 sõltuvust, teadaolevaid nõrkusi 0 ja raskeid või kriitilisi 0. See tulemus käib kontrolli hetke kohta. Enne lisasid paigaldus 79 paketti. IP-teegi lisamisel tuli juurde üks. TypeScripti ja Node'i tüüpide koos lisamisel tuli juurde veel üks ning muutus kaks paketti.

Lukustusfail hoiab versioonid korduvaks paigalduseks alles. Kasutasin npm.cmd ci --ignore-scripts. Paigaldusskript võib töötada kasutaja õigustes. Raske või kriitiline leid peatab ehituse. Väiksemat hoiatust tuleb hinnata eraldi, sest iga hoiatus ei puuduta kasutatavat funktsiooni.

| AI-koodi koht | Kontroll |
|---|---|
| SQL | väärtused on eraldi |
| HTML | tekst jääb tekstiks |
| Õigused | kontrollin omanikku |
| Vorm | kontrollin skeemi ja sessiooni |
| Logi | luban ainult vajalikke välju |
| Pakett | kontrollin nime, päritolu ja sõltuvusi |

Muster annab ülevaatuse koha. Otsuse teen pärast koodi lugemist. Piirasin /api/me väljundit, et uued kasutajaväljad ei lisanduks vastusesse automaatselt. Logi testis jäi kasutajast alles ainult arvuline id. Ka id võib olla isikuandmed. Päris andmeid, võtmeid ja logisid ei lisanud.
