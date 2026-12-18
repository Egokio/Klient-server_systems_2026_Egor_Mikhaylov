# 3. Failid

Arhiivis olid ainult slaidid. Tegin ise õppenäite ja kontrollid.

Käivitasin node server/files.js. Saatsin curliga POST /upload päringus enda tehtud ühe piksli PNG. Sain 201. Chrome näitas aadressil http://127.0.0.1:3008/ tüüpi image/png ja 68 baiti. Link avas vastuse Unauthorized. GET /file andis 401 ja Cache-Control väärtuse private, no-store.

| Kontroll | Mida vaatan |
|---|---|
| Content-Type | klient ütleb tüübi, sellest üksi ei piisa |
| Laiend | nimi peab sobima sama tüübiga |
| Sisu | PNG algab 89504e470d0a1a0a, JPEG ffd8ff, PDF 255044462d, WebP vajab nii RIFF kui WEBP märki |

Kõik kolm peavad sobima. Allkiri üksi ei tõesta kogu faili ohutust. Piir on 1 MiB. Salvestusnimi on UUID ja lubatud laiend. Algne nimi jääb eraldi Content-Disposition jaoks. Katsetasin ainult ohutut pilti ja kontrollisin funktsioonis ka tüübivea tagasilükkamist.

Õppeserver hoiab viimast faili mälus. Sisselogimist ei ole. Asendasin mayRead omaniku kontrolliga. Funktsiooni testis sai teine kasutaja 403, omanik 200 ja avaliku faili lugeja 200. Kaitstud faili ei tohi ühises vahemälus hoida.

| Hoidla | Jagan serverite vahel | Varundus | Kes saadab faili |
|---|---|---|---|
| Kohalik ketas | ei | eraldi koopia | server |
| Andmebaas | jah | koos tabelitega | server |
| Objektihoidla | jah | versioonid ja koopia | hoidla ise |

Väike tehinguga seotud fail võib olla andmebaasis. Plakatite jaoks valin objektihoidla, sest allalaadimine ei koorma rakendust ja iga server näeb sama faili.
