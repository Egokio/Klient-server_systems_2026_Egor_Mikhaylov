# Ex3. Firestore’i reeglid

Tegin slaidide põhjal oma õppenäite. Stardifaile ega õpetaja teste arhiivis ei olnud.

| Kontroll | Lubatud | Keelatud |
|---|---|---|
| Tellimus | omanik | teine kasutaja |
| Tellimuse lugemine | kinnitatud omanik | anonüümne |
| Päring | userId võrdub minu uid | kõik ostud |
| Profiil | enda profiil | teise profiil |
| Koha lugemine ja nimekiri | kinnitatud kasutaja | anonüümne |
| Koha loomine | selle ürituse korraldaja | teine korraldaja |

Need juhud proovisin emulaatoris. Üritus on avalik, aga kohtadel on oma reegel. Koha loomisel loeb get ürituse dokumenti. Roll üksi ei tõenda seost. Muutmisel kirjeldab resource vana seisu ja request.resource uut seisu. Tellimuste päring peab ise kasutajat piirama, sest reegel hindab kõiki võimalikke tulemusi.

Algul lubasin ainult ühe koha lugemist ja kuulaja sai permission-denied. Lisasin kinnitatud kasutajale list õiguse. Esimene teade sisaldas üht kohta. Teise koha lisamisel oli kokku kaks kohta ja üks muutus. Pärast lõpetamist muutsin kohta ning 300 ms jooksul tuli 0 uut teadet. See oli koha muutus, ostu ei tehtud.

Avatud ja ainult sisselogimist nõudvaid näidisreegleid ei käivitanud. Ka anonüümsel kontol on uid. Viie kasutajatüübi loend on testiplaan, kõiki kombinatsioone ei proovinud.

[Reeglid ja päringud](https://firebase.google.com/docs/firestore/security/rules-query)
