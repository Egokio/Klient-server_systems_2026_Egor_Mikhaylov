# Ülesanne 2 - Arhitektuuri valik

| Mudel | Kes hoiab andmeid | Kes otsustab | Kas sobib piletikassale? |
|---|---|---|---|
| Monoliit | Üks programm hoiab andmeid ja töötleb neid. | Otsused teeb sama programm. | Võib sobida, kuid saja sama kohta sooviva ostja puhul peab programm tagama, et koht müüakse ainult üks kord. |
| Partnervõrk (P2P) | Andmed on osalejate vahel jagatud. | Osalejad suhtlevad omavahel. | Ei sobi hästi, sest kõigil ostjatel peab olema üks ühine ja usaldusväärne info kohtade saadavuse kohta. |
| Klient-server | Server hoiab sündmuste ja ostude andmeid. | Server kontrollib vabu kohti ja kinnitab ostu. | Sobib, sest server saab kontrollida kõiki ostusoove ning müüa ühe koha ainult ühele ostjale. |

## Nõue, mis sunnib klient-server arhitektuuri kasutama

Sama kohta soovib korraga osta sada inimest, kuid koha saab täpselt üks. Server peab kontrollima koha saadavust ja kinnitama ostu. Brauser ise ei saa otsustada, sest kasutaja saab muuta brauseris olevat infot.

## Näide partnervõrgust

BitTorrent kasutab partnervõrku. Kasutajad jagavad faili osi üksteisega. Seal ei pea üks keskne server otsustama, kellele kuulub üks piiratud pilet või koht.

## Miks monoliit ja klient-server ei ole ühe skaala kaks otsa?

Monoliit kirjeldab seda, kuidas programm on kokku ehitatud. Klient-server kirjeldab seda, kuidas klient ja server omavahel suhtlevad. Klient-server süsteemi server võib samuti olla monoliitne programm.
