# 2. Sessioonid ja küpsised

C10 ja algfailid puudusid. Tegin C09 harule slaidide järgi oma õppenäite ja kontrollid.

Kõik 2000 juhuslikku 256-bitist tunnust olid erinevad. Uus sisselogimine andis uue tunnuse. Vana sessioon kadus. Ühe kasutaja sessioonide kustutamisel jäi teise oma alles.

| Atribuut | Mille eest kaitseb |
|---|---|
| HttpOnly | lehe JavaScript ei saa küpsist lugeda, kuid saab ikka päringuid teha |
| Secure | piirab saatmist turvalise ühendusega, localhost on brauseris erand |
| SameSite=Lax | piirab saatmist teise saidi päringutel, näiteks POST korral |
| Path=/ | kogu rakendus kasutab sama ulatust |
| Max-Age=43200 | brauser ei hoia küpsist üle 12 tunni |
| __Host- | brauser nõuab Secure ja Path=/ ning keelab Domain atribuudi |

Väljalogimisel saadan sama nime ja ulatusega küpsise, mille Max-Age on 0. Server kustutab ka kirje. Eesliidet kontrollib brauser küpsise vastuvõtmisel.

Katses olid localhosti pordid 3000 ja 5173 sama sait. Protokolli muutmisel sai saidist teine sait. Testkellaga aegus sessioon 30 minuti tegevusetuse järel. 12 tunni piiri ei pikenda ka aktiivne kasutus. Näite Map kaob serveri sulgemisel.

## Algmaterjaliga korduskontroll

Sessioonile saab määrata lühema kestuse nii hoidlas kui küpsises. Hoidla ei pikenda absoluutset tähtaega lugemisel ja koristab aegunud kirje järgmisel lugemisel. Aegumise otsus eristab puuduva kirje, absoluutset tähtaega ja tegevusetust. Kontrollisin uuesti ajastatud sessiooni, sisselogimisel vahetuvat tunnust ja küpsise ulatust oma kohalike tavajuhtumitega.
