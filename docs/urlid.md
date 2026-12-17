# Ülesanne 4 - URL lahti võetud

## 1. https://piletikassa.example.ee:8443/events/12?sort=date&available=2#seats

| Osa | Väärtus | Mida see ütleb |
|---|---|---|
| Skeem | `https` | Kasutatakse turvalist HTTPS-ühendust. |
| Host | `piletikassa.example.ee` | Serveri domeeninimi. |
| Port | `8443` | URL-is määratud port. |
| Tee | `/events/12` | Soovitakse sündmust ID-ga 12. |
| Päringustring | `sort=date&available=2` | Sorteerimine kuupäeva järgi ja vähemalt 2 vaba kohta. |
| Fragment | `seats` | Brauser liigub lehel kohtade osani. |

## 2. http://localhost:3000/api/buyers

| Osa | Väärtus | Mida see ütleb |
|---|---|---|
| Skeem | `http` | Kasutatakse tavalist HTTP-ühendust. |
| Host | `localhost` | Kohalik arvuti. |
| Port | `3000` | Kasutatakse porti 3000. |
| Tee | `/api/buyers` | Ostjate API aadress. |
| Päringustring | - | Päringu parameetreid ei ole. |
| Fragment | - | Fragmenti ei ole. |

## 3. https://www.ut.ee/et/oppimine?utm_source=uudiskiri

| Osa | Väärtus | Mida see ütleb |
|---|---|---|
| Skeem | `https` | Kasutatakse turvalist HTTPS-ühendust. |
| Host | `www.ut.ee` | Tartu Ülikooli veebiserver. |
| Port | `443` (vaikimisi) | HTTPS-i vaikimisi port, sest URL-is porti pole. |
| Tee | `/et/oppimine` | Õppimise lehe aadress. |
| Päringustring | `utm_source=uudiskiri` | Näitab, et külastaja tuli uudiskirjast. |
| Fragment | - | Fragmenti ei ole. |

## Millised osad jõuavad serverini?

| Osa | Jõuab serverini? | Selgitus |
|---|---|---|
| Skeem | Ei päringureas | Skeem määrab, millist protokolli brauser kasutab. |
| Host | Jah | Host saadetakse HTTP päises. |
| Port | Ühenduse loomisel | Port määrab, millise teenusega brauser ühendub. |
| Tee | Jah | Tee on päringurea osa. |
| Päringustring | Jah | Päringustring saadetakse koos teega. |
| Fragment | Ei | Fragment jääb brauserisse ja server seda ei näe. |

Kui kolmanda aadressi lõppu lisada `#test`, siis serverile saadetav päringurida ei muutu. Fragmenti ei saadeta serverile.
