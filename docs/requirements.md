# Piletikassa nõuded

Piletikassas saab inimene leida sündmuse, osta pileti ja minna selle piletiga sisse.

## Kolm asja, mis peavad õnnestuma

- Ostja näeb enne maksmist sündmust, aega, kohta ja hinda.
- Kahele ostjale ei müüda sama sündmuse sama kohta.
- Pärast maksmist saab ostja pileti. Sama piletiga teist korda sisse ei saa.

## Rollid

Kasutaja saab otsida sündmusi, luua sündmuse ja vaadata oma pileteid. See roll kehtib kogu rakenduses.

Korraldaja on ühe sündmuse looja. Ta muudab selle sündmuse andmeid ja kontrollib pileteid. See on seos sündmusega. Eraldi kontot pole vaja. Teise korraldaja kontserdil võib ta ise olla ostja.

Süsteemihaldur haldab kõigi toimumiskohtade andmeid ja saaliplaane. See roll ei anna õigust muuta teiste oste.

## Mis järjekorras teen?

1. Sündmuste nimekiri ja otsing. Ostja peab kõigepealt leidma sobiva aja.
2. Koha valik ja ajutine hoid. Maksmise ajal ei saa teine inimene sama kohta võtta.
3. Maksmine ja pileti väljastamine. Ostja saab pärast edukat makset tõendi.
4. Pileti kontroll uksel. Korraldaja näeb, kas pilet kehtib ja on veel kasutamata.
5. Oma ostude vaatamine.
6. Sündmuste ja hindade muutmine.
7. Toimumiskohtade ja saaliplaanide haldamine.

## Andmete üldpilt

Nool näitab seost ühest mitmeni.

    Kasutaja (looja) → Sündmus ← Toimumiskoht → Saaliplaan → Koht
    Sündmus → Hinnaklass → Pilet ← Koht
    Sündmus → Ost ← Kasutaja (ostja)
    Ost → Pilet → Sissepääsukatse
    Kasutaja → Hoid ← Koht
    Sündmus → Hoid

Hoid on eraldi olem. See seob ostja ja koha ühe sündmuse ajaks. Kui ostja õigel ajal ei maksa, siis hoid aegub ja koht vabaneb. Ühe pileti kohta võib olla mitu kontrolli, aga ainult üks edukas sissepääs.

## Mida CSS tegi?

| Võte | Ülesanne | Mida polnud vaja teha? |
|---|---|---|
| :focus-visible | Ex1 | Skriptiga klaviatuuri kasutamist jälgida |
| :has() | Ex2 | Vea korral sildile eraldi klassi lisada |
| :user-invalid | Ex2 | Iga välja kasutamist eraldi meeles pidada |
| @layer | Ex3 | Lisada pikemaid valijaid või !important |
| prefers-color-scheme | Ex3 | Süsteemi teemat skriptiga lugeda |
| auto-fit ja minmax | Ex4 | Veerge akna laiuse järgi ise arvutada |
| subgrid | Ex4 | Mõõta kaartide ridu ja muuta kõrgusi |
| @container | Ex4 | Jälgida loendi laiust skriptiga |
| clamp() | Ex4 | Muuta kirja suurust iga akna muutuse korral |
| content-visibility | Ex5 | Otsustada iga kaardi nähtavust eraldi skriptiga |
