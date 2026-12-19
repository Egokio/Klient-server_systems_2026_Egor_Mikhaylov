# Ex2. Nimede ja rühma proov

Arhiivis olid C14 ja L14 slaidid. Tegin puuduvate materials-failide ja kontrollide asemel oma kohaliku näite. Azure’i ressursse ei loonud.

| Tüüp | Pikkus | Märgid näites | Nime ulatus |
|---|---|---|---|
| Ressursirühm | 1–90 | tähed, numbrid, punkt, sulud, alakriips, sidekriips | tellimus |
| App Service | 2–60 | tähed, numbrid, sidekriips | avalik DNS |
| Salvestuskonto | 3–24 | väiketähed ja numbrid | globaalne |
| Key Vault | 3–24 | tähed, numbrid, sidekriips | globaalne |
| Blobikonteiner | 3–63 | väiketähed, numbrid, üksikud sidekriipsud | konto |
| App Service’i plaan | 1–60 | tähed, numbrid, sidekriips | ressursirühm |

Kood kontrollib nelja esimest tüüpi lihtsustatud kujul. Üheksast nimest sobisid rg-pilet-dev, app-pilet-dev, stpiletdev ja kv-pilet-dev. Ei sobinud -app, St, st-a, a--b ja rg. (viimane lõpeb punktiga). Salvestuskonto on osa DNS-nimest ja Azure piirab selle kuju. Kohalik register keeldus sama nime teist korda lisamast. Tegelikku saadavust saab kinnitada Azure.

Viie näidisressursi hulgast eemaldasin neli. Alles jäi appi. Rühma tühjendamisel jäi 0. Ühte rühma panen sama elueaga ressursid, et katse lõpetamisel ei jääks maksvaid osi. Tudengikrediidi lõppemisel võib teenus peatuda.

Viis CLI näidet koostasin tekstina. Enne päris tööd tuleb kinnitada tellimus, piirkond, kulupiir ja rühma sisu. Saladus võib jääda käsuajaloosse. Kasutaksin hallatud identiteeti.

[Microsofti nimereeglid](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules)

## Järelkontroll Teamsi materjalidega

Algne check-resources.js läbis 27/27 kohalikku kontrolli. Viie ressursi mudelis jäi ükshaaval kustutades üks, rühma eemaldamise mudelis null. Azure ressursside käske ei käivitatud.
