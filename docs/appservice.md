# Ex3. App Service ja andmebaas

Arhiivis olid C14 ja L14 slaidid. Tegin puuduvate materials-failide ja kontrollide asemel oma kohaliku näite. Azure’i ressursse ei loonud.

| Võrgureegel | Tulemus |
|---|---|
| Lubatud üks IP | ainult see aadress pääseb võrgu kaudu ligi |
| Lubatud vahemik | kõik vahemiku aadressid võivad proovida ühenduda |
| Azure’i teenuste erand | hõlmab ka teiste klientide teenuseid |
| Avalik võrk suletud | avalik aadress ei anna ühendust |
| Privaatne otspunkt | vaja on võrguühendust ja privaatset DNS-i |
| Tühi lubatud aadresside loend | näite avalik tulemüür ei luba kedagi |

Kohalikus mudelis jäi aadress 192.0.2.2 esimese loendi puhul välja ja teise loendi puhul oli lubatud. Andmebaasi kasutaja õigusi peab kontrollima eraldi. Päris tulemüüri ei muutnud.

Pesade simulatsioonis muutuks ilma kinnitatud seadeteta neli väärtust. Kinnitasin DB_HOST, DB_NAME ja MODE. Tootmisse läks v2 ja aadress jäi prod.mysql.

Dockerit ega töötavat C09 MySQL-i ei leidnud. Kasutasin Node’i SQLite’i ja C09 istekohtade lihtsustatud tabelit. 3 rida × 4 kohta andis 12 kirjet. Varukoopia suurus oli 8192 baiti ja tegemine võttis 34,57 ms. Uue baasi avamine ja kontroll võttis 7,79 ms. Koopias oli algul 12 kirjet. Pärast lisamist oli seal 13 ja originaalis ikka 12. MySQL-i tõmmist ja pilves taastamist ei proovinud. Azure’is tuleb taastada uude serverisse ning võrrelda skeemi ja andmeid enne ühenduse vahetust.

## Käivitamine

Ilma DB_URL ja APP_SECRET väärtusteta peatus server ootuspäraselt. Ajutiste näidisväärtustega andis http://127.0.0.1:31514/api/health vastuse 200 ja ok oli true. See kontroll ei loe andmebaasi.

Fail cloud/appservice.json on ARM-i näidis. Kontrollisin kohalikult HTTPS-i nõuet, suletud avalikku võrku ja tervisekontrolli teed. Azure’i valideerimist ei teinud. Edaspidi on vaja kinnitatud Linuxi plaani West Europe’is, vaba nime, toetatud Node’i versiooni kontrolli, privaatset võrku, Key Vaulti viiteid DB_URL ja APP_SECRET jaoks ning koodi eraldi avaldamist. PORT tuleb platvormilt. Enne pesade vahetust tuleb kontrollida tervist ja siduda andmebaasi seaded pesaga.

[Node App Service’is](https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs)

## Järelkontroll Teamsi materjalidega

Teamsi näidise järgi lisasin pesade erinevuste eelvaate ja IPv4 vahemikud. Kohalik kontroll läbis. Algne check-hosting.js kasutab Dockerit ja taastab MySQL koopia eraldi baasi; seda siin ei käivitatud. Ülal on ainult SQLite mõõtmine.
