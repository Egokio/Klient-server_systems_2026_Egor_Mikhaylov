# Ex5. Korduvad sündmused

Tegin slaidide põhjal oma õppenäite. Stardifaile ega õpetaja teste arhiivis ei olnud.

| Küsimus | HTTP | Firestore |
|---|---|---|
| Algus | päring | dokumendi muutus |
| Sisend | päised ja keha | sündmuse andmed |
| Vastus | olekukood ja keha | töö lõpeb |
| Kordus | klient võib uuesti küsida | sama sündmus võib korduda |
| Võti | toimingu tunnus | sündmuse tunnus |
| Näide | tellimuse vastuvõtt | müüdud piletite loendus |

Kutsusin kohalikku funktsiooni ise viiel korral kahe eksemplari kaudu. Mõlemad kasutasid sama Firestore’i emulaatorit. Kahe pileti sündmus tuli kolm korda ja kolme pileti sündmus kaks korda. Lihtsa liitmise tulemus oleks 12. Tehinguga sain 5 piletit ja 2 märget. Ühenduse loomise funktsiooni kutsuti 2 korda. See ei mõõda TCP ühenduste arvu.

Tehing loeb esmalt sündmuse märget. Uue sündmuse puhul salvestab ta märke ja suurendab loendurit korraga. Tellimus ja loendur on eri kogudes. Sama lähte- ja sihtkoguga päästiku loomine andis oodatud vea.

Kohalikus katses töötas märgi kontroll ilma teenusekonto võtmeta, kasutades Authi emulaatori märki. Pilves on vaja allkirja kontrolli. Emulaator ei kinnita kõiki liitindekseid ega mõõda arvet. Külmkäivituse aega ei mõõtnud.

Kasutasin Authi, Firestore’i, Storage’i ja Hostingu emulaatoreid. Functions teenust ei käivitanud. Pilves vajaks see Blaze’i plaani, piirkonna valikut ning orders dokumendi loomise sidumist funktsiooniga. Päris sündmuste edastust ei kontrollinud.

[Kohalik Auth](https://firebase.google.com/docs/emulator-suite/connect_auth)
