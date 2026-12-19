# 4. Küpsised, päritolu ja CORS

Esimene mõõtmine tehti slaidide põhjal loodud kohalikul serveril. Teamsi originaalil tehtud korduskatse on toodud lõpuks.

Avasin Chrome'is http://localhost:3004/. Kasutasin katseküpsiste ees tähist c04_. Application näitas kõiki viit küpsist. Allpool jätsin ühise alguse ära.

| Vaatlus esimese kümne sekundi jooksul | Küpsised |
| --- | --- |
| document.cookie | simple, short, same_site, cross_site |
| Server 3004 | simple, httponly, short, same_site, cross_site |
| Server 3005 ilma tunnusteta | puudusid |
| Server 3005 tunnustega (include) | simple, httponly, short, same_site, cross_site |

HttpOnly takistab JavaScriptil küpsist lugeda. localStorage on lehe skriptidele loetav, seepärast ei pane ma sinna istungimärgist. Pärast kümne sekundi möödumist laadisin lehe uuesti. Küpsis short oli kadunud. Pärast katset kustutasin katseküpsised ja server näitas tühja loendit.

Port kuulub päritolu juurde. Mõlemal aadressil oli sama skeem ja host, seega sama sait. SameSite=Strict küpsis läks tunnustega kaasa. Secure-küpsis toimis Chrome'is localhosti erandi tõttu.

Network näitas teel /kinni vastust 200 OK. Leht sai „Failed to fetch“. Console näitas „No 'Access-Control-Allow-Origin' header is present on the requested resource.“ Brauser ei lubanud lehel vastust lugeda. Lubatud PUT tekitas kaks päringut, esmalt OPTIONS (preflight) ja siis PUT.

Kehtiv HTTPS-i sertifikaat seob domeeninime avaliku võtmega. See ei tõenda müüja ausust. Tavalisel avalikul HTTP-lehel ei saa kasutada kaamerat, asukohateenust ega registreerida service worker'it.

## Korduskatse Teamsi serveriga

`GET /api/cookie?set` andis HTTP 200 ja viis Set-Cookie kirjet: simple, httponly, short, same_site ja cross_site. Kordasin ka katset brauseris: document.cookie nägi nelja küpsist, 3004 server kõiki viit, 3005 server ilma credentials valikuta mitte ühtegi ja include valikuga kõiki viit. Lubatud PUT sai 200, keelatud CORS-i vastust ei saanud lehe kood lugeda.
