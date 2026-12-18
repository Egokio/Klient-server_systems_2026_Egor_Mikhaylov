# 2. XSS ja CSP

Tegin slaidide järgi oma kaitsekontrollid. Õppejõu algfaile arhiivis ei olnud.

| Teema | Mida vaatan |
|---|---|
| Peegeldatud XSS | päringust vastusesse jõudev tekst |
| Salvestatud XSS | varem salvestatud kommentaar |
| DOM-põhine XSS | lehe muutmine brauseris |
| Andmeallikas | kontrollin nii vormi kui ka baasist loetud väärtust |
| Väljund | valin kaitse selle järgi, kus väärtus kuvatakse |
| Lisakaitse | CSP piirab lubatud ressursse |

public/rest.html paneb nime textContent abil lehele. Nii ei loe brauser nime HTML-ina. Serveris hoian algteksti ja põgendan väljundis, sest sama tekst võib hiljem minna JSON-i. Testisin teksti ampersandiga, jutumärkidega atribuuti ja HTTPS-linki. Skripti sisse ei luba ma kasutaja teksti.

C12 vorm ei vaja skripte, stiilifaile, pilte ega eraldi andmepäringuid. default-src keelab need vaikimisi. Vorm saadab andmeid ainult samale päritolule. Raamimine ja baasaadressi määramine on keelatud. Kui skript vajaks nonce'i, peab see igal vastusel uus olema, et vana luba ei sobiks järgmisele lehele.

Chrome näitas pärast salvestamist ja värskendamist sama teksti „Kevad & Jazz“. Kommentaar on ainult selle sessiooni mälus. Kontrollisin kaitstud lehte. Haavatavat võrdlusserverit ega skriptikatseid ei teinud.
