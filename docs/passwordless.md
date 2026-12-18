# 4. Maagiline link ja passkey

C10 ja algfailid puudusid. Tegin C09 harule slaidide järgi oma õppenäite ja kontrollid.

Genereerisin 1000 erinevat märki. Hoidlas oli märgi SHA-256 räsi. Algne märk ei olnud seal. Juhuslik märk on pikk ja seda ei vali inimene. Esimene kasutus õnnestus, teine mitte. Uus link asendas vana. Testkellaga ei kehtinud link enam 15 minuti pärast. Kirja välja ei saatnud.

| Viis | Kui hoidla lekib | Andmepüük |
|---|---|---|
| Parool | soolaga aeglane räsi vajab kaitset | inimene võib parooli vales kohas sisestada |
| Link | hoidlas on ainult räsi | postkast ja link peavad olema kaitstud |
| Passkey | serveril on avalik võti | autentija seob võtme domeeniga |

Harvale kasutajale sobib link, sagedasele toetatud seadmega kasutajale passkey. Node lõi katseks P-256 võtmepaari. Registreerimisel kontrollisin tüüpi, ühekordset väljakutset, lähtekohta, rpId räsi ja kasutaja kohalolu. Sisselogimisel kontrollisin avaliku võtmega allkirja üle authData ja clientData räsi. Loendur kasvas nullist üheni.

See on lihtsustatud näide. Päris WebAuthni seadme ja registreerimistõendi vormingut ei katsetanud. Võltsimist ega kloonimist ei proovinud. Kaitseks kontrollib kood ka loenduri kasvu, kui autentija loendurit toetab.
