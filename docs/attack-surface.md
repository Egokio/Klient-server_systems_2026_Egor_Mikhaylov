# 1. Sisendi kontroll

Tegin slaidide järgi oma kaitsekontrollid. Õppejõu algfaile arhiivis ei olnud.

Vaatasin üle db/repo.js ja db/conn.js. Päringu väärtused lähevad execute meetodile eraldi. buildOrderBy valib nime tabelist. Kontrollisin oma näites, et Kevadkontsert jäi parameetriks ja price valis õige veeru. Aasta pole lubatud sortimisväli.

| Koht | Kes loeb | Kaitse |
|---|---|---|
| Otsing | SQL | väärtus parameetrina |
| Sortimine | SQL | veerg kinnisest loendist |
| Kommentaar | HTML | tekstina väljastamine |
| Link | URL-i parser | kontrollin protokolli |
| Väline programm | käsukest | eelistan teegi funktsiooni |
| Failinimi | failisüsteem | server loob ise nime |

Baas võib sisaldada varem vormist saadud teksti. Samuti vajavad kontrolli päised, küpsised ja failid. Veeru nimi määrab päringu kuju, seepärast ei saa seda siduda väärtusena. execFile annab argumendid otse programmile, kui kest on välja lülitatud. needsShell märgib ülevaatuseks ebatavalise teksti ega anna käivitusluba. Käske, süstimist ja kontrollist möödumist ei katsetanud.
