# 3. Päring ja leheküljed

Algfaile ega õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal loodud õppenäiteid ja oma katseid.

Kõigepealt teen plaani. Otsin nime järgi (q), filtreerin koha, hinna ja vabade kohtade järgi (venue, min_price, max_price, min_free). Vabu kohti on seats miinus sold. Sorteerin enne lehekülje lõikamist. Miinus tähendab kahanevat järjekorda. Sama hinna puhul otsustab id.

| Sisend | Tulemus | Miks |
|---|---|---|
| page=abc | 1 | Alustan algusest |
| per=0 | 20 | Kasutan vaikimisi suurust |
| per=1000000 | 100 | Piiran vastuse suurust |
| min_price=abc või negatiivne hind | 422 | Vigase filtri eiramine muudaks tulemust |
| sort=abc | 422 | Lubatud on id, name, price, start ja free |

GET /api/v1/events?per=2 andis kaks rida, total 4 ja pages 2. Võrdse hinnaga sündmuste järjekord on 1, 2, 3 ka siis, kui sisend on tagurpidi. Nii ei hüppa sündmused lehtede vahel. Otsing q=puudub andis 200, tühja loendi, total 0 ja pages 1.
