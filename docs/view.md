# Olek ja vaade

Olek on ühes objektis. `setState` muudab seda, `forView` otsib ja sordib ning `draw` saab ainult read ja oleku. Teamsi mõõteriistadega korduskontrollis kasutasin originaale `index.html`, `draw.js` ja `row-builder.js`; originaale hoidlasse ei kopeeritud. Originaali nähtav loendur on `#count`, loend on `#events`.

Chrome'is näitas katse laadimisel „Laadin sündmusi…”, otsing `xyz` andis tühja tulemuse. `TARTU` leidis koha järgi ühe sündmuse ja `film` nime järgi ühe sündmuse. Muutsin `readState()` koopias nime. Algne nimi jäi „Kontsert”.

## 2000 rida Chrome'is

| Meetod | Korduskatse aeg originaalreaehitajaga |
|---|---:|
| appendChild tsüklis | 21,70 ms |
| replaceChildren | 17,00 ms |
| DocumentFragment | 15,30 ms |

Mõõtsin `performance.now()` abil ridade loomist ja lisamist. Ekraani joonistamist ei oodanud. Igal juhul oli loendis 2000 rida. Selles katses olid viimased kaks meetodit vastavalt umbes 22% ja 29% kiiremad kui lisamine tsüklis. Üks jooks ei näita alati samu aegu.

| Kümnest elemendist | Eemaldatud | Alles |
|---|---:|---:|
| Elav `getElementsByClassName` | 5 | 5 |
| Staatiline `querySelectorAll` | 10 | 0 |

Elava kollektsiooni indeksid nihkuvad eemaldamise järel. Staatilise kollektsiooni viited tsükli ajal ei muutu.
