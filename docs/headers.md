# 4. Päised, piirid ja saladused

Tegin slaidide järgi oma kaitsekontrollid. Õppejõu algfaile arhiivis ei olnud.

Käivitasin node security/c12.js ja avasin http://localhost:3012/. Kontrollisin curliga ka selle haru security/permissions.js avalikku sündmust pordil 3011. Mõlemad vastasid 200. Eemaldasin Expressi nime ja piirasin /api/me vastuse kahe väljaga id ja role.

| Päis | Mida piirab |
|---|---|
| Content-Security-Policy | lehe ressursid ja vormi siht |
| X-Content-Type-Options | brauser ei arva faili tüüpi ise |
| X-Frame-Options | lehte ei saa panna raami |
| Referrer-Policy | viitaja ei lähe teisele päritolule |
| Permissions-Policy | kaamera, mikrofon ja asukoht on keelatud |
| Cross-Origin-Opener-Policy | piirab eri päritolu akende seost |

Esimesel katsel no-referrer seadistusega lükkas server tavalise vormi tagasi. Pärast same-origin valimist töötas salvestamine. Jätsin päritolu ja märgi kontrolli alles. HTTPS-i seadistus lisab HSTS-i. Kohalik katse kasutas HTTP-d.

Sirvimisel luban IP kohta 300 päringut minutis. Sisselogimise reegel on 5 katset 15 minuti jooksul IP ja kasutajanime paari kohta. Ostul on piir 10 minutis sessiooni kohta. Vorm kasutab sirvimise piiri. Teised kaks on eraldi reeglid. Testkellaga täitus ostuaken, Retry-After oli 60 sekundit ja minuti järel sai jätkata. Luku lagi on 60 sekundit. Paroolikatseid ega koormustesti ei teinud.

Kohalik võti tekib mälus. Tootmisrežiim nõuab käivitamisel CSRF_SECRET väärtust. Kontrollisin, et puuduva võtme korral ütleb viga ainult nime. Näidisfaili generaator jättis väärtuse tühjaks. Kui saladus jõuab Giti, tuleb see asendada, sest ajalugu jääb alles.

## Algmaterjaliga korduskontroll

Täpsustasin korduskontrolli ajal lepingut: HTTPS saab HSTS-i vanuse ja includeSubDomains, tavaline kohalik HTTP mitte. Päiste hinnang loetleb puuduvaid ja üleliigseid päiseid. Konto lukustus algab viiendast ebaõnnestumisest 60 sekundiga ning ülempiir on üks tund; see on eraldi reegel, mitte serveris ühendatud sisselogimistee. Näitesse jäävad alles ainult lubatud avalikud vaikeväärtused, mitte saladused. Kuus kohalikku kaitsefunktsiooni testi ja TypeScripti kontroll läbisid.
