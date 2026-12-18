# Ex4. Pildid ja veebileht

Tegin slaidide põhjal oma õppenäite. Stardifaile ega õpetaja teste arhiivis ei olnud.

| Küsimus | getDownloadURL | Allkirjastatud URL |
|---|---|---|
| Kes loob? | õigusega klient küsib SDK kaudu | usaldatud server |
| Mida link sisaldab? | allalaadimismärki | allkirja |
| Kes saab lugeda? | lingi valdaja | kehtiva lingi valdaja |
| Kehtivus | kuni märk tühistatakse või fail kaob | määratud tähtajani |
| Kestuse näide | kindel lõpp puudub | 15 minutit |
| Kasutus | jagatav plakat | ajutine ligipääs |

Emulaatoris salvestasin ühe piksli PNG, lugesin algse nime metaandmetest ja kustutasin faili. Teine korraldaja ei saanud sama ürituse pilti lisada ega metaandmeid lugeda. 3 MiB puhver, lihttekst ja tüübita andmed said keelu. HTML-i ega jagatavat linki ei katsetanud. Tüüp üksi ei tõenda sisu. Enne avaldamist peab server pildi avama ja kontrollima.

Õppenäites annab kohalik Admin SDK korraldajale ühe eventId õiguse. Storage kontrollib seda märgist. Otse Firestore’ist seost ei loeta. Omaniku vahetumisel võib vana märk ajutiselt kehtida. Pilves tuleks kontrollida kehtivat seost ja õiguse aegumist.

Chrome näitas teel /kontsert teksti „Kontsert”. Hosting suunas päringu index.html lehele ja leht luges andmeid kohalikust Firestore’ist. Pilves annab Hosting HTTPS-i ja CDN-i. Serverikoodi see ise ei käivita.

Pilve jaoks tuleks eraldi heaks kiita projekt ja kulud, asendada kohalik aadress, kontrollida reegleid ning proovida eelvaadet. Avaldada ainult cloud/site sisu Hostingus. Vea korral valida väljalasete ajaloos eelmine versioon ja Roll back. Pilve ei kasutanud.

[Storage’i emulaator](https://firebase.google.com/docs/emulator-suite/connect_storage)
