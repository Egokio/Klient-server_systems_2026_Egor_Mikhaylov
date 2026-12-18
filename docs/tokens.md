# 3. JWT ja väline autentimine

C10 ja algfailid puudusid. Tegin C09 harule slaidide järgi oma õppenäite ja kontrollid.

| Omadus | Sessioon | JWT |
|---|---|---|
| Andmed | serveris | allkirjastatud sisus |
| Klient | juhuslik tunnus | märk |
| Kontroll | otsin kirjet | kontrollin allkirja ja välju |
| Tühistamine | kustutan kirje | kontrollin jti nimekirja |
| Aegumine | tegevusetus ja lõppaeg | exp |
| Mitu serverit | ühine hoidla | sama kontrollivõti ja ühine tühistusloend |

Testis kehtis enda loodud märk enne tähtaega. 300 sekundi möödumisel see enam ei kehtinud. Tühistatud märk lükati enne tähtaega tagasi. Hiljem eemaldati aegunud jti kontrolli käigus. Lühike kehtivusaeg üksi jätaks märgi kuni tähtajani kasutatavaks.

Värskendamisel sain uue märgi. Pärast ahela sulgemist see ei töötanud. Koodi ülevaatusel kontrollisin, et kasutatud tunnuse räsi tuvastamine sulgeb ahela. Algoritm on serveris HS256. Kontrollin allkirja, väljastajat ja aega. JWT sisu on loetav. Märke ei võltsinud ega proovinud neid kuritarvitada.

OAuth annab ligipääsu. OIDC annab ka kontrollitava isiku. state seob tagasituleku õige brauseri sessiooniga. PKCE seob koodi selle algse küsijaga ka veebis. Testis sobis verifier oma S256 väärtusega. Välist teenust ei ühendanud.
