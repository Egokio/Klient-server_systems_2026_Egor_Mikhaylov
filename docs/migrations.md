# Ex5. Andmebaasi muudatused

C15 ja L15 slaidide põhjal tegin oma lihtsa näite. Arhiivis puudusid materials-failid ja õpetaja testid.

| Muudatus | Kas vana kood töötab? |
|---|---|
| Uus tabel | tavaliselt jah |
| Uus NULL veerg | jah, kui päring nimetab väljad |
| Uus kohustuslik väli vaikeväärtuseta | vana lisamine võib ebaõnnestuda |
| Veeru ümbernimetamine | vana nimi kaob |
| Veeru kustutamine | vana lugemine võib katkeda |
| Uus indeks | päring jääb alles, ehitamine võib lukustada |

MySQL ja Docker ei olnud käsureal saadaval. Tegin eraldi SQLite’i baasi mälus. Esimene jooks rakendas kaks muudatust ja teine null. Versioonitabel jättis kaks muudatust vahele. Uus phone veerg lubas tühja väärtust. Nime päring töötas edasi.

Salvestasin väljamõeldud väärtuse TEST-01. Pärast veeru eemaldamist ja uuesti lisamist oli telefon NULL. Nimi Test jäi alles. See on osaline tagasipööre. Täielik tagasipööre taastaks ka andmed. Ilma tagasiteeta on vaja eraldi taastamisplaani.

Nime muutmisel name → title andis vana päring SQLite’i vea „no such column: name”. Uue nimega lugesin Test. MySQL-i veakoodi ei mõõtnud. SQLite’i tehingut ei saa samal kujul üle kanda MySQL-i skeemimuudatustele.

Esimesel juurutusel lisan välja, kirjutan mõlemasse ja kopeerin vanad andmed. Teisel loen uuest väljast. Kolmandal eemaldan vana välja alles pärast vanade rakenduste sulgemist ja varukoopia kontrolli. Koodi tagasipööre ei taasta kustutatud andmeid.

## Järelkontroll Teamsi materjalidega

Teamsi algse makeApplier liidesega kohalik SQLite test kasutas uut andmebaasi mälus. Esimene rakendas 1 ja 2, teine jättis mõlemad vahele. Veeru taastamisel vana väärtus tagasi ei tulnud. MySQL kontroll jäi käivitamata, sest C09 konteiner puudus.
