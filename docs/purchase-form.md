# Ostuvormi kontroll Chrome'is

Arhiivi C02 kaustas olid ainult kaks PDF-i. Kirjutasin failide validation.js ja validation-api.js asemele oma õppeversiooni. Vorm ei saada andmeid serverisse.

| Katse | ValidityState | Teade |
|---|---|---|
| Üks täht eesnimes | tooShort | Vähemalt 2 tähemärki. |
| Tühi perekonnanimi | valueMissing | See väli on kohustuslik. |
| E-post test | typeMismatch | Kontrolli e-posti kuju. |
| a@example.org ja b@example.org | customError | E-posti aadressid ei ole samad. |
| Telefon 123 | patternMismatch | Sisesta 7–12 numbrit. |
| 7 piletit | rangeOverflow | Suurim väärtus on 6. |

Pärast esimest tähte liikusin Tabiga edasi. Siis ilmus viga (blur). Teise tähe lisamisel kadus teade kohe (input). Nupp „Kontrolli ostu” viis fookuse tühjale perekonnanimele, kuigi ka telefon oli vale.

:invalid kehtib tühjal kohustuslikul väljal juba alguses. :user-invalid kehtib pärast kasutaja tegevust, näiteks vormi saatmise katset. novalidate peidab brauseri hüpikteated. Päris ostu puhul peab ka server andmeid kontrollima.
