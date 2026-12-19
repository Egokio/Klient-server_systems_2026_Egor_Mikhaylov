# Ex6. Seire ja kulu

Arhiivis olid C14 ja L14 slaidid. Tegin puuduvate materials-failide ja kontrollide asemel oma kohaliku näite. Azure’i ressursse ei loonud.

| Teema | Vertikaalne | Horisontaalne |
|---|---|---|
| Muutus | suurem masin | rohkem masinaid |
| Piir | suurim mudel | kvoot ja ühendused |
| Rike | üks masin võib peatuda | teine saab jätkata |
| Seanss | mälus kuni taaskäivituseni | ühine väline hoidla |
| Koormus | üks protsess | koormusjaotur |
| Arve | suurema masina hind | hind korda masinate arv |

Kohalikus näites oli 5000 kirjet, igaühe itemCount oli 20. Lihtne loendus andis 5000 ja kaalutud loendus 100 000. Viga oli 95%. Proovivõtuta oli viga 0%. Vead tuleb jälgida eraldi. Harv viga võib valimist välja jääda.

Esimesel reeglil oli neli probleemi. Puudus jahtumine, miinimum oli 1 ning puudusid kulu ja ühenduste ülempiirid. Viie minuti jahtumisega vahemik 2–4 läbis mudeli kontrolli. Maksimum 6 vajaks 6 × 10 = 60 ühendust, lubatud on 50.

Kui masin teenindab 100 päringut sekundis ja üks on varuks, vajab 1 päring sekundis kaht masinat ja 500 kuut. Neljast suure koormuse puhul ei piisa. Enne kuue masina kasutamist tuleks vähendada ühenduste arvu näiteks kaheksani masina kohta ja teha koormuskatse. Kohalik seanss, failid ja järjekord vajavad jagatud hoidlat. Seansi sidumine ühe masinaga muudab koormuse ebaühtlaseks ja raskendab masinate eemaldamist.

## Arvutus eurodes

Allikas on [Azure Retail Prices API](https://prices.azure.com/api/retail/prices), armRegionName westeurope, EUR, Consumption. Azure App Service Premium v3 Plan - Linux, P1 v3 App maksis hinnakirjas 0,1623 eurot tunnis. Eeldasin nelja masinat 730 tunniks. Test andis 473,92 eurot. Väljuva liikluse näites kasutasin Rtn Preference MGN, Standard Data Transfer Out. Kui 100 GB tasuta osa on alles, lisab 150 GB korral 50 × 0,0793 eurot. Ümardasin lõpus ja sain kokku 477,88 eurot. See ei sisalda andmebaasi, seiret ega muid teenuseid.

See on arvutus. Azure’i arvet ega päris koormust ei mõõtnud. Eelarvehoiatus ei peata teenust. Pärast katset tuleb kontrollida ressursse, eemaldada ainult katseks loodud rühm ja vaadata kulud üle.

## Järelkontroll Teamsi materjalidega

Algne check-monitoring.js andis 36/36. Proovivõtt 5% koos itemCount kaaluga andis mudelis 100 000 päringut ja kuu kulu arvutus 44,10 EUR. Azure arveldamist ei muudetud.
