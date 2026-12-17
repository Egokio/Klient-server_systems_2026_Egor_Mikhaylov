# Massiivid ja objektid

Avasin Chrome'is andmed.html.

| Katse | Tulemus |
|---|---|
| allSoldOut([]) | false |
| allSoldOut([{seats: 2, sold: 2}]) | true |
| [].every(x => false) | true |
| Vabade kohtadega sündmuste ID-d | 1 ja 2 |
| anyFree ja revenue | true ja 1800 € |
| Vabad kohad ja täitumus | 42 ja 58%, 18 ja 70%, 0 ja 100% |
| ID-d hinna järgi | 3, 1, 2 |
| Algne järjestus pärast sortimist | 1, 2, 3 |
| [10, 9, 1].sort() | 1, 10, 9 |

Tühjas massiivis pole ühtegi vastunäidet. Seepärast kontrollin enne every kasutamist pikkust. Tavaline sort võrdleb sõnesid ja muudab massiivi. Tegin koopia ja võrdlesin hindu arvudena. Võrdse hinnaga jäi ID 1 enne ID 2.

Filmiõhtu hind oli 0 €. Puuduva korraldaja vastus oli „teadmata”. Null kohta andis „0 kohta”, sest ?? jätab nullarvu alles. Avaldis 0 || 18 annaks ekslikult 18.

Objektist {a: null, b: undefined} jäi JSON-i kaudu alles ainult a väärtusega null. Katkise teksti { lugemisel sain null ja leht jäi tööle.
