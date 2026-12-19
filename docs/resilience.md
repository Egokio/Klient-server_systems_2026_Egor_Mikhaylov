# Ex3. Sulgemine ja osaline töö

C16 ja L16 slaidide põhjal tegin oma kohaliku näite. Arhiivis ei olnud materials-faile ega õpetaja teste. Kasutasin ainult näidisandmeid.

Käivitasin kohaliku sündmuste päringu ja alustasin sulgemist enne vastuse valmimist. Esimene päring sai HTTP 200. Samal avatud ühendusel jõudis uus päring rakenduseni ja sai 503. Uuel ühendusel sain ECONNREFUSED, sest server ei võtnud enam ühendusi vastu. Sulgemise ülempiir oli 1000 ms. Selle möödumisel katkestab näide allesjäänud ühendused.

Kaitselüliti kolm esimest kutset võtsid 130,361 ms, 125,237 ms ja 125,241 ms. Neljas võttis 0,002 ms. Kontrollisin, et sõltuvust kutsuti ainult kolm korda. Pärast kolme viga ootab lüliti ühe sekundi enne uut proovi. Taaskäivitus võib anda aega, kuid vea põhjus jääb alles.

| Sõltuvus | Tõrge | Mida kasutaja näeb? |
|---|---|---|
| Üritused | andmed puuduvad | ajutine veateade |
| Soovitused | ei vasta | ürituste nimekiri ilma soovitusteta |
| Pildid | laadimine nurjus | pealkiri ja asenduspilt |
| Makseteenus | vastus puudub | makse seis kontrollimisel |
| Istekohad | andmed vanad | ost peatatud |
| Kirjateenus | kiri viibib | tellimuse seis lehel |

Kontrollisin osalist kuvamist soovituste puudumisel. Teised tabeliread on kavandatud käitumine. Makse tulemust ei tohi oletada.

[Node’i HTTP-server](https://nodejs.org/api/http.html)

## Järelkontroll Teamsi materjalidega

Teamsi algne materials/check-resilience.js läbis 16 kontrolli. Sulgemine ootas 220 ms; vana ühenduse järgmine päring sai 503 ja uus ei ühendunud. Kolm aeglast kutset võtsid 121–125 ms, neljas 0 ms.
