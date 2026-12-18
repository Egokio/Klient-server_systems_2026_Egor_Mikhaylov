# 2. WebSocket

Arhiivis olid ainult slaidid. Tegin ise õppenäite ja kontrollid.

Kontrollin istungit ühenduse loomisel. URL võib jääda logisse, seetõttu hoian märgist kaitstud küpsises. Pärast käepigistust pole igal teatel HTTP päiseid. Server peab enne ruumi lubamist kontrollima ka kasutaja õigust.

Testis sai A liige ainult A teate. Suletud ühendusele midagi ei läinud ja tühi ruum kadus. Kasutasin ühenduse asemel EventEmitterit. Esimesele pingile vastasin pongiga. Teise vastus jäi ära ja järgmisel kontrollil ühendus suleti.

| Kood | Põhjus | Uus katse |
|---|---|---|
| 1000 | tavaline lõpp | ei |
| 1006 | ühendus kadus | jah |
| 4401 | puudub istung | alles pärast sisselogimist |
| 4429 | ülekoormus | vähemalt 5 s pärast |
| 4503 | server seiskub | algul kohe |

Testis valisin juhuslikuks lisaks 0. Sain 500, 1000 ja 2000 ms ning pärast õnnestumist jälle 500 ms. Tavaliselt lisandub 0 kuni 249 ms, et kõik kliendid ei tuleks samal ajal.
