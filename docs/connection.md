# 6. Ühendus ja API stiilid

Algfaile ega õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal loodud õppenäiteid ja oma katseid.

Käivitan PowerShellis projekti kaustast.

~~~powershell
npm.cmd ci --ignore-scripts
npm.cmd test
$env:PORT='3007'
$env:API_URL='/api/v1'
$env:CORS_ORIGINS='http://localhost:3007'
node server/c07.js
~~~

Avasin Chrome'is http://localhost:3007/. Algul nägin nelja sündmust. Otsing Jazz jättis ühe tulemuse. Vajutasin „Vaata kohti“ ja nägin 20 vaba kohta 25-st.

Klient loeb baas-URL-i aadressilt /settings. API_URL võib olla täielik aadress või suhteline tee. Selle puudumisel kasutan localhosti, PORT väärtust (vaikimisi 3000) ja /api/v1. C05 loend oli massiiv, C07 puhul võtan massiivi väljast rows.

Kontrollisin curliga kahte Origin-päist. Mõlemad päringud said 200. Päritolule http://localhost:3007 vastas server sama aadressiga päises Access-Control-Allow-Origin ja lubas mandaadid. Pordi 3008 puhul luba puudus. Tühja loendiga ei luba ma teisel päritolul vastust lugeda. Ilma Origin-päiseta päring töötab. CORS piirab lugemist brauseris ega kontrolli kasutaja õigusi.

Järgmine tabel on näidisplaan, mitte mõõtmine. Kohalikult proovisin ainult REST-i. Kohtade vaates vajan sündmust ja selle plaani.

| Stiil | Loend | Kohtade vaade | Ost | HTTP vahemälu |
|---|---|---|---|---|
| REST | 1 GET | 2 GET | 1 POST | Lugemisel kontrollin värskust, ostu ei salvesta |
| GraphQL | 1 POST | 1 POST | 1 POST | Selles näites ei kasuta |
| gRPC | 1 kutse | 2 kutset | 1 kutse | Selles näites ei kasuta |

Piletikassale valin REST-i, sest tavalisi GET-päringuid on lihtne brauseris kontrollida ja vahemällu panna. Mitme seotud andmekogu jaoks sobib GraphQL. Sisemiste teenuste vahel sobib gRPC.
