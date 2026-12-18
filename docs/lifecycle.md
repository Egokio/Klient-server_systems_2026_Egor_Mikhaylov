# 6. Konto elutsükkel

C10 ja algfailid puudusid. Tegin C09 harule slaidide järgi oma õppenäite ja kontrollid.

Vale vana parool andis 403. Kontrollin vana parooli, sest avatud seanss üksi ei tõesta, kes parajasti arvutit kasutab. Õige parooli korral lõppes kaks teist sessiooni. Praegune jäi alles. Taastamisel kasutasin neljanda ülesande ühekordset linki ja lõpetasin ka viimase sessiooni.

TOTP samm oli 30 sekundit. Testkella järgi sobis praeguse ja eelmise sammu kood. Kahe sammu vanune ei sobinud. Kontroll lubab ka ühe sammu võrra ees olevat kella. Laiem aken annab rohkem aega koodi kasutamiseks. Ühekordse kasutuse kontroll võttis sama koodi vastu ainult ühe korra.

Klient küsib seisu aadressilt /api/me, sest HttpOnly küpsist ei saa JavaScriptist lugeda. Teed /, /konto ja /ost/1 jäid samaks. Suhtelise teksti konto asemel sain /. Luban ainult ühe alguskaldkriipsu ja lihtsad tee osad. Välisele saidile suunamist ei katsetanud.

| Järjekord | Tegevus |
|---|---|
| 1 | lõpeta sessioonid, et olemasolev ühendus ei annaks enam ligipääsu |
| 2 | tühista märgid ja lingid |
| 3 | kustuta võtmed, parooliräsi ja kontaktandmed |
| 4 | eemalda ostult isikuseos |
| 5 | säilita nõutud aja jooksul isikuta summa ja kuupäev |

See on kustutamise plaan. Päris kasutajakontosid ei muutnud.
