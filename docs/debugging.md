# Keel ja silumine

Arhiivis olid C03 ja L03 PDF-id. Kausta materials polnud. Tegin language-tool.js ja teiste harjutuste abifailid näidete järgi ise.

Chrome'is andis scopeDemo(3) var_ jaoks [3, 3, 3] ja let_ jaoks [0, 1, 2]. Esimeses massiivis loevad kõik funktsioonid sama i väärtust pärast tsüklit. Teises on igal ringil oma j. Enne var deklaratsiooni sain tüübi undefined. Enne let deklaratsiooni sain ReferenceError.

| Avaldis | Tulemus |
|---|---|
| 0 == "" | true |
| 0 === "" | false |
| "6" == 6 | true |
| "6" === 6 | false |
| null == undefined | true |
| null === undefined | false |
| NaN === NaN | false |

Kahekordne võrdusmärk lubab tüüpi muuta. NaN jaoks kasutan Number.isNaN. Väärad väärtused on false, 0, -0, 0n, "", null, undefined ja NaN.

| Prototüübi katse | Tulemus |
|---|---|
| p prototüüp on Pilet.prototype | true |
| sealt edasi on Object.prototype | true |
| ahela lõpp | null |
| typeof Pilet | function |
| p.omanik() tagastab p | true |
| eraldi kutsutud f() tulemuse tüüp | undefined |

Meetodi this tuleb kutsumise kohast. Ostukorvi add ja total näevad sulundi kaudu massiivi rows. Kaks tavapiletit andsid kokku 36, aga typeof cart.rows oli undefined. Tundmatu hind andis RangeError.

Avasin keel.html#silumine ja DevToolsi. Nupp arvutas kõigepealt tavahinna. Tingimuslik debugger peatas koodi failis format.js real 11, kui tier oli vip. F8 jätkas arvutust. Hinnad ja 24% on näidisandmed.
