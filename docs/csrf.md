# 3. CSRF ja valideerimine

Tegin slaidide järgi oma kaitsekontrollid. Õppejõu algfaile arhiivis ei olnud.

| Meetod | SameSite | Kas sellest piisab? |
|---|---|---|
| GET | Lax | lugemiseks, kui olek ei muutu |
| GET | Strict | ainult lugemiseks |
| POST | Lax | ei, kontrollin märki ja päritolu |
| POST | Strict | ei, sama saidi eri pordid võivad erineda |
| PUT | Lax | ei, muudab andmeid |
| DELETE | Strict | ei, muudab andmeid |

GET ei tee ostu ega salvesta kommentaari. Brauser võib avada lingi ka teiselt lehelt. POST puhul kontrollin Origin päist ja sessiooniga seotud HMAC-märki. Testis kehtis märk pärast üht võtmevahetust. Pärast teist vahetust see enam ei kehtinud.

Kontrollin vormi tüüpi ja pikkust. Teisendan teksti NFC-kujule ning eemaldan ääretühikud. Skeem andis tagasi ainult kommentaari Jazz, kõrvaline väli jäi välja. Lubatud kuju on lihtsam kirjeldada kui kõiki halbu väärtusi.

Välise aadressi reegel nõuab lubatud HTTPS-hostinime. Kontrollin kõiki saadud IP-aadresse, ka IPv4 kujul esitatud IPv6 aadresse. Kasutaksin ainult kontrollitud aadressi ja kontrolliksin uut sihti uuesti. Pilve metaandmete teenus võib sisaldada ligipääsuandmeid, mistõttu ei luba kohalikku linki. Test kasutas ette antud aadresse ega loonud võrguühendust. Võõra sessiooni, päritolu ja filtrist möödumise katseid ei teinud.
