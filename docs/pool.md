# 2. Ühendused ja parameetrid

Arhiivis olid ainult slaidid. Näidisandmed, abifunktsioonid ja testid tegin ise.

Nelja ühendusega kogum tegi kaheksa SLEEP(0.15) päringut 319,82 ms jooksul. Kaks vooru vajavad vähemalt 300 ms. Ülejäänud aeg sisaldab ühenduste ja päringute tööd. max_connections oli 151. Kui jätan varuks 15, saab nelja rakenduse kohta kasutada kuni (151 − 15) / 4 = 34 ühendust igaühele. Katses piisas neljast.

execute tagastas kaks elementi. SELECT annab read ja veergude kirjelduse. UPDATE puhul lugesin esimese elemendi tulemuspäisest affectedRows 1 ja changedRows 0. Sama hinna korral on vastus 200. Kui rida puudub, on affectedRows 0 ja vastus 404.

| Osa | Parameeter | Allikas |
|---|---|---|
| id | jah | meetodi argument |
| LIKE väärtus | jah | otsing |
| IN väärtused | jah | iga id saab oma koha, tühi loend annab 1 = 0 |
| LIMIT | jah | lehe suurus |
| veerg | ei | lubatud nimede tabel |
| suund | ei | DESC või vaikimisi ASC |

Tundmatu väli võib anda vale järjestuse, seega annan vea. Tundmatul suunal on kindel vaikeväärtus. Süstimiskatset ei teinud. Kontrollisin parameetrit tavalise ülakomaga nimega O'Neil. Leidsin ühe sündmuse.
