# Ex5. Funktsioon ja serv

Arhiivis olid C14 ja L14 slaidid. Tegin puuduvate materials-failide ja kontrollide asemel oma kohaliku näite. Azure’i ressursse ei loonud.

| Teema | Node’i server | Piiratud servakeskkond näites |
|---|---|---|
| Asukoht | andmebaasi lähedal | kasutaja lähedal |
| Failid | kohalik failisüsteem | kohalikku ketast ei eelda |
| Protsessoriaeg | sobib pikem töö | lühike töö |
| Ühendus | võimalik püsiv ühendus | sõltub teenusest |
| Näide | pileti ost | staatilise sisu suunamine |
| Piirang | kaugus kasutajast | kauge andmebaas lisab viivitust |

Päästik käivitab töö, sisend annab tellimuse ja väljund viib tulemuse edasi. Kohalik funktsioon tagastas ühe objekti. Sain ühe pileti ja ühe teate kahte eri massiivi. Korduse korral peab kontrollima tellimuse tunnust. Sidumine ei taga kahe kirjutuse ühist tehingut.

C14 klassikalise Consumption-plaani näide kasutab miljonit kutset ja 200 ms tööaega. 128 MB korral tuli 25 000 GB-s ja 512 MB korral 100 000 GB-s. Mõlemad mahuvad slaidi 400 000 GB-s ja miljoni kutse piiridesse, kui muud kasutust pole. Salvestus ja muud teenused võivad maksta eraldi.

PowerShelli Measure-Command mõõtis tühja Node’i protsessi käivituse ja lõpetamise ajaks 206,02 ms. Pilve külmkäivitust ei mõõtnud. Ooteajal võib tarbimispõhine teenus seiskuda. Uus kutse peab siis laadima koodi. Vähem sõltuvusi aitab, valmis eksemplarid võivad lisada kulu.

Kolm käiku Dublini kaudu annavad Ex1 mudelis 60 ms. Kui serv on 30 km kaugusel, kulub 0,9 ms. Teoreetiline võit on 59,1 ms juhul, kui serv ei pöördu tagasi andmebaasi poole.

## Järelkontroll Teamsi materjalidega

Algne check-serverless.js andis 29/29. Kohalik palja Node protsessi mediaankäivitus oli 67 ms, mitte pilve külmkäivitus. Funktsiooni ei avaldatud.
