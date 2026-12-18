# 2. HTTP-server ja keskkond

Algfaile ja õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal tehtud õppenäiteid ja oma kontrolle.

Kasutasin kahte kohustuslikku muutujat DB_URL ja APP_SECRET. Õppenäites on andmed mälus. Seadistuse proovimiseks valisin DB_URL väärtuseks memory: ja genereerisin protsessile ajutise väärtuse. Püsivaid paroole pole vaja.

- Ainult DB_URL puudus. Sain „Puuduvad keskkonnamuutujad: DB_URL“.
- Tühi DB_URL ja puuduv APP_SECRET andsid mõlemad nimed korraga.
- PORT 70000 andis RangeError-i. Logis olid dbUrl ja secret mõlemad ***.

## Käivitamine PowerShellis projekti kaustas

    $env:DB_URL='memory:'
    $env:APP_SECRET=[guid]::NewGuid().ToString()
    $env:PORT='3061'
    node server/plain.js

GET /api/events andis 200 ja kaks sündmust. GET /api/events/1 andis 200 ja Sügiskontserdi. POST /api/orders võttis sündmuse 1 ja koguse 1 vastu, saved oli false. See näide ei salvesta ostu. GET /api/puudu andis 404.

1 200 000 tähemärgiga tekstiväli ületas 1 MiB piiri. Minu server lõpetas keha kogumise ja vastas 413. Järgmine GET /api/events/2 tagastas Teatriõhtu. Ühenduse sundkatkestust ma ei kasutanud.

| Käsitsi | Expressis |
| --- | --- |
| Loen tükke ja jälgin mahtu | express.json koos piiriga |
| Võrdlen tee osi | router.get ja :id |
| Määran päised ja pikkuse | res.json |
| Viimane haru vastab 404 | Lisan lõppu oma JSON-vastuse |

Asünkroonse käsitleja .catch vastab ka lugemisvea korral.
