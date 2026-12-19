# Ex2. Versiooni vahetamine

C15 ja L15 slaidide põhjal tegin oma lihtsa näite. Arhiivis puudusid materials-failid ja õpetaja testid.

| Viis | Korratavus | Tagasitee | Risk |
|---|---|---|---|
| Käsitsi | väike | eelmine koopia | poolik üleslaadimine |
| Git | kommit määrab koodi | eelmine kommit | serveri ehituskeskkond erineb |
| Konteiner | suur fikseeritud räsi korral | eelmine kujutis | vale silt |
| Kõik korraga | üks vahetus | eelmine versioon | kõik näevad viga |
| Sinine-roheline | kaks keskkonda | suuna liiklus tagasi | topeltkulu |
| Kanaarilind | etapid | vähenda osakaalu | viga jääb väikeses rühmas märkamata |

10 000 kasutajaga arvutuses näeks viga korraga vahetades 10 000, sinise-rohelise puhul 1000 ja kanaarilinnu puhul 500 inimest. Eeldasin vastavalt 100%, 10% ja 5% kokkupuudet. Sinise-rohelise puhul sõltub see avastamise kiirusest. Enne vahetust kontrollin ehitust, teste, seadistust ja varukoopiat.

Tegin ajutises kaustas tavalise ja palja Git-hoidla. Eraldi töökaustas lugesin version.txt väärtusi v1, v2 ja pärast eelmise kommiti valimist uuesti v1. Kasutasin sama checkout käsku erineva viitega. Pärast feature haru saatmist andis kohaliku katse main endiselt v2. Ühendamise järel oli seal v3. Märkisin selle ainult katsehoidlas sildiga v1.0. Lõpus näitas main v4 ja silt ikka v3. Kontrollisin faili sisu git show abil.

Kursuse main jäi muutmata. Päris teenust ega GitHubi väljalaset ei loonud. Sildi püsimine on kokkulepe, täpseks kontrolliks kasutan kommiti räsi.

## Järelkontroll Teamsi materjalidega

Teamsi algne check-strategy.js läbis 27/27 kontrolli. Ainult ajutistes kohalikes Git-hoidlates: v1 juurutus, tagasipööramine v1 peale, haru ajal jäi v2, silt jäi v3 peale, kui main näitas v4. Päris GitHubi või tootmisse see test ei saatnud.
