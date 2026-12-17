# Olek ja vaade

Olek on ühes objektis. setState muudab seda, forView otsib ja sordib ning draw saab ainult tulemuse ja oleku nime. Failid draw.js ja row-builder.js tegin ise, sest kaust materials puudus.

Chrome'is näitas dom.html alguses „Laadin…”, otsing xyz andis „Ei leidnud sündmusi.”. TARTU leidis koha järgi ühe sündmuse ja film nime järgi ühe sündmuse. Muutsin readState koopias nime. Algses objektis oli ikka Kontsert.

## 2000 rida Chrome'is

| Meetod | Aeg |
|---|---:|
| appendChild tsüklis | 20,90 ms |
| replaceChildren | 16,30 ms |
| DocumentFragment | 16,30 ms |

Mõõtsin performance.now() abil ridade loomist ja lisamist. Ekraani joonistamist ei oodanud. Kõigil juhtudel oli loendis 2000 rida. Kahel viimasel kulus selles katses umbes 22% vähem aega. Üks jooks ei näita alati kiireimat viisi.

Kümnest elemendist jäi elava children korral alles 5. Pärast eemaldamist liikus järgmine element eelmise kohale, aga indeks kasvas. Staatilise querySelectorAll korral jäi alles 0. Viidete loend ei muutunud tsükli ajal.
