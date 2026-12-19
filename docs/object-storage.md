# Ex4. Objektihoidla

Arhiivis olid C14 ja L14 slaidid. Tegin puuduvate materials-failide ja kontrollide asemel oma kohaliku näite. Azure’i ressursse ei loonud.

Kasutasin Azurite 3.38.0 ja @azure/storage-blob 12.34.0. Kohalik emulaator töötas ainult mälus aadressil 127.0.0.1 pordil 10000. Fail pilet.txt sisaldas sõna Piletikassa.

| Ligipääs | Kohalik HTTP tulemus |
|---|---|
| Privaatne, märgita | fail 403, loetelu 403 |
| Blob, märgita | fail 200, loetelu 403 |
| Konteiner, märgita | fail 200, loetelu 200 |
| Lugemise SAS | lugemine 200, kirjutamine 403 |
| Aegunud SAS | lugemine 403 |
| Kirjutamise SAS | kirjutamine 201 |

SAS annab õiguse lingi valdajale. Valisin ühe faili, ühe õiguse ja viis minutit. Avalik loetelu näitab ka nimesid. Pilves jätaksin andmed privaatseks. Test kustutas enda konteinerid. Märke logisse ei kirjutanud.

Kordamiseks paigalda ülal nimetatud paketid eraldi testikausta. Käivita azurite-blob --blobHost 127.0.0.1 --blobPort 10000 --silent --disableTelemetry --inMemoryPersistence --skipApiVersionCheck. Määra teises terminalis NODE_PATH selle kausta node_modules teele ja C14_BLOB väärtuseks yes. Käivita node --test test/c14.test.js. Versioonikontrolli jätsin välja ainult emulaatoris.

Näites on kahe päeva faili arvestus Hot 2, Cool 30, Cold 90 ja Archive 180 päeva. Archive vajab enne lugemist taastamist. West Europe, General Block Blob v2, Hot LRS Data Stored, esimene hinnavahemik 0,0179 EUR/GB kuus. Ühe GB kahe päeva maht 30 päeva mudelis maksab 0,001193 eurot. Tehinguid ja liiklust ei arvestanud.

Koodis olev võti on halb valik. Keskkonnamuutuja eraldab võtme koodist. Key Vault haldab saladust. Hallatud identiteet võimaldab Azure’is töötada ilma rakendusse salvestatud võtmeta. Väljaspool kasutaksin arendaja Entra ID-d. Testi logiobjektis oli ainult meetod.

[Salvestustasemed](https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview) · [Hinnad](https://prices.azure.com/api/retail/prices)

## Järelkontroll Teamsi materjalidega

Täpsustasin Teamsi ülesande järgi allalaadimise ja üleslaadimise lubade mudelit ning logi redigeerimist. Uus kohalik mudeli test läbis. Algne Azurite test ei käivitunud selles järelkontrollis.
