# Ex1. Sama rakendus eri keskkondades

C15 ja L15 slaidide põhjal tegin oma lihtsa näite. Arhiivis puudusid materials-failid ja õpetaja testid.

Arenduses kasutan näidisandmeid, proovikeskkonnas kontrollin uut versiooni ja tootmises näitan kasutajale lühikest veateadet. Express loeb NODE_ENV väärtust käivitamisel. Seega tuleb ka tootmise seadistust testida.

Käivitasin sama Expressi rakenduse kohalikult kahes režiimis. GET /proov andis mõlemas HTTP 500. Arenduses oli vastus „Proov ebaõnnestus” (18 baiti), tootmises „Serveri viga” (12 baiti). Kasutasin enda veakäsitlejat. Kumbki vastus ei saada välja veapinu. Slaidi avatud veateate katset ei teinud.

PORT ja LOG_LEVEL võivad saada vaikeväärtuse. Puuduva SESSION_SECRET korral katkestas seadistuse lugeja töö. Ühine varuvõti oleks etteaimatav. DB_URL peab samuti olemas olema.

| Valik | Minu töid mudelis | Teenus annab | Kulu või piirang |
|---|---:|---|---|
| VPS õppeks | 9 | virtuaalmasin | hooldusaeg |
| VPS tootmiseks | 9 | kontroll süsteemi üle | valve ja uuendused |
| PaaS tasuta | 2 | käituskeskkond | võimalik uinumine |
| PaaS tasuline | 2 | püsiv protsess | kuutasu |
| Serv, staatika | 1 | sisu jagamine | serveritöö piiratud |
| Serv, väike funktsioon | 1 | kiire vastus lähedalt | täitmisaja piir |

Piletikassa jaoks valiksin PaaS-i. Üheksast näitetööst jäävad mulle kood ja andmebaasi ühendus. Rakenduse õigused ja andmete kaitse jäävad alati kontrollida. Serverihalduse õppimiseks valiksin VPS-i.

Kohalikuks prooviks käivita projekti juures npm ci --prefix deploy/app --ignore-scripts ja node --test test/c15.test.js.

## Järelkontroll Teamsi materjalidega

Teamsi algne check-environments.js läbis 23/23 kontrolli. Samal kohalikul ajutisel Expressi testil oli arendusvastus 1535 baiti ja tootmisvastus 148 baiti. Tootmisvastus ei saatnud testveeru üksikasju. PaaS haldab platvormi, aga andmete taastamise kontroll jääb endiselt rakenduse haldajale.
