# 4. Seotud andmed

Arhiivis olid ainult slaidid. Näidisandmed, abifunktsioonid ja testid tegin ise.

Üks sündmus oli juba olemas. Lisasin ajutiselt 10, 100 ja 2000 sündmust. Võrdlesin kõiki ridu koos väärtuste ja järjekorraga. Kolm tulemust olid võrdsed. Iga katse lõpus tegin ROLLBACK.

| Sündmusi kokku | N+1 päringuid / ms | JOIN päringuid / ms | Kaks päringut / ms | N+1 aeg jagatud JOIN ajaga |
|---:|---:|---:|---:|---:|
| 11 | 12 / 3,66 | 1 / 0,88 | 2 / 1,61 | 4,16 |
| 101 | 102 / 17,64 | 1 / 0,39 | 2 / 1,13 | 45,23 |
| 2001 | 2002 / 287,77 | 1 / 2,98 | 2 / 7,91 | 96,57 |

N+1 ootab iga sündmuse järel uut vastust. JOIN loeb kohad korraga. Kahe päringu korral seon arvud Map abil. Ühe seose jaoks sobib JOIN. Mitme suure loendi puhul eelistan eraldi päringuid.

LEFT JOIN andis 2001 sündmust, JOIN ainult ühe. Ülejäänud 2000 sündmusel ei olnud veel kohti. Kolm ostu ja kaks korraldatud sündmust andsid 6 rida. COUNT andis mõlemale 6, COUNT(DISTINCT) andis 3 ja 2. Ilma korraldatud sündmuseta jääks LEFT JOIN korral kolm osturida, sest sündmuse kohal oleks NULL.
