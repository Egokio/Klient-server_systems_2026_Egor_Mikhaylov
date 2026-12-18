# 5. API leping

Algfaile ega õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal loodud õppenäiteid ja oma katseid.

Tegin OpenAPI põhimõttel lihtsa JavaScripti lepingu. See kirjeldab POST /api/v1/orders päringut ja vastust. Näidisvastuse saab teha lepingu järgi enne serveri valmimist.

Kontrollin nõutud välju, tüüpe ja üleliigseid välju. Puuduv kohustuslik väli ja null ei sobi. Täisarv sobib number väljale, murdarv ei sobi integer väljale. Range test leiab ka kogemata lisatud välja. Testis kasutasin selleks väljamõeldud välja passwordHash.

| Muudatus | Kas vana klient töötab? |
|---|---|
| Eemaldan päringust email | Ei, range server ei võta vana välja vastu |
| Lisan vabatahtliku note | Jah, selle võib ära jätta |
| Vastuse qty muutub tekstiks | Ei, klient ootab arvu |
| Lisan vastusele label | Jah, kui klient eirab uusi välju |

Uus kohustuslik sisend või kasutatava vastusevälja eemaldamine lõhub samuti vana kliendi. Range lepingutest märkab ka lisavälja, mida paindlik klient võiks eirata.

Kontrollisin näiteid failist orders.http kohaliku serveriga. Edukas ost andis 201, Location /api/v1/orders/1 ja keha väljadega id, event, qty, cancelled. Vigane ost andis 422. Sama kahe pileti ostu kordamisel oli vaba ainult üks koht ja sain 409.
