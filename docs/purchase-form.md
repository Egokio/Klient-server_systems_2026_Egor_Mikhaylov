# Ostuvormi kontroll Chrome'is

Seadsin vormi Teamsi C02 näidisväljade järgi: e-posti korduse nimi on `email2`, telefon on valikuline ja lubab suunakoodi ning tühikuid, märkus on valikuline ja kuni 300 märki. Repos olev vorm ei saada andmeid serverisse.

Kontrollisin vormi Chrome’i eraldi profiilis nii oma skriptide kui ka ajutisse kausta kopeeritud õppejõu skriptidega. Mõlema puhul läbis vorm kõik 11 kontrolli.

| Katse | ValidityState | Tulemus |
|---|---|---|
| Tühi eesnimi | valueMissing | Saatmisel ilmub viga ja fookus läheb esimesele vigasele väljale. |
| Telefon on tühi | valid | Valikuline väli võib tühjaks jääda. |
| Telefon on 123 | patternMismatch | Teade ilmub alles pärast väljalt lahkumist. |
| Telefon parandatakse kujule +372 5123 4567 | valid | Teade kaob kirjutamise ajal. |
| E-posti aadressid erinevad | customError | Kordusvälja juures kuvatakse teade. |
| E-posti aadressid kattuvad | valid | Kordusvälja veateade kaob. |
| 7 piletit | rangeOverflow | Suurim väärtus on 6. |

Kõigil kaheksal väljal on nimi, silt ja oma veakoht. Originaalskript kasutab mõne teate puhul teistsugust sõnastust, kuid kontrollitulemused kattusid.

`:invalid` kehtib tühjal kohustuslikul väljal juba alguses. `:user-invalid` kehtib pärast kasutaja tegevust, näiteks vormi saatmise katset. `novalidate` peidab brauseri hüpikteated, mitte valideerimist. Päris ostu puhul peab ka server andmeid kontrollima.
