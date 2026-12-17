# Kaskaad

Chrome näitas tumedal taustal helesinist joont. Kihis framework oli .field oranži joonega. Kihis ours oli sama valija helesinise joonega. Mõlemad on tavalised reeglid. Hilisem kiht ours võidab enne spetsiifilisuse võrdlemist. Seega ei olnud vaja lisada !important ega pikemat valijat.

Vaikimisi on teema hele. Süsteemi tumeda teema korral valib light-dark() teise värvi. HTML-i elemendil saab data-theme="light" või data-theme="dark" abil valikut muuta. color-scheme mõjutab ka vormivälju.

| Valija | ID – klassid, atribuudid ja pseudoklassid – elemendid |
|---|---|
| .field | 0-1-0 |
| .page .field | 0-2-0 |
| :where(h1, h2, h3) | 0-0-0 |
| :is(h2, h3) | 0-0-1 |
| .cards > li :is(h2, h3) | 0-1-2 |
| .cards > li:not(.sold) | 0-2-1 |
| .error:not(:empty) | 0-2-0 |
| :root:not([data-theme="light"]) | 0-2-0 |
| #purchase .field | 1-1-0 |

:where() annab alati nulli. :is() ja :not() puhul loeb kõige tugevam argument. Näiteks .cards annab ühe klassi, li ja h3 annavad kaks elementi.
